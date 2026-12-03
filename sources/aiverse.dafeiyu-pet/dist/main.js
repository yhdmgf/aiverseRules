'use strict';
// 大肥鱼桌宠 · runtime
//
// 移植自 https://github.com/1190fasheqi/dafeiyu-pet（MIT）
// 原版是 PySide6 桌面程序：无边框透明置顶窗口 + 自由移动 + 托盘菜单。
// muse 的浮层是 WebView 页面，移动/穿透/置顶由宿主托管，所以这里只保留
// 「原版依赖系统能力」的那部分：AI 对话、天气、系统状态监控、配置持久化。
//
// 协议：宿主 → 插件 method 为 tool.invoke / hook.invoke / ui.invoke，
//       handler 名在 params.handler，参数在 params.args。

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const os = require('os');
const https = require('https');
const http = require('http');

// ── 配置 ────────────────────────────────────────────────────
const DEFAULTS = {
  city: '汕头',
  petWidth: 60,           // 桌宠宽度 px（高度按原图比例 238/178 换算）
  sizeLevel: 'small',     // tiny / small / medium / large / huge
  dsKey: '',
  dsBaseUrl: 'https://api.deepseek.com/v1',
  dsModel: 'deepseek-chat',
  sayMaxLen: 25,
  checkIntervalMs: 10000,
  cpuThreshold: 90,
  memThreshold: 95,
  gpuTempThreshold: 80,
  showStateBubbles: true,
  autoShow: false,        // App 启动/回到前台时自动放出桌宠
  autoShowDelayMs: 1200,  // 启动时等宿主浮层服务就绪的延迟
  autoShowPollMs: 4000    // 前台状态轮询间隔
};

const DS_SYSTEM =
  '你是桌面宠物大肥鱼，贱兮兮但可爱，每句话不超过25字，偶尔吐槽主人但别真骂人。';

const CONFIG_FILE = 'data://config.json';
const HISTORY_LIMIT = 40;
const HOST_TIMEOUT_MS = 8000;

// ── 宿主调用 ────────────────────────────────────────────────
let hostSeq = 0;
const hostPending = new Map();
const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');

function hostCall(method, params) {
  const id = 'host-' + (++hostSeq);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (hostPending.has(id)) {
        hostPending.delete(id);
        reject(Object.assign(new Error('宿主未在 ' + HOST_TIMEOUT_MS + 'ms 内回应 ' + method), { code: 'HOST_TIMEOUT' }));
      }
    }, HOST_TIMEOUT_MS);
    hostPending.set(id, {
      resolve: (v) => { clearTimeout(timer); resolve(v); },
      reject: (e) => { clearTimeout(timer); reject(e); }
    });
    send({ jsonrpc: '2.0', id, method, params: params || {} });
  });
}

const log = (message, level) =>
  hostCall('host.log', { level: level || 'info', message }).catch(() => {});

// ── 配置读写（data:// 私有存储）──────────────────────────────
let configCache = null;

async function readConfig() {
  if (configCache) return configCache;
  try {
    const file = await hostCall('host.fs.read', { path: CONFIG_FILE });
    const parsed = JSON.parse(String((file && file.content) || '{}'));
    configCache = Object.assign({}, DEFAULTS, parsed);
  } catch (e) {
    configCache = Object.assign({}, DEFAULTS);
  }
  return configCache;
}

async function writeConfig(patch) {
  const cur = await readConfig();
  const next = Object.assign({}, cur, patch || {});
  configCache = next;
  try {
    await hostCall('host.fs.write', { path: CONFIG_FILE, content: JSON.stringify(next, null, 2) });
  } catch (e) {
    log('写配置失败：' + ((e && e.message) || e), 'warn');
  }
  return next;
}

// ── 浮层消息 ────────────────────────────────────────────────
const SURFACE = 'pet';

// 浮层状态：设置页与浮层页面都可能创建/关闭，runtime 统一记一份，
// 这样设置页重开后能通过 overlay.status 拿到真实状态。
let overlayId = null;
let overlayVisible = false;

function postToPet(payload) {
  return hostCall('host.overlay.postMessage', { surface: SURFACE, payload }).catch(() => {});
}

const say = (text, opts) => postToPet(Object.assign({ type: 'say', text }, opts || {}));
const hint = (text) => postToPet({ type: 'hint', text });
const setState = (state) => postToPet({ type: 'state', state });

