'use strict';

/**
 * 账号池：持久化 + 轮转 + 冷却。
 *
 * 落盘用 JSON（含 accessToken/refreshToken 明文，与 App 的 SharedPreferences 同级信任模型）。
 * 写入用「临时文件 + rename」避免进程被杀时留下半个文件。
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const upstream = require('./upstream');

const PLUGIN_ID = '一束挽风.wb-gateway';
const DATA_DIR = path.join(os.homedir(), '.muse', 'plugin-data', PLUGIN_ID);
// 历史 id 的数据目录（从近到远）：插件改过几次 id，逐级回退读，避免用户重登
const LEGACY_DATA_DIRS = [
  path.join(os.homedir(), '.muse', 'plugin-data', 'yishuwanfeng.wb-gateway'),
  path.join(os.homedir(), '.muse', 'plugin-data', 'bigorange.wb-gateway'),
];
const ACCOUNTS_FILE = path.join(DATA_DIR, 'accounts.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

const DEFAULT_CONFIG = {
  host: '0.0.0.0',
  port: 7863,
  apiKey: '',
  defaultModel: 'auto',
  autoStart: true,
  upstreamAutoRefresh: true,
};

function ensureDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  migrateLegacyDir();
}

/** 首次启动时把旧 id 目录下的账号/配置搬过来（只搬缺的文件）。 */
let migrated = false;
function migrateLegacyDir() {
  if (migrated) return;
  migrated = true;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    ['accounts.json', 'config.json'].forEach((name) => {
      const to = path.join(DATA_DIR, name);
      if (fs.existsSync(to)) return; // 新目录已有，不覆盖
      // 依次尝试历史目录，取第一个存在的
      for (const dir of LEGACY_DATA_DIRS) {
        const from = path.join(dir, name);
        if (!fs.existsSync(from)) continue;
        fs.copyFileSync(from, to);
        try { fs.chmodSync(to, 0o600); } catch {}
        break;
      }
    });
  } catch {
    // 迁移失败不阻塞：用户重新登录即可
  }
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  ensureDir();
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

// ── 配置 ──────────────────────────────────────────────────────

function readConfig() {
  const raw = readJson(CONFIG_FILE, {});
  const merged = Object.assign({}, DEFAULT_CONFIG, raw);
  merged.port = Number(merged.port) || DEFAULT_CONFIG.port;
  return merged;
}

function writeConfig(patch) {
  const next = Object.assign(readConfig(), patch);
  writeJson(CONFIG_FILE, next);
  return next;
}

// ── 账号 ──────────────────────────────────────────────────────

let cache = null;

function load() {
  if (cache) return cache;
  const raw = readJson(ACCOUNTS_FILE, { accounts: [] });
  const list = Array.isArray(raw.accounts) ? raw.accounts : [];
  cache = list.map(normalize);
  return cache;
}

function normalize(acc) {
  return {
    id: acc.id || crypto.randomUUID(),
    label: acc.label || '账号',
    uid: acc.uid || '',
    edition: acc.edition === 'intl' ? 'intl' : 'cn',
    enterpriseId: acc.enterpriseId || '',
    domain: acc.domain || '',
    accessToken: acc.accessToken || '',
    refreshToken: acc.refreshToken || '',
    expiresAt: Number(acc.expiresAt || 0) || upstream.jwtExpiry(acc.accessToken || ''),
    enabled: acc.enabled !== false,
    // 账号级冷却：额度耗尽/被封时短暂停用，避免持续打上游
    cooldownUntil: Number(acc.cooldownUntil || 0),
    lastError: acc.lastError || '',
    lastUsedAt: Number(acc.lastUsedAt || 0),
    // 实际承接请求的次数：界面据此标「使用中」（轮转最先派给它的就是最近用过的）
    useCount: Number(acc.useCount || 0),
    // 积分快照：刷新时写入，界面直接读，避免每次打开页面都打上游
    balance: acc.balance && typeof acc.balance === 'object' ? acc.balance : null,
    balanceAt: Number(acc.balanceAt || 0),
  };
}

function save(list) {
  cache = list.map(normalize);
  writeJson(ACCOUNTS_FILE, { accounts: cache });
  return cache;
}

function all() {
  return load().slice();
}

function get(id) {
  return load().find((a) => a.id === id) || null;
}

/**
 * 从各种「粘贴形态」里取出真正的 JWT。
 *
 * 用户常见的两种错粘：
 *   1. 把整个账号 JSON 粘进 accessToken 框（`{"label":"...","accessToken":"eyJ..."}`）
 *   2. 粘进来的值带引号、换行或空格
 * 不清洗会让 Authorization 头带上非法字符，上游直接拒绝，
 * 表现为「模型列表为空」而不是明确报错，很难自查。
 */
