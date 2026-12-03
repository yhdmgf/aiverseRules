'use strict';

/**
 * 本地 OpenAI 兼容网关。
 *
 * 路由与 App 版一致：/health、/v1/models、/v1/me、/v1/chat/completions。
 * 上游只吃流式（stream:true），客户端要非流式时在这里聚合后回一段 JSON。
 */

const http = require('http');
const os = require('os');
const upstream = require('./upstream');
const accounts = require('./accounts');

const MAX_BODY_BYTES = 8 * 1024 * 1024;

// ── 错误分类 ──────────────────────────────────────────────────

const CODE_MODEL_BUSY = 14003;
const CODE_QUOTA_LIMIT = 6004;
const CODE_CONTENT_BLOCKED = 11128;
const CODE_ACCOUNT_RESTRICTED = 11140;

function classify(status, text) {
  let obj = null;
  try {
    obj = JSON.parse(text);
  } catch {
    obj = null;
  }
  const code = obj && Number(obj.code || 0);
  const msg =
    (obj && (obj.msg || obj.message)) ||
    (text ? String(text).slice(0, 200) : '上游错误');

  if (code === CODE_ACCOUNT_RESTRICTED) {
    return { type: 'account_restricted', status: 403, message: msg, retry: false };
  }
  if (status === 401) return { type: 'token_rejected', status: 401, message: msg, retry: false };
  if (code === CODE_MODEL_BUSY) return { type: 'model_busy', status: 503, message: msg, retry: true };
  if (status === 429 || code === CODE_QUOTA_LIMIT) {
    return { type: 'rate_limit_exceeded', status: 429, message: msg, retry: true };
  }
  if (code === CODE_CONTENT_BLOCKED) {
    return { type: 'content_blocked', status: 400, message: msg, retry: false };
  }
  return { type: 'upstream_error', status: status >= 400 ? status : 502, message: msg, retry: status >= 500 };
}

// ── 模型级短冷却（上游 14003） ────────────────────────────────

const modelCooldown = new Map(); // model -> { until, backoff }

function modelRemaining(model) {
  const e = modelCooldown.get(model);
  if (!e) return 0;
  const left = e.until - Date.now();
  if (left <= 0) {
    modelCooldown.delete(model);
    return 0;
  }
  return left;
}

function markModelBusy(model) {
  const e = modelCooldown.get(model) || { until: 0, backoff: 10000 };
  const duration = Math.min(e.backoff, 60000);
  modelCooldown.set(model, { until: Date.now() + duration, backoff: Math.min(e.backoff * 2, 60000) });
  return duration;
}

function markModelHealthy(model) {
  modelCooldown.delete(model);
}

// ── HTTP 工具 ─────────────────────────────────────────────────

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, obj, extraHeaders) {
  const body = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(status, Object.assign(
    {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': body.length,
    },
    extraHeaders || {},
  ));
  res.end(body);
}

function sendError(res, status, type, message, extraHeaders) {
  sendJson(res, status, { error: { message, type, code: type } }, extraHeaders);
}

// ── 对话转发 ──────────────────────────────────────────────────

/**
 * 挑账号顺序：当前可用账号按最近使用时间升序（最久没用过的优先），
 * 最多试 3 个，和 App 版的行为一致。
 */
function candidates() {
  const list = accounts.available();
  return list.sort((a, b) => a.lastUsedAt - b.lastUsedAt).slice(0, 3);
}

async function openUpstream(ed, account, payload) {
  const res = await upstream.request({
    method: 'POST',
    url: upstream.chatUrl(ed),
    headers: upstream.chatHeaders(ed, account),
    body: payload,
    timeoutMs: 180000,
  });
  return res;
}

/**
 * 跑一次转发。成功时把上游 SSE 原样 pipe 给客户端（stream）或聚合成 JSON。
 * 失败按类型决定：换号 / 等冷却重试 / 直接抛。
 */
