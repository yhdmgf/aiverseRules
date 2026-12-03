'use strict';

/**
 * WorkBuddy 上游协议客户端。
 *
 * 与 App（workbuddy2api-android）保持同一套指纹，否则上游会在网关层直接拒：
 *   - UA 里的 `CLI/<ver>` 段不能省，缺了 /v3/config 只给旧版兼容清单
 *   - billing 域缺 UA 会回 403 code 10085
 *   - chat 域要带 X-IDE-* 三件套 + X-Agent-Intent
 */

const http = require('http');
const https = require('https');
const crypto = require('crypto');

const EDITIONS = {
  cn: {
    id: 'cn',
    productName: 'WorkBuddy',
    clientVersion: '5.5.4',
    cliVersion: '2.137.1',
    endpoint: 'https://copilot.tencent.com',
    authPrefix: '/plugin',
    webBase: 'https://www.workbuddy.cn',
  },
  intl: {
    id: 'intl',
    productName: 'WorkBuddy AI',
    clientVersion: '5.5.2',
    cliVersion: '2.137.1',
    endpoint: 'https://www.workbuddy.ai',
    authPrefix: '/plugin',
    webBase: 'https://www.workbuddy.ai',
  },
};

function edition(id) {
  return EDITIONS[id] || EDITIONS.cn;
}

function userAgent(ed) {
  return `${ed.productName}/${ed.clientVersion} ${ed.productName}/${ed.clientVersion} CLI/${ed.cliVersion}`;
}

/** 鉴权面基址：{endpoint}/v2{prefix}。 */
function authBase(ed) {
  return ed.endpoint + '/v2' + ed.authPrefix;
}

function chatUrl(ed) {
  return ed.endpoint + '/v2/chat/completions';
}

function newRequestId() {
  return crypto.randomUUID().replace(/-/g, '');
}

/**
 * 发一次 HTTP 请求。resolve 拿完整响应（不抛非 2xx），便于上层按状态码分类。
 * @param {{method?:string,url:string,headers?:object,body?:string|Buffer,timeoutMs?:number}} opts
 */
function request(opts) {
  return new Promise((resolve, reject) => {
    let target;
    try {
      target = new URL(opts.url);
    } catch {
      reject(new Error('URL 不合法：' + opts.url));
      return;
    }
    const mod = target.protocol === 'https:' ? https : http;
    const headers = Object.assign({}, opts.headers);
    const body = opts.body;
    if (body != null) {
      headers['Content-Length'] = Buffer.byteLength(body);
    }
    const req = mod.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || (target.protocol === 'https:' ? 443 : 80),
        path: target.pathname + target.search,
        method: opts.method || 'GET',
        headers,
        timeout: opts.timeoutMs || 60000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => {
          chunks.push(c);
          // 防御：错误体/流异常时避免无限增长
          if (chunks.reduce((n, b) => n + b.length, 0) > 32 * 1024 * 1024) {
            req.destroy(new Error('响应过大'));
          }
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: Buffer.concat(chunks).toString('utf8'),
          });
        });
      },
    );
    req.on('timeout', () => req.destroy(new Error('上游超时')));
    req.on('error', reject);
    if (body != null) req.write(body);
    req.end();
  });
}

/** 计费面请求头：固定 Accept/Content-Type/UA/Authorization/X-User-Id + 企业条件头。 */
function billingHeaders(ed, account) {
  const h = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': userAgent(ed),
    Authorization: 'Bearer ' + (account.accessToken || ''),
    'X-User-Id': account.uid || '',
    'X-CodeBuddy-Request': '1',
  };
  if (account.enterpriseId) {
    h['X-Enterprise-Id'] = account.enterpriseId;
    h['X-Tenant-Id'] = account.enterpriseId;
  }
  if (account.domain) h['X-Domain'] = account.domain;
  return h;
}

/** 对话面请求头：billing 全套 + 官方客户端 IDE 指纹与会话 ID 族。 */
function chatHeaders(ed, account) {
  const h = Object.assign(billingHeaders(ed, account), {
    'User-Agent': userAgent(ed),
    'X-IDE-Type': ed.productName,
    'X-IDE-Name': ed.productName,
    'X-IDE-Version': ed.clientVersion,
    'X-Product': ed.productName,
    'X-Agent-Intent': 'craft',
    Accept: 'text/event-stream',
    'Accept-Language': 'zh-CN',
  });
  const rid = newRequestId();
  h['X-Request-ID'] = rid;
  h['X-Conversation-Request-ID'] = rid;
  h['X-Conversation-ID'] = rid;
  h['X-Session-ID'] = rid;
  return h;
}

/**
 * 用 refresh_token 换新 access_token。
 * 请求头是「企业条件头 + X-Refresh-Token + X-Auth-Refresh-Source: plugin」。
 */
