'use strict';

/**
 * 浏览器登录会话。
 *
 * 四步链：auth/state（拿登录链接）→ 用户在浏览器登录 → 轮询 auth/token →
 * login/account（取 uid）。
 *
 * 会话保留在内存里：登录是一次性短流程，重启插件后重新发起即可，
 * 没必要持久化（持久化反而会把过期的 state 留给下次轮询）。
 */

const crypto = require('crypto');
const upstream = require('./upstream');
const accounts = require('./accounts');

const SESSION_TTL_MS = 15 * 60 * 1000; // 超过 15 分钟没人管就丢掉，避免内存堆积

const sessions = new Map(); // id -> { edition, state, authUrl, createdAt, status, token, account, error }

function sweep() {
  const now = Date.now();
  for (const [id, s] of sessions) {
    if (now - s.createdAt > SESSION_TTL_MS) sessions.delete(id);
  }
}

/** 发起登录：返回要打开的链接（用户点开后完成网页登录）。 */
async function begin(editionId) {
  sweep();
  const ed = upstream.edition(editionId);
  const { authUrl, state } = await upstream.startAuth(ed);
  const id = crypto.randomUUID();
  const session = {
    id,
    edition: ed.id,
    state,
    authUrl,
    createdAt: Date.now(),
    status: 'pending', // pending | done | error
    token: null,
    account: null,
    error: '',
  };
  sessions.set(id, session);
  return {
    id,
    authUrl,
    edition: ed.id,
    expiresInSec: Math.floor(SESSION_TTL_MS / 1000),
  };
}

/**
 * 轮询一次登录状态。返回 status:
 *   pending —— 用户还没登录完，请继续等
 *   done    —— 拿到 token，account 里是 uid 等信息
 *   error   —— 失败了
 * confirm=true 时把账号落库（避免用户只是查询就把账号写进去）。
 */
async function poll(id, confirm) {
  const session = sessions.get(id);
  if (!session) {
    return { status: 'error', error: '登录会话不存在或已过期，请重新发起登录' };
  }
  if (session.status === 'done' && !confirm) {
    return publicView(session);
  }

  const ed = upstream.edition(session.edition);
  try {
    const token = await upstream.pollAuthToken(ed, session.state);
    if (!token) {
      return publicView(session);
    }

    let info = {};
    try {
      info = await upstream.fetchLoginAccount(ed, token, session.state);
    } catch {
      // 取账号详情失败不影响登录，uid 还能从 JWT 里补
    }
    const claims = upstream.jwtClaims(token.accessToken);

    session.token = token;
    session.account = {
      uid: info.uid || claims.uid || '',
      label: info.nickname || info.username || claims.username || info.uid || claims.uid || '账号',
      enterpriseId: info.enterpriseId || '',
      edition: ed.id,
    };
    session.status = 'done';

    if (confirm) {
      const acc = accounts.add({
        label: session.account.label,
        uid: session.account.uid,
        edition: ed.id,
        enterpriseId: session.account.enterpriseId,
        accessToken: token.accessToken,
        refreshToken: token.refreshToken,
      });
      session.savedId = acc.id;
    }
    return publicView(session);
  } catch (e) {
    session.status = 'error';
    session.error = String((e && e.message) || e);
    return publicView(session);
  }
}

/** 取消/清理一个会话。 */
function cancel(id) {
  sessions.delete(id);
  return { ok: true };
}

function publicView(session) {
  return {
    id: session.id,
    status: session.status,
    edition: session.edition,
    account: session.account,
    savedId: session.savedId || null,
    error: session.error || '',
    // token 只给预览，避免在页面 DOM 里长期留存明文
    tokenPreview: session.token ? preview(session.token.accessToken) : '',
  };
}

function preview(token) {
  const t = String(token || '');
  if (t.length <= 16) return t ? '••••' : '';
  return t.slice(0, 8) + '…' + t.slice(-6);
}

module.exports = { begin, poll, cancel, sessions };