async function relay(body, res) {
  const clientStream = Boolean(body.stream);
  const outBody = Object.assign({}, body, { stream: true });
  if (!outBody.model) outBody.model = accounts.readConfig().defaultModel || 'auto';
  const model = outBody.model;
  const payload = JSON.stringify(outBody);

  const list = candidates();
  if (!list.length) {
    throw Object.assign(new Error('没有可用账号，请先在插件里添加账号'), { type: 'no_account', status: 503 });
  }

  let lastError = null;
  let busyWaited = false;

  for (let i = 0; i < list.length; i += 1) {
    let account = list[i];
    let refreshed = false;

    for (;;) {
      account = await accounts.ensureFresh(account.id);
      const ed = upstream.edition(account.edition);
      let res2;
      try {
        res2 = await openUpstream(ed, account, payload);
      } catch (e) {
        lastError = { type: 'upstream_timeout', status: 504, message: String(e.message || e), retry: true };
        break;
      }

      if (res2.status === 200) {
        markModelHealthy(model);
        accounts.touch(account.id);
        await forward(res2, res, clientStream, model);
        return;
      }

      const err = classify(res2.status, res2.text);
      lastError = err;
      accounts.update(account.id, { lastError: err.message });

      if (err.type === 'token_rejected' && !refreshed && account.refreshToken) {
        refreshed = true;
        try {
          await accounts.refresh(account.id);
          continue;
        } catch {
          // 续期失败按原错误继续
        }
      }

      if (err.type === 'account_restricted') {
        // 上游明确 retry:false——打了也没用，直接回给调用方并冷却该号
        accounts.cooldown(account.id, 30 * 60 * 1000, err.message);
        throw Object.assign(new Error(err.message), { type: err.type, status: 403 });
      }

      if (err.type === 'model_busy') {
        const wait = markModelBusy(model);
        if (!busyWaited && wait <= 30000) {
          busyWaited = true;
          await new Promise((r) => setTimeout(r, wait));
          continue;
        }
        throw Object.assign(new Error(`模型 ${model} 繁忙，请稍后重试`), {
          type: err.type,
          status: 503,
          retryAfter: Math.ceil(modelRemaining(model) / 1000) || 10,
        });
      }

      if (err.type === 'rate_limit_exceeded') {
        accounts.cooldown(account.id, 10 * 60 * 1000, err.message);
        break; // 换下一个号
      }

      break; // 其它错误：换号试试
    }
  }

  const e = lastError || { type: 'upstream_error', status: 502, message: '转发失败' };
  throw Object.assign(new Error(e.message), { type: e.type, status: e.status });
}

/** 把上游 SSE 转给客户端（流式）或聚合成非流式 JSON。 */
async function forward(upstreamRes, res, clientStream, model) {
  const text = upstreamRes.text;

  if (clientStream) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.end(text);
    return;
  }

  const agg = aggregate(text, model);
  sendJson(res, 200, agg);
}

/** 把 SSE 帧聚合成一条 chat.completion。 */
function aggregate(text, model) {
  let id = '';
  let created = Math.floor(Date.now() / 1000);
  let content = '';
  let reasoning = '';
  let finishReason = null;
  let usage = null;
  const toolCalls = new Map();

  text.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) return;
    const data = trimmed.slice(5).trim();
    if (!data || data === '[DONE]') return;
    let frame;
    try {
      frame = JSON.parse(data);
    } catch {
      return;
    }
    if (frame.id) id = frame.id;
    if (frame.created) created = frame.created;
    if (frame.usage) usage = frame.usage;
    const choice = frame.choices && frame.choices[0];
    if (!choice) return;
    const delta = choice.delta || {};
    if (delta.content) content += delta.content;
    if (delta.reasoning_content) reasoning += delta.reasoning_content;
    if (Array.isArray(delta.tool_calls)) {
      delta.tool_calls.forEach((tc) => {
        const idx = typeof tc.index === 'number' ? tc.index : 0;
        const cur = toolCalls.get(idx) || { id: '', name: '', arguments: '' };
        if (tc.id) cur.id = tc.id;
        if (tc.function && tc.function.name) cur.name = tc.function.name;
        if (tc.function && tc.function.arguments) cur.arguments += tc.function.arguments;
        toolCalls.set(idx, cur);
      });
    }
    if (choice.finish_reason) finishReason = choice.finish_reason;
  });

  const message = { role: 'assistant', content };
  if (reasoning) message.reasoning_content = reasoning;
  if (toolCalls.size) {
    message.tool_calls = Array.from(toolCalls.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([idx, tc]) => ({
        index: idx,
        id: tc.id,
        type: 'function',
        function: { name: tc.name, arguments: tc.arguments },
      }));
  }

  const out = {
    id: id || 'chatcmpl-' + Date.now(),
    object: 'chat.completion',
    created,
    model,
    choices: [{ index: 0, message, finish_reason: finishReason || 'stop' }],
  };
  if (usage) out.usage = usage;
  return out;
}