// ── 对话历史 ────────────────────────────────────────────────
const history = [];

function pushHistory(role, content) {
  history.push({ role, content });
  while (history.length > HISTORY_LIMIT) history.shift();
}

// ── HTTP 请求（不引第三方库，用内置 https/http）──────────────
function request(urlStr, options) {
  const opts = options || {};
  return new Promise((resolve, reject) => {
    let url;
    try { url = new URL(urlStr); } catch (e) { return reject(new Error('URL 不合法：' + urlStr)); }
    const lib = url.protocol === 'http:' ? http : https;
    const body = opts.body ? Buffer.from(opts.body, 'utf8') : null;
    const headers = Object.assign({ 'User-Agent': 'muse-dafeiyu-pet/1.0' }, opts.headers || {});
    if (body) headers['Content-Length'] = body.length;

    const req = lib.request({
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || (url.protocol === 'http:' ? 80 : 443),
      path: url.pathname + url.search,
      method: opts.method || 'GET',
      headers
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        if (res.statusCode >= 400) {
          const err = new Error('HTTP ' + res.statusCode + '：' + text.slice(0, 200));
          err.status = res.statusCode;
          return reject(err);
        }
        resolve(text);
      });
    });
    req.on('error', reject);
    req.setTimeout(opts.timeout || 20000, () => {
      req.destroy(new Error('请求超时'));
    });
    if (body) req.write(body);
    req.end();
  });
}

// ── DeepSeek 对话 ───────────────────────────────────────────
async function callDeepSeek(userMsg) {
  const cfg = await readConfig();
  if (!cfg.dsKey) {
    return { ok: false, code: 'NO_KEY', message: '还没设置 DeepSeek API Key' };
  }

  const messages = [{ role: 'system', content: DS_SYSTEM }]
    .concat(history)
    .concat([{ role: 'user', content: userMsg }]);

  const payload = JSON.stringify({
    model: cfg.dsModel || DEFAULTS.dsModel,
    messages,
    max_tokens: 120,
    temperature: 1.15,
    stream: false
  });

  let text;
  try {
    text = await request(String(cfg.dsBaseUrl || DEFAULTS.dsBaseUrl).replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + cfg.dsKey
      },
      body: payload,
      timeout: 25000
    });
  } catch (e) {
    return { ok: false, code: 'HTTP_ERROR', message: String((e && e.message) || e) };
  }

  let reply = '';
  try {
    const data = JSON.parse(text);
    const choice = data && data.choices && data.choices[0];
    reply = String((choice && choice.message && choice.message.content) || '').trim();
  } catch (e) {
    return { ok: false, code: 'BAD_RESPONSE', message: '返回不是合法 JSON：' + text.slice(0, 120) };
  }

  if (!reply) return { ok: false, code: 'EMPTY_REPLY', message: '模型没返回内容' };

  // 原版要求每句不超过 25 字，超了就截断
  const maxLen = Number(cfg.sayMaxLen) || DEFAULTS.sayMaxLen;
  if (reply.length > maxLen) reply = reply.slice(0, maxLen) + '…';

  pushHistory('user', userMsg);
  pushHistory('assistant', reply);

  return { ok: true, reply };
}

// ── 天气（wttr.in，与原版一致）───────────────────────────────
async function getWeather() {
  const cfg = await readConfig();
  const city = String(cfg.city || DEFAULTS.city);
  const url = 'https://wttr.in/' + encodeURIComponent(city) + '?format=j1';
  let text;
  try {
    text = await request(url, { timeout: 15000 });
  } catch (e) {
    return { ok: false, code: 'HTTP_ERROR', message: '取天气失败：' + ((e && e.message) || e) };
  }
  try {
    const data = JSON.parse(text);
    const cur = data.current_condition && data.current_condition[0];
    if (!cur) return { ok: false, code: 'NO_DATA', message: '天气数据为空' };
    const temp = cur.temp_C;
    const desc = (cur.lang_zh && cur.lang_zh[0] && cur.lang_zh[0].value)
      || (cur.weatherDesc && cur.weatherDesc[0] && cur.weatherDesc[0].value)
      || '';
    const line = city + '今天 ' + temp + '°，天气' + desc;
    return { ok: true, city, temp, desc, line };
  } catch (e) {
    return { ok: false, code: 'BAD_RESPONSE', message: '天气返回解析失败' };
  }
}