async function refreshToken(ed, account) {
  const token = String(account.refreshToken || '').trim();
  if (!token) throw new Error('缺少 refreshToken，无法续期，请重新添加账号');
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': userAgent(ed),
    'X-Refresh-Token': token,
    'X-Auth-Refresh-Source': 'plugin',
    'X-CodeBuddy-Request': '1',
  };
  if (account.enterpriseId) {
    headers['X-Enterprise-Id'] = account.enterpriseId;
    headers['X-Tenant-Id'] = account.enterpriseId;
  }
  const domain = account.domain || new URL(ed.endpoint).host;
  if (domain) headers['X-Domain'] = domain;

  const res = await request({
    method: 'POST',
    url: authBase(ed) + '/auth/token/refresh',
    headers,
    body: '{}',
    timeoutMs: 30000,
  });
  let data = null;
  try {
    data = JSON.parse(res.text);
  } catch {
    throw new Error('续期响应不是 JSON（HTTP ' + res.status + '）');
  }
  if (data.code && data.code !== 0) {
    throw new Error('续期失败：' + (data.msg || data.message || 'code ' + data.code));
  }
  const payload = data.data || data;
  const access = String(payload.accessToken || payload.access_token || '').trim();
  if (!access) throw new Error('续期响应缺少 accessToken');
  return {
    accessToken: access,
    refreshToken: String(payload.refreshToken || payload.refresh_token || token).trim(),
    expiresAt: Number(payload.expiresAt || payload.expires_at || 0) || jwtExpiry(access),
  };
}