// ── 服务 ──────────────────────────────────────────────────────

let server = null;
let currentPort = 0;

function authOk(req) {
  const key = accounts.readConfig().apiKey;
  if (!key) return true;
  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const alt = (req.headers['x-api-key'] || '').trim();
  return bearer === key || alt === key;
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;

  if (p === '/' || p === '/health' || p === '/v1') {
    sendJson(res, 200, { status: 'ok', service: 'wb-gateway-plugin' });
    return;
  }

  if (!authOk(req)) {
    sendError(res, 401, 'invalid_api_key', 'Missing or invalid API key.');
    return;
  }

  if (req.method === 'GET' && p === '/v1/models') {
    try {
      const list = await listModels();
      sendJson(res, 200, { object: 'list', data: list });
    } catch (e) {
      // 明确告知为什么拿不到模型，而不是回一个空列表让客户端以为「没模型可用」
      sendError(res, e.type === 'no_account' ? 503 : 502, e.type || 'upstream_error',
        String((e && e.message) || e));
    }
    return;
  }

  if (req.method === 'GET' && p === '/v1/me') {
    const info = await meInfo();
    sendJson(res, 200, info);
    return;
  }

  if (req.method === 'POST' && (p === '/v1/chat/completions' || p === '/v1/completions')) {
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (e) {
      sendError(res, 400, 'invalid_request_error', 'Malformed JSON body: ' + e.message);
      return;
    }
    if (!Array.isArray(body.messages)) {
      sendError(res, 400, 'invalid_request_error', "'messages' is required.");
      return;
    }
    try {
      await relay(body, res);
    } catch (e) {
      const status = e.status || 502;
      const extra = e.retryAfter ? { 'Retry-After': String(e.retryAfter) } : {};
      sendError(res, status, e.type || 'upstream_error', e.message || 'Upstream failed.', extra);
    }
    return;
  }

  sendError(res, 404, 'not_found', `Unknown endpoint: ${req.method} ${p}`);
}

/** 模型清单：取第一个可用账号的目录，失败回落到内置最小清单。 */
/**
 * 兜底模型清单：上游目录按账号维度下发，同一个模型 id 并非所有账号都能看到
 * （例如 `hy4free` 只在部分账号的目录里出现）。若某个账号拉不到任何免费模型，
 * 客户端就无从选择，所以把这些「确认存在但可能不下发」的条目补进结果。
 *
 * 只补 id，不带价格/上下文等元数据——那些以账户实际下发为准，避免误导。
 */
const FALLBACK_FREE_MODELS = [
  { id: 'hy4free', name: 'Hy4', credits: 'x0.00', supportsReasoning: true, supportsImages: true, supportsToolCall: true },
];

/** 目录里一个免费模型都没有时，补上兜底条目。 */
function withFallbackFree(list) {
  const hasFree = list.some((m) => {
    const c = String(m.credits || m.credit || '').replace(/^x/i, '');
    return c !== '' && Number(c) === 0;
  });
  if (hasFree) return list;
  const existing = new Set(list.map((m) => m.id || m.model));
  const extra = FALLBACK_FREE_MODELS.filter((m) => !existing.has(m.id));
  return extra.length ? list.concat(extra) : list;
}