// ── 系统状态（原版用 psutil + pynvml，这里读 /proc）──────────
function readCpuPercent() {
  // 主路径：/proc/stat 两次采样，与 psutil 的 interval 语义一致。
  // 部分受限环境（PRoot、部分 Android 内核）读不到 /proc/stat，回退到 loadavg。
  return new Promise((resolve) => {
    const read = () => {
      try {
        const line = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0];
        const parts = line.trim().split(/\s+/).slice(1).map(Number);
        const idle = parts[3] + (parts[4] || 0);
        const total = parts.reduce((a, b) => a + b, 0);
        return { idle, total };
      } catch (e) { return null; }
    };

    const a = read();
    if (!a) return resolve(cpuFromLoadavg());

    setTimeout(() => {
      const b = read();
      if (!b || b.total === a.total) return resolve(cpuFromLoadavg());
      const dTotal = b.total - a.total;
      const dIdle = b.idle - a.idle;
      if (dTotal <= 0) return resolve(cpuFromLoadavg());
      resolve(Math.round((1 - dIdle / dTotal) * 100));
    }, 600);
  });
}

// 核心数：os.cpus() 在受限容器里可能返回空数组，回退数 /proc/cpuinfo
function coreCount() {
  try {
    const list = os.cpus();
    if (list && list.length) return list.length;
  } catch (e) { /* 继续 */ }
  try {
    const info = fs.readFileSync('/proc/cpuinfo', 'utf8');
    const n = (info.match(/^processor\s*:/gm) || []).length;
    if (n > 0) return n;
  } catch (e) { /* 继续 */ }
  return 1;
}

// 回退：用平均负载除以核数，作为 CPU 占用率的近似。
// /proc/loadavg 读不到时 os.loadavg() 在部分环境会返回 [0,0,0]，
// 这时 CPU 视为不可用（返回 null），由调用方显示「不可用」而不是假报 0%。
function cpuFromLoadavg() {
  let load = null;
  try { load = os.loadavg()[0]; } catch (e) { load = null; }
  if (load === null || !isFinite(load)) {
    try {
      const text = fs.readFileSync('/proc/loadavg', 'utf8').trim();
      load = parseFloat(text.split(/\s+/)[0]);
    } catch (e) { return null; }
  }
  if (!isFinite(load) || load <= 0) return null;
  const cores = coreCount();
  return Math.min(100, Math.round((load / cores) * 100));
}

function readMemPercent() {
  try {
    const text = fs.readFileSync('/proc/meminfo', 'utf8');
    const get = (key) => {
      const m = text.match(new RegExp('^' + key + ':\\s+(\\d+)', 'm'));
      return m ? Number(m[1]) : 0;
    };
    const total = get('MemTotal');
    const avail = get('MemAvailable');
    if (!total) return null;
    return Math.round((1 - avail / total) * 100);
  } catch (e) { return null; }
}

function readGpuTemp() {
  // 与 pynvml 等价：找 NVIDIA 的温度传感器节点
  const bases = ['/sys/class/thermal', '/sys/class/hwmon'];
  for (const base of bases) {
    let entries;
    try { entries = fs.readdirSync(base); } catch (e) { continue; }
    for (const name of entries) {
      const typePath = path.join(base, name, 'type');
      const tempPath = path.join(base, name, 'temp');
      try {
        const type = fs.readFileSync(typePath, 'utf8').trim().toLowerCase();
        if (type.indexOf('gpu') < 0 && type.indexOf('nvidia') < 0) continue;
        const raw = Number(fs.readFileSync(tempPath, 'utf8').trim());
        if (!raw) continue;
        return raw > 1000 ? Math.round(raw / 1000) : Math.round(raw);
      } catch (e) { /* 下一个 */ }
    }
  }
  return null;
}

let lastAlertAt = 0;
let lastAlertKey = '';