function extractJwt(value) {
  let text = String(value == null ? '' : value).trim();
  if (!text) return '';
  // 形如 JSON 对象/数组：从中挖出 token 字段
  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      const obj = Array.isArray(parsed) ? parsed[0] : parsed;
      if (obj && typeof obj === 'object') {
        return extractJwt(obj.accessToken || obj.access_token || obj.token || '');
      }
    } catch {
      // 不是合法 JSON：继续按文本清洗
    }
  }
  // 去引号、空白；JWT 只由 base64url 与点组成
  text = text.replace(/^["']+|["']+$/g, '').replace(/\s+/g, '');
  const match = text.match(/eyJ[A-Za-z0-9_.-]+/);
  return match ? match[0] : text;
}

/**
 * 添加账号：粘贴 accessToken（可选 refreshToken）即插即用。
 * 从 JWT 里自动补 uid，避免用户手填错。
 */
function add(input) {
  const accessToken = extractJwt(input.accessToken || input.access_token || input.token);
  if (!accessToken) throw new Error('缺少 accessToken');
  const claims = upstream.jwtClaims(accessToken);
  const list = all();
  const acc = normalize({
    id: crypto.randomUUID(),
    label: input.label || claims.username || claims.uid || '账号',
    uid: input.uid || claims.uid || '',
    edition: input.edition || 'cn',
    enterpriseId: input.enterpriseId || '',
    domain: input.domain || '',
    accessToken,
    refreshToken: String(input.refreshToken || '').trim(),
    expiresAt: claims.exp || upstream.jwtExpiry(accessToken),
    enabled: true,
  });
  list.push(acc);
  save(list);
  return acc;
}

/**
 * 批量导入。
 *
 * 兼容三种常见粘贴形态（都是 App 里「复制账号」能拿到的形状）：
 *   1. JSON 数组：[{...},{...}]
 *   2. 多条 JSON 对象拼接（换行分隔）：{...}{...} 或换行 {} 换行 {}
 *   3. 每行一个裸 accessToken 字符串
 *
 * 去重按 uid：已有 uid 的账号跳过（不覆盖已有 token，避免误把好账号写坏）。
 * 返回逐条结果，让界面能说清楚哪条成功、哪条因为什么跳过了。
 */
function importMany(text) {
  const entries = parseImportText(text);
  if (!entries.length) throw new Error('没解析到可用账号（支持 JSON 数组、多条 JSON、或每行一个 token）');

  const list = all();
  const existingUid = new Set(list.filter((a) => a.uid).map((a) => a.uid));
  const existingToken = new Set(list.map((a) => a.accessToken));
  const results = [];

  entries.forEach((entry, index) => {
    const raw = typeof entry === 'string' ? { accessToken: entry } : entry;
    const accessToken = extractJwt(raw.accessToken || raw.access_token || raw.token);
    const refreshToken = extractJwt(raw.refreshToken || raw.refresh_token);

    if (!accessToken) {
      results.push({ index, ok: false, reason: '缺少 accessToken' });
      return;
    }
    if (existingToken.has(accessToken)) {
      results.push({ index, ok: false, reason: '重复（token 已存在）', label: raw.label || '' });
      return;
    }
    const claims = upstream.jwtClaims(accessToken);
    // 过期判断用 JWT 自己的 exp（raw.exp 只是某些导出格式带的冗余字段），
    // 否则裸 token 粘贴时这条检查形同虚设。
    const expSeconds = claims.exp || Number(raw.exp || 0);
    if (expSeconds && expSeconds * 1000 < Date.now()) {
      results.push({ index, ok: false, reason: 'token 已过期', label: raw.label || claims.username || '' });
      return;
    }
    if (claims.uid && existingUid.has(claims.uid)) {
      results.push({ index, ok: false, reason: '重复（该 uid 已导入）', label: raw.label || claims.username || claims.uid });
      return;
    }

    const acc = normalize({
      id: crypto.randomUUID(),
      label: raw.label || claims.username || claims.uid || '账号 ' + (index + 1),
      uid: raw.uid || claims.uid || '',
      edition: raw.edition || 'cn',
      enterpriseId: raw.enterpriseId || raw.enterprise_id || '',
      domain: raw.domain || '',
      accessToken,
      refreshToken,
      expiresAt: expSeconds || upstream.jwtExpiry(accessToken),
      enabled: true,
    });
    list.push(acc);
    if (acc.uid) existingUid.add(acc.uid);
    existingToken.add(accessToken);
    results.push({ index, ok: true, label: acc.label, uid: acc.uid, edition: acc.edition });
  });

  save(list);
  const ok = results.filter((r) => r.ok).length;
  return { total: results.length, imported: ok, skipped: results.length - ok, results };
}

/** 把粘贴文本拆成账号条目（已尽量宽容，剩余交给逐条校验）。 */
function parseImportText(text) {
  const raw = String(text || '').trim();
  if (!raw) return [];

  // 1) 整体就是一个 JSON 数组
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object') {
      // 可能是 {accounts:[...]} 这种导出格式
      if (Array.isArray(parsed.accounts)) return parsed.accounts;
      return [parsed];
    }
  } catch {
    // 继续尝试其他形态
  }

  // 2) 多条 JSON 对象拼接：逐个平衡括号扫描
  const joined = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '{') {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        const chunk = raw.slice(start, i + 1);
        try {
          joined.push(JSON.parse(chunk));
        } catch {
          // 单个坏块不影响其它块
        }
        start = -1;
      }
    }
  }
  if (joined.length) return joined;

  // 3) 每行一个裸 token
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^["']|["',]+$/g, ''))
    .filter((line) => line.length > 20 && line.split('.').length >= 2);
}