async function listModels() {
  const list = accounts.available();
  if (!list.length) {
    throw Object.assign(new Error('没有可用账号，请先在插件里添加账号'), { type: 'no_account' });
  }
  let lastError = null;
  for (const acc of list.slice(0, 3)) {
    try {
      const ed = upstream.edition(acc.edition);
      const fresh = await accounts.ensureFresh(acc.id);
      const models = await upstream.fetchModels(ed, fresh);
      if (models.length) return withFallbackFree(models);
      lastError = new Error(`账号 ${acc.label} 返回了空模型目录`);
    } catch (e) {
      lastError = e;
      accounts.update(acc.id, { lastError: String((e && e.message) || e) });
    }
  }
  throw Object.assign(lastError || new Error('拉取模型目录失败'), { type: 'upstream_error' });
}

async function meInfo() {
  const list = accounts.available();
  for (const acc of list.slice(0, 2)) {
    try {
      const ed = upstream.edition(acc.edition);
      const fresh = await accounts.ensureFresh(acc.id);
      const balance = await upstream.fetchBalance(ed, fresh);
      if (balance) return { account: accounts.publicView(fresh), balance };
    } catch {
      // 换下一个
    }
  }
  return { account: null, balance: null };
}

function start() {
  if (server) {
    const host = accounts.readConfig().host || '0.0.0.0';
    return { port: currentPort, host, addresses: localAddresses(host), already: true };
  }
  const cfg = accounts.readConfig();
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      handle(req, res).catch((e) => {
        if (!res.headersSent) sendError(res, 500, 'internal_error', String(e.message || e));
        else res.end();
      });
    });
    srv.on('error', (e) => {
      // 把裸错误码翻成人能看懂的原因，否则界面只看到「启动失败」
      const hint =
        e.code === 'EADDRINUSE' ? `端口 ${cfg.port} 已被占用，请在设置里换一个端口`
        : e.code === 'EACCES' ? `端口 ${cfg.port} 需要更高权限（<1024 的端口普通进程绑不了）`
        : e.code === 'EADDRNOTAVAIL' ? `绑定地址 ${cfg.host} 在本机不存在，改成 0.0.0.0 试试`
        : String(e.message || e);
      reject(Object.assign(new Error(hint), { code: e.code }));
    });
    // 不指定 host 时绑全部网卡：容器/PRoot 里 127.0.0.1 与宿主不是同一个回环，
    // 只绑回环会让「服务起在容器内、外面连不到」。
    const bindHost = cfg.host || '0.0.0.0';
    srv.listen(cfg.port, bindHost, () => {
      server = srv;
      currentPort = cfg.port;
      resolve({ port: cfg.port, host: bindHost, addresses: localAddresses(bindHost) });
    });
  });
}

/** 列出本进程实际可被访问的地址，界面据此告诉用户该填哪个。 */
function localAddresses(bindHost) {
  const out = [];
  if (bindHost === '0.0.0.0' || bindHost === '::') {
    const nets = os.networkInterfaces();
    Object.keys(nets).forEach((name) => {
      (nets[name] || []).forEach((ni) => {
        if (ni.family === 'IPv4' && !ni.internal) out.push(ni.address);
      });
    });
    out.unshift('127.0.0.1');
  } else {
    out.push(bindHost);
  }
  return out;
}

function stop() {
  return new Promise((resolve) => {
    if (!server) return resolve({ stopped: false });
    const srv = server;
    server = null;
    currentPort = 0;
    srv.close(() => resolve({ stopped: true }));
  });
}

function status() {
  return {
    running: Boolean(server),
    port: currentPort,
    host: accounts.readConfig().host,
    addresses: server ? localAddresses(accounts.readConfig().host || '0.0.0.0') : [],
    accounts: accounts.all().length,
    available: accounts.available().length,
    coolingModels: Array.from(modelCooldown.keys()),
  };
}

module.exports = {
  start,
  stop,
  status,
  handle,
  aggregate,
  classify,
  markModelBusy,
  modelRemaining,
  listModels,
  withFallbackFree,
  authOk,
};