async function checkSystemStatus() {
  const cfg = await readConfig();
  const now = Date.now();
  if (now - lastAlertAt < Number(cfg.checkIntervalMs || DEFAULTS.checkIntervalMs)) return null;

  const cpu = await readCpuPercent();
  const mem = readMemPercent();
  const gpu = readGpuTemp();

  let alertKey = '';
  let alertText = '';

  if (cpu !== null && cpu > Number(cfg.cpuThreshold || DEFAULTS.cpuThreshold)) {
    alertKey = 'cpu';
    alertText = 'CPU ' + cpu + '% 了，烫手！';
  } else if (mem !== null && mem > Number(cfg.memThreshold || DEFAULTS.memThreshold)) {
    alertKey = 'mem';
    alertText = '内存 ' + mem + '% 了，快清理！';
  } else if (gpu !== null && gpu > Number(cfg.gpuTempThreshold || DEFAULTS.gpuTempThreshold)) {
    alertKey = 'gpu';
    alertText = '显卡 ' + gpu + '°C，要烧了！';
  }

  if (alertText && alertKey !== lastAlertKey) {
    lastAlertAt = now;
    lastAlertKey = alertKey;
    say(alertText);
    log('系统告警：' + alertText, 'warn');
  } else if (!alertText) {
    lastAlertKey = '';
  }

  return { cpu, mem, gpu };
}

// ── 浮层生命周期 ────────────────────────────────────────────
// 抽成函数，boot / pluginEnabled / tools.overlay 共用。
async function showOverlay() {
  if (overlayVisible && overlayId) return { ok: true, overlayId, reused: true };

  // 用已保存的尺寸创建，保持用户设定的大小
  const cfg = await readConfig();
  const w = Math.max(20, Math.min(220, Number(cfg.petWidth) || DEFAULTS.petWidth));
  const h = Math.round(w * 238 / 178) + 56;

  try {
    const info = await hostCall('host.overlay.create', {
      surface: SURFACE,
      width: w,
      height: h
    });
    overlayId = (info && (info.overlayId || info.id)) || null;
    overlayVisible = !!overlayId;
    log('浮层已创建：' + overlayId + ' (' + w + 'x' + h + ')');
    return { ok: true, overlayId, width: w, height: h };
  } catch (e) {
    overlayId = null;
    overlayVisible = false;
    const code = (e && e.code) || 'CREATE_FAILED';
    if (/ALREADY|EXISTS/i.test(code)) {
      overlayVisible = true;
      return { ok: true, reused: true };
    }
    log('创建浮层失败：' + code, 'warn');
    return { ok: false, code, message: String((e && e.message) || e) };
  }
}

async function hideOverlay() {
  try {
    await hostCall('host.overlay.close', overlayId ? { surface: SURFACE, overlayId } : { surface: SURFACE });
  } catch (e) {
    const code = (e && e.code) || '';
    if (!/NOT_FOUND/i.test(code)) {
      log('关闭浮层失败：' + code, 'warn');
    }
  }
  overlayId = null;
  overlayVisible = false;
  return { ok: true };
}

// ── 自启：进入 App 自动放出桌宠 ──────────────────────────────
// 宿主只有 app.started（进程启动）这一个生命周期事件，没有 resume / 前台事件，
// 所以「每次进入 App」靠轮询 host.app.isForeground 的上升沿补齐：
//   prev=false → now=true  视为重新进入 App，需要自启就放出来。
// 用户手动关掉桌宠后，本次前台会话内不再自动弹（否则关不掉），
// 等 App 退出前台再回来才恢复。
let autoShowSuppressed = false;
let lastForeground = null;
let autoShowTimer = null;
let authTipSent = false;

async function readForeground() {
  try {
    const r = await hostCall('host.app.isForeground', {});
    if (typeof r === 'boolean') return r;
    if (r && typeof r.foreground === 'boolean') return r.foreground;
    if (r && typeof r.isForeground === 'boolean') return r.isForeground;
  } catch (e) {
    // 旧宿主没有这个方法：返回 null，调用方不做处理
  }
  return null;
}

async function autoShowPass(reason) {
  const cfg = await readConfig();
  if (!cfg.autoShow) return { ok: false, code: 'DISABLED' };
  if (autoShowSuppressed) return { ok: false, code: 'SUPPRESSED' };
  if (overlayVisible) return { ok: true, skipped: 'visible' };

  const r = await showOverlay();
  if (r && r.ok) {
    log('自启显示桌宠（' + reason + '）');
    setTimeout(() => say('我来啦～'), 900);
  } else {
    const code = String((r && r.code) || 'UNKNOWN');
    log('自启显示失败（' + reason + '）：' + code, 'warn');
    // 没授权悬浮窗时啥也不会发生，用户只会觉得「开关没生效」，提示一次
    if (!authTipSent && /NOT_AUTHORIZED|AUTH|PERMISSION/i.test(code)) {
      authTipSent = true;
      hostCall('host.tip', { text: '大肥鱼自启失败：到「插件 → 大肥鱼桌宠」里授予悬浮窗权限' })
        .catch(() => {});
    }
  }
  return r;
}