/** 从 JWT 的 exp 取过期秒级时间戳；解析失败返回 0。 */
function jwtExpiry(token) {
  try {
    const seg = String(token).split('.')[1];
    if (!seg) return 0;
    const json = Buffer.from(seg.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    const payload = JSON.parse(json);
    return Number(payload.exp || 0);
  } catch {
    return 0;
  }
}

/** JWT 里取 uid / 手机号等展示信息，用于添加账号时自动填充。 */
function jwtClaims(token) {
  try {
    const seg = String(token).split('.')[1];
    if (!seg) return {};
    const json = Buffer.from(seg.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    const p = JSON.parse(json);
    return {
      uid: p.sub || '',
      username: p.preferred_username || '',
      issuer: p.iss || '',
      exp: Number(p.exp || 0),
      authTime: Number(p.auth_time || 0),
    };
  } catch {
    return {};
  }
}

// ── 登录四步链 ────────────────────────────────────────────────

const PLATFORM = 'workbuddy';

/** 匿名请求头：声明本次不带任何凭据。登录链路专用。 */
function anonymousHeaders(ed) {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'User-Agent': userAgent(ed),
    'X-No-Authorization': 'true',
    'X-No-User-Id': 'true',
    'X-No-Enterprise-Id': 'true',
    'X-No-Department-Info': 'true',
  };
}

/**
 * ① 申请登录链接（匿名）。返回给用户打开的 authUrl 与后续轮询用的 state。
 */
async function startAuth(ed) {
  const res = await request({
    method: 'POST',
    url: authBase(ed) + '/auth/state?platform=' + encodeURIComponent(PLATFORM),
    headers: anonymousHeaders(ed),
    body: '{}',
    timeoutMs: 30000,
  });
  let json = null;
  try {
    json = JSON.parse(res.text);
  } catch {
    throw new Error('登录链接响应不是 JSON（HTTP ' + res.status + '）');
  }
  if (json.code && json.code !== 0) {
    throw new Error('申请登录链接失败：' + (json.msg || json.message || 'code ' + json.code));
  }
  const payload = json.data || json;
  const authUrl = String(payload.authUrl || payload.auth_url || '').trim();
  const state = String(payload.state || payload.authState || '').trim();
  if (!authUrl || !state) throw new Error('上游没有返回登录链接或 state');
  return { authUrl, state };
}

/**
 * ③ 轮询登录结果。返回 null 表示用户还没在浏览器里完成登录（码 11217）。
 */
async function pollAuthToken(ed, state) {
  const res = await request({
    method: 'GET',
    url: authBase(ed) + '/auth/token?state=' + encodeURIComponent(state),
    headers: anonymousHeaders(ed),
    timeoutMs: 30000,
  });
  let json = null;
  try {
    json = JSON.parse(res.text);
  } catch {
    throw new Error('登录状态响应不是 JSON（HTTP ' + res.status + '）');
  }
  if (res.status === 401 || res.status === 403) throw new Error('登录态校验失败，请重新发起登录');
  const code = Number(json.code || 0);
  if (code === 11217) return null; // 用户还没登录完
  if (res.status < 200 || res.status > 299) {
    throw new Error('上游返回 ' + res.status + '：' + (json.msg || json.message || '登录状态查询失败'));
  }
  if (code !== 0) throw new Error('登录状态查询失败：' + (json.msg || json.message || 'code ' + code));
  const data = json.data;
  if (!data) return null;
  const access = String(data.accessToken || data.access_token || '').trim();
  if (!access) return null;
  return {
    accessToken: access,
    refreshToken: String(data.refreshToken || data.refresh_token || '').trim(),
    expiresAt: Number(data.expiresAt || data.expires_at || 0) || jwtExpiry(access),
  };
}

/** ④ 拿 token 换账号详情（uid / 手机号）。失败不影响登录，由调用方兜底。 */
async function fetchLoginAccount(ed, session, state) {
  const headers = Object.assign({}, anonymousHeaders(ed), {
    Authorization: 'Bearer ' + session.accessToken,
    'User-Agent': userAgent(ed),
  });
  delete headers['X-No-Authorization'];
  const res = await request({
    method: 'GET',
    url: authBase(ed) + '/login/account?state=' + encodeURIComponent(state),
    headers,
    timeoutMs: 30000,
  });
  try {
    const json = JSON.parse(res.text);
    const data = (json && json.data) || {};
    return {
      uid: String(data.uid || '').trim(),
      username: String(data.username || data.phone || data.preferredUsername || '').trim(),
      nickname: String(data.nickname || '').trim(),
      enterpriseId: String(data.enterpriseId || data.enterprise_id || '').trim(),
    };
  } catch {
    return {};
  }
}

/**
 * 拉模型目录（个人 /v3/config；企业走 console 端点）。
 *
 * 失败时**抛错而不是返回空数组**：空数组会让上层误以为「账号正常但没有模型」，
 * 真实原因（token 非法、被拒、响应不是 JSON）就被吞掉了。
 */
async function fetchModels(ed, account) {
  const headers = Object.assign(billingHeaders(ed, account), { Accept: 'application/json' });
  const url = account.enterpriseId
    ? ed.endpoint + '/v2/console/enterprises/' + encodeURIComponent(account.enterpriseId) + '/config/models'
    : ed.endpoint + '/v3/config';
  const res = await request({ url, headers, timeoutMs: 30000 });

  let json = null;
  try {
    json = JSON.parse(res.text);
  } catch {
    throw new Error(`模型目录响应不是 JSON（HTTP ${res.status}）：${String(res.text || '').slice(0, 120)}`);
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error(`凭证被拒（HTTP ${res.status}）：${json.msg || json.message || 'token 无效或已过期'}`);
  }
  if (json && json.code && json.code !== 0) {
    throw new Error(`上游返回 ${json.code}：${json.msg || json.message || '拉取模型目录失败'}`);
  }
  const container = json && json.data;
  const list = Array.isArray(container) ? container : (container && container.models);
  if (!Array.isArray(list)) {
    throw new Error('响应里没有 data.models 字段，上游可能改了接口');
  }
  return list;
}

/** 查积分（billing 面）。 */
async function fetchBalance(ed, account) {
  const res = await request({
    method: 'POST',
    url: ed.endpoint + '/v2/billing/meter/get-user-resource',
    headers: billingHeaders(ed, account),
    body: JSON.stringify({
      PageNumber: 1,
      PageSize: 100,
      ProductCode: 'p_tcaca',
      Status: [0],
      OnlyValidPeriod: true,
    }),
    timeoutMs: 30000,
  });
  let json = null;
  try {
    json = JSON.parse(res.text);
  } catch {
    return null;
  }
  if (!json || (json.code !== 0 && json.code !== undefined)) return null;
  const data = (json.data && json.data.Response && json.data.Response.Data) || json.data || {};
  const accounts = data.Accounts || [];
  let remain = 0;
  let total = 0;
  accounts.forEach((a) => {
    const size = Number(a.CycleCapacitySize || 0) > 0 ? Number(a.CycleCapacitySize) : Number(a.Capacity || 0);
    const used = Number(a.CycleCapacitySize || 0) > 0 ? Number(a.CycleCapacityUsed || 0) : Number(a.CapacityUsed || 0);
    total += size;
    remain += Math.max(0, size - used);
  });
  return { total, remain, packages: accounts.length };
}

module.exports = {
  EDITIONS,
  edition,
  userAgent,
  authBase,
  chatUrl,
  newRequestId,
  request,
  billingHeaders,
  chatHeaders,
  anonymousHeaders,
  startAuth,
  pollAuthToken,
  fetchLoginAccount,
  refreshToken,
  jwtExpiry,
  jwtClaims,
  fetchModels,
  fetchBalance,
};