function update(id, patch) {  const list = all();
  const idx = list.findIndex((a) => a.id === id);
  if (idx < 0) throw new Error('账号不存在');
  const merged = normalize(Object.assign({}, list[idx], patch, { id }));
  list[idx] = merged;
  save(list);
  return merged;
}

function remove(id) {
  const list = all().filter((a) => a.id !== id);
  save(list);
  return true;
}

/** 凭证有效期余量小于 5 分钟才续期，避免无谓轮换 refresh_token。 */
const REFRESH_MARGIN_SECONDS = 300;

function needsRefresh(acc) {
  if (!acc.expiresAt) return false;
  return acc.expiresAt - Math.floor(Date.now() / 1000) < REFRESH_MARGIN_SECONDS;
}

/** 续期并在成功时回写（refresh_token 会轮换，必须存新的）。 */
async function refresh(id) {
  const acc = get(id);
  if (!acc) throw new Error('账号不存在');
  const ed = upstream.edition(acc.edition);
  const next = await upstream.refreshToken(ed, acc);
  return update(id, {
    accessToken: next.accessToken,
    refreshToken: next.refreshToken,
    expiresAt: next.expiresAt,
    lastError: '',
  });
}

async function ensureFresh(id) {
  const cfg = readConfig();
  const acc = get(id);
  if (!acc) throw new Error('账号不存在');
  if (!cfg.upstreamAutoRefresh || !needsRefresh(acc)) return acc;
  try {
    return await refresh(id);
  } catch {
    // 续期失败不阻塞：真到 401 时转发路径还会再试一次并给出明确错误
    return acc;
  }
}

/** 现在可用的账号：启用中且不在冷却期。 */
function available(editionId) {
  const now = Date.now();
  return all().filter(
    (a) => a.enabled && a.accessToken && a.cooldownUntil <= now && (!editionId || a.edition === editionId),
  );
}

/** 标记账号冷却（额度耗尽 / 被封）。 */
function cooldown(id, ms, reason) {
  const acc = get(id);
  if (!acc) return null;
  return update(id, {
    cooldownUntil: Date.now() + Math.max(0, ms),
    lastError: reason || acc.lastError,
  });
}

function clearCooldown(id) {
  const acc = get(id);
  if (!acc) return null;
  return update(id, { cooldownUntil: 0, lastError: '' });
}

/** 对外展示用：抹掉 token 正文。 */
function publicView(acc) {
  const now = Math.floor(Date.now() / 1000);
  return {
    id: acc.id,
    label: acc.label,
    uid: acc.uid,
    edition: acc.edition,
    enterpriseId: acc.enterpriseId,
    enabled: acc.enabled,
    expiresAt: acc.expiresAt,
    expiresInDays: acc.expiresAt ? Math.round((acc.expiresAt - now) / 86400) : null,
    expired: acc.expiresAt ? acc.expiresAt <= now : false,
    cooling: acc.cooldownUntil > Date.now(),
    cooldownUntil: acc.cooldownUntil,
    lastError: acc.lastError,
    lastUsedAt: acc.lastUsedAt,
    hasRefreshToken: Boolean(acc.refreshToken),
    balance: acc.balance,
    balanceAt: acc.balanceAt,
    useCount: acc.useCount || 0,
    // 「使用中」：最近 10 分钟内接过请求，且是最近使用过的那个账号
    inUse: Boolean(acc.lastUsedAt) && acc.cooldownUntil <= Date.now() && (Date.now() - acc.lastUsedAt) < 10 * 60 * 1000,
  };
}

/** 记录一次积分快照（刷新流程调用；界面据此展示，不必每次打上游）。 */
function setBalance(id, balance) {
  const acc = get(id);
  if (!acc) return null;
  return update(id, { balance, balanceAt: Date.now() });
}

function touch(id) {
  const acc = get(id);
  if (!acc) return;
  update(id, { lastUsedAt: Date.now(), useCount: (acc.useCount || 0) + 1 });
}

// 模块加载即迁移：load()/readConfig() 直接读文件，等 ensureDir 就太晚了。
migrateLegacyDir();

module.exports = {
  DATA_DIR,
  ACCOUNTS_FILE,
  CONFIG_FILE,
  DEFAULT_CONFIG,
  readConfig,
  writeConfig,
  all,
  get,
  add,
  extractJwt,
  importMany,
  parseImportText,
  update,
  remove,
  refresh,
  ensureFresh,
  needsRefresh,
  available,
  cooldown,
  clearCooldown,
  publicView,
  setBalance,
  touch,
  save,
};