// 启动时浮层服务/权限可能还没就绪，做有限次重试；前台上升沿用单次即可。
async function attemptAutoShow(reason, tries) {
  const left = tries === undefined ? 3 : tries;
  const r = await autoShowPass(reason);
  if (r && r.ok) return r;
  if (r && (r.code === 'DISABLED' || r.code === 'SUPPRESSED')) return r;
  if (left <= 1) return r;
  await new Promise((resolve) => setTimeout(resolve, 2500));
  return attemptAutoShow(reason, left - 1);
}

async function startAutoShowWatcher() {
  if (autoShowTimer) return;

  // 轮询间隔读配置，默认 4s；下限 100ms 防止把宿主问爆
  let interval = Number(DEFAULTS.autoShowPollMs);
  try {
    const cfg = await readConfig();
    const v = Number(cfg.autoShowPollMs);
    if (isFinite(v) && v >= 100) interval = v;
  } catch (e) { /* 用默认值 */ }
  if (autoShowTimer) return;

  autoShowTimer = setInterval(async () => {
    const fg = await readForeground();
    if (fg === null) return;
    const prev = lastForeground;
    lastForeground = fg;
    if (!fg) return;
    // 从后台回到前台：解除手动关闭的抑制
    if (prev === false) autoShowSuppressed = false;
    if (prev === false || prev === null) {
      attemptAutoShow('前台', 1).catch(() => {});
    }
  }, interval);
  log('自启监视已启动，间隔 ' + interval + 'ms');
}

// ── 聊天状态 ────────────────────────────────────────────────
let chatting = false;

async function handleChat(args) {
  const text = String((args && args.text) || '').trim();
  if (!text) return { ok: false, code: 'EMPTY', message: '没收到内容' };

  chatting = true;
  say('让我想想……');
  const result = await callDeepSeek(text);
  chatting = false;

  if (!result.ok) {
    if (result.code === 'NO_KEY') {
      say('先设置 Key 才能聊天哦');
      hint('设置页 → DeepSeek 对话 → 填 API Key');
    } else {
      say('脑子卡住了……');
      log('对话失败：' + result.message, 'warn');
    }
    return result;
  }

  // 用 say 消息下发，浮层页面收到后显示气泡并结束「思考中」
  postToPet({ type: 'say', text: result.reply, endChat: true });
  return { ok: true, reply: result.reply };
}

// ── handlers ────────────────────────────────────────────────
const handlers = {
  'hooks.boot': async () => {
    const cfg = await readConfig();
    log('大肥鱼启动，petWidth=' + cfg.petWidth + '，autoShow=' + !!cfg.autoShow);
    lastForeground = null;
    startAutoShowWatcher();
    if (cfg.autoShow) {
      const delay = Number(cfg.autoShowDelayMs) || DEFAULTS.autoShowDelayMs;
      setTimeout(() => { attemptAutoShow('启动', 3).catch(() => {}); }, delay);
    }
    return { ok: true };
  },

  'hooks.pluginEnabled': async () => ({ ok: true }),

  'hooks.agentRunStarted': async () => {
    const cfg = await readConfig();
    if (cfg.showStateBubbles !== false) setState('thinking');
    return { ok: true };
  },

  'hooks.agentToolStarted': async () => {
    const cfg = await readConfig();
    if (cfg.showStateBubbles !== false) setState('working');
    return { ok: true };
  },

  'hooks.agentRunFinished': async (args) => {
    const cfg = await readConfig();
    if (cfg.showStateBubbles === false) return { ok: true };
    const status = (args && args.status) || 'success';
    if (status === 'success') setState('success');
    else if (status === 'cancelled') setState('idle');
    else setState('error');
    return { ok: true };
  },

  // 浮层状态查询：设置页挂载时调用，避免页面重开后不知道桌宠是否还开着
  'overlay.status': async () => {
    const cfg = await readConfig();
    return {
      ok: true,
      overlayId,
      visible: overlayVisible,
      surface: SURFACE,
      autoShow: !!cfg.autoShow
    };
  },

  // 设置页创建/关闭浮层后同步状态
  'overlay.created': async (args) => {
    if (args && args.overlayId) overlayId = String(args.overlayId);
    overlayVisible = true;
    log('浮层已创建：' + overlayId);
    return { ok: true, overlayId };
  },

  'overlay.closed': async () => {
    overlayId = null;
    overlayVisible = false;
    return { ok: true };
  },

  // 浮层页面自己关掉（长按菜单 → 隐藏）：同步状态并压制自启，
  // 否则 runtime 还记着 visible，自启永远不再弹
  'overlay.petHidden': async () => {
    overlayId = null;
    overlayVisible = false;
    autoShowSuppressed = true;
    log('桌宠从浮层菜单隐藏');
    return { ok: true };
  },

  // 浮层页面回调
  'overlay.petReady': async () => {
    overlayVisible = true;
    const cfg = await readConfig();
    // 页面拿到后按这个尺寸自绘，并同步窗口大小
    return {
      ok: true,
      mode: 'wander',
      hasKey: !!cfg.dsKey,
      city: cfg.city,
      petWidth: Number(cfg.petWidth) || DEFAULTS.petWidth,
      sizeLevel: cfg.sizeLevel || DEFAULTS.sizeLevel
    };
  },

  'overlay.message': async (args) => {
    const payload = (args && args.payload) || {};
    const type = payload.type;

    if (type === 'chat') {
      const text = String(payload.text || '').trim();
      // 没带文字：只是请求打开输入框，回一个 needKey 让页面决定提示
      if (!text) {
        return { ok: true, needKey: !(await readConfig()).dsKey };
      }
      // 带文字：直接走 DeepSeek，结果通过浮层消息播报
      const result = await handleChat({ text });
      return result;
    }

    if (type === 'feed') {
      const food = payload.food || '🐟';
      say('吃了' + food);
      return { ok: true, food };
    }

    if (type === 'mode') {
      return { ok: true, mode: payload.mode };
    }

    if (type === 'size') {
      const patch = {};
      if (payload.width) patch.petWidth = Math.max(20, Math.min(220, Number(payload.width)));
      if (payload.size) patch.sizeLevel = String(payload.size);
      await writeConfig(patch);
      return { ok: true, width: patch.petWidth || null, size: patch.sizeLevel || null };
    }

    if (type === 'activity') return { ok: true };

    return { ok: true };
  },

  // 工具：设置桌宠大小
  'tools.size': async (args) => {
    const patch = {};
    if (args && args.level) {
      const levels = { tiny: 20, small: 60, medium: 110, large: 160, huge: 210 };
      if (!levels[args.level]) {
        return { ok: false, code: 'BAD_LEVEL', message: 'level 只接受 tiny / small / medium / large / huge' };
      }
      patch.sizeLevel = args.level;
      patch.petWidth = levels[args.level];
    } else if (args && args.width) {
      const w = Math.max(20, Math.min(220, Number(args.width)));
      if (!isFinite(w)) return { ok: false, code: 'BAD_WIDTH', message: 'width 必须是数字' };
      patch.petWidth = w;
      patch.sizeLevel = w <= 40 ? 'tiny' : (w <= 85 ? 'small' : (w <= 135 ? 'medium' : (w <= 185 ? 'large' : 'huge')));
    } else {
      return { ok: false, code: 'NO_ARG', message: '给 level 或 width' };
    }
    const next = await writeConfig(patch);
    postToPet({ type: 'size', size: next.sizeLevel, width: next.petWidth });
    return { ok: true, width: next.petWidth, size: next.sizeLevel };
  },

  // 工具：显示/关闭桌宠
  'tools.overlay': async (args) => {
    const action = String((args && args.action) || 'show');
    if (action === 'show') {
      const r = await showOverlay();
      return Object.assign({ action: 'show' }, r);
    }
    if (action === 'hide') {
      // 手动关掉就压制本次前台会话的自启，不然关了下一次轮询又弹回来
      autoShowSuppressed = true;
      await hideOverlay();
      return { ok: true, action: 'hide' };
    }
    return { ok: false, code: 'BAD_ACTION', message: 'action 只接受 show / hide' };
  },

  // 配置
  'ui.config.get': async () => {
    const cfg = await readConfig();
    // Key 只回是否已设置，不回明文
    return {
      ok: true,
      config: Object.assign({}, cfg, { dsKey: cfg.dsKey ? '***' : '' }),
      hasKey: !!cfg.dsKey
    };
  },

  'ui.config.set': async (args) => {
    const patch = (args && args.patch) || {};
    const safe = {};
    const keys = ['city', 'dsKey', 'dsBaseUrl', 'dsModel', 'sayMaxLen',
      'checkIntervalMs', 'cpuThreshold', 'memThreshold', 'gpuTempThreshold', 'showStateBubbles',
      'petWidth', 'sizeLevel', 'autoShow', 'autoShowDelayMs'];
    for (const k of keys) {
      if (patch[k] !== undefined) safe[k] = patch[k];
    }
    // 传 *** 表示不改 Key
    if (safe.dsKey === '***') delete safe.dsKey;
    if (safe.autoShow !== undefined) safe.autoShow = !!safe.autoShow;
    const next = await writeConfig(safe);

    // 刚打开开关：桌宠没显示就立刻放出来，不用等下一次启动
    if (safe.autoShow === true && !overlayVisible) {
      autoShowSuppressed = false;
      setTimeout(() => { attemptAutoShow('开启开关', 2).catch(() => {}); }, 300);
    }
    return { ok: true, config: Object.assign({}, next, { dsKey: next.dsKey ? '***' : '' }) };
  },

  'ui.history.clear': async () => {
    history.length = 0;
    return { ok: true };
  }
};

// ── 宿主请求分发 ────────────────────────────────────────────
const CALL_METHODS = ['tool.invoke', 'hook.invoke', 'ui.invoke'];

function replyOk(id, result) {
  send({ jsonrpc: '2.0', id, result: result === undefined ? null : result });
}
function replyErr(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message: String(message) } });
}

function handleHostRequest(id, method, params) {
  params = params || {};
  if (CALL_METHODS.indexOf(method) < 0) {
    return replyErr(id, 'METHOD_UNKNOWN', method);
  }
  const handler = handlers[params.handler];
  if (typeof handler !== 'function') {
    return replyErr(id, 'HANDLER_NOT_FOUND', params.handler);
  }
  Promise.resolve()
    .then(() => handler(params.args || {}))
    .then((result) => replyOk(id, result))
    .catch((error) => replyErr(id, 'PLUGIN_ERROR', (error && error.message) || error));
}

function handleHostResponse(id, message) {
  const key = String(id);
  const pending = hostPending.get(key);
  if (!pending) return;
  hostPending.delete(key);
  if (message.error) {
    const err = new Error(message.error.message || 'host error');
    err.code = message.error.code || 'HOST_ERROR';
    pending.reject(err);
  } else {
    pending.resolve(message.result === undefined ? null : message.result);
  }
}

// ── 进程存活 ────────────────────────────────────────────────
process.on('uncaughtException', (error) => {
  try {
    send({ jsonrpc: '2.0', id: 'crash-' + Date.now(),
      error: { code: 'PLUGIN_UNCAUGHT', message: String((error && error.stack) || error) } });
  } catch (e) { /* stdout 已关 */ }
});

process.on('unhandledRejection', (reason) => {
  try {
    send({ jsonrpc: '2.0', id: 'reject-' + Date.now(),
      error: { code: 'PLUGIN_UNHANDLED', message: String((reason && reason.message) || reason) } });
  } catch (e) { /* 同上 */ }
});

// 进程被宿主按需拉起时也会走到这里：app.started 不一定每次都经过
// （进程空闲回收后再按需拉起，就收不到 boot），所以进程一起来就挂上监视。
setTimeout(() => { startAutoShowWatcher(); }, 0);

const rl = readline.createInterface({ input: process.stdin });

rl.on('line', (line) => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); } catch (e) { return; }
  try {
    if (message.method && message.id !== undefined) {
      handleHostRequest(message.id, message.method, message.params || {});
    } else if (message.method) {
      // 无 id 的通知，忽略
    } else if (message.id !== undefined) {
      handleHostResponse(message.id, message);
    }
  } catch (error) {
    if (message && message.id !== undefined) {
      replyErr(message.id, 'PLUGIN_ERROR', (error && error.message) || error);
    }
  }
});

rl.on('close', () => process.exit(0));
