'use strict';

/**
 * 插件 runtime 入口。
 *
 * 页面与插件进程的通路是宿主提供的 `plugin.invoke`（页面桥）→ 本进程 handler，
 * 走宿主 JSON-RPC，**不经过网络**。早期版本用本地 HTTP 管理口（127.0.0.1:7864），
 * 但页面桥的 bash 与插件进程不在同一网络栈，实测连不上，故弃用。
 */

const accounts = require('../lib/accounts');
const server = require('../lib/server');
const upstream = require('../lib/upstream');
const login = require('../lib/login');

// ── 页面 handler（供 plugin.invoke 调用） ────────────────────

const uiHandlers = {
  /** 网关状态 + 配置 + 账号列表，页面首屏一次拿全。 */
  'ui.status': async () => ({
    ok: true,
    status: server.status(),
    config: accounts.readConfig(),
    accounts: accounts.all().map(withPreview),
  }),

  'ui.config.save': async (args) => {
    const patch = {};
    if (args.port !== undefined) patch.port = Number(args.port) || 7863;
    if (args.host !== undefined) patch.host = String(args.host || '0.0.0.0');
    if (args.apiKey !== undefined) patch.apiKey = String(args.apiKey || '');
    if (args.defaultModel !== undefined) patch.defaultModel = String(args.defaultModel || 'auto');
    const config = accounts.writeConfig(patch);
    return { ok: true, config };
  },

  'ui.gateway.start': async () => {
    try {
      const r = await server.start();
      return { ok: true, ...r, status: server.status() };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.gateway.stop': async () => {
    await server.stop();
    return { ok: true, status: server.status() };
  },

  'ui.accounts.add': async (args) => {
    try {
      const acc = accounts.add(args || {});
      return { ok: true, account: withPreview(acc) };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.accounts.import': async (args) => {
    try {
      const r = accounts.importMany((args && args.text) || '');
      return Object.assign({ ok: true }, r);
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.accounts.update': async (args) => {
    try {
      const acc = accounts.update(args.id, args.patch || {});
      return { ok: true, account: withPreview(acc) };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.accounts.remove': async (args) => {
    try {
      accounts.remove(args.id);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.accounts.refresh': async (args) => {
    try {
      const acc = await accounts.refresh(args.id);
      return { ok: true, account: withPreview(acc) };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.accounts.probe': async (args) => {
    const acc = accounts.get(args.id);
    if (!acc) return { ok: false, error: '账号不存在' };
    const ed = upstream.edition(acc.edition);
    let models = [];
    try {
      models = await upstream.fetchModels(ed, acc);
    } catch (e) {
      const msg = String((e && e.message) || e);
      accounts.update(acc.id, { lastError: msg });
      return { ok: false, error: '拉取模型失败：' + msg };
    }
    // 空目录也算探测失败：上游异常时不该让账号显示成「健康」。
    if (!models.length) {
      const msg = '上游返回空模型目录（token 可能已失效或无权限）';
      accounts.update(acc.id, { lastError: msg });
      return { ok: false, error: msg };
    }
    let balance = null;
    try {
      balance = await upstream.fetchBalance(ed, acc);
    } catch {
      // 积分拿不到不影响 token 有效性判定
    }
    accounts.clearCooldown(acc.id);
    accounts.update(acc.id, { lastError: '' });
    return { ok: true, models: models.length, balance };
  },

  /** 刷新所有账号的积分；并发拉取，单个失败不影响其它账号。 */
  'ui.accounts.balances': async () => {
    const list = accounts.all().filter((a) => a.enabled && a.accessToken);
    const results = await Promise.all(list.map(async (acc) => {
      try {
        const ed = upstream.edition(acc.edition);
        const fresh = await accounts.ensureFresh(acc.id);
        const balance = await upstream.fetchBalance(ed, fresh);
        if (balance) accounts.setBalance(acc.id, balance);
        return { id: acc.id, ok: Boolean(balance), balance };
      } catch (e) {
        return { id: acc.id, ok: false, error: String((e && e.message) || e) };
      }
    }));
    return { ok: true, results };
  },

  'ui.login.begin': async (args) => {
    try {
      const r = await login.begin((args && args.edition) || 'cn');
      return Object.assign({ ok: true }, r);
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.login.poll': async (args) => {
    try {
      const r = await login.poll(args.id, Boolean(args.confirm));
      return Object.assign({ ok: true }, r);
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  },

  'ui.login.cancel': async (args) => login.cancel(args.id),
};

function withPreview(acc) {
  return Object.assign(accounts.publicView(acc), {
    accessTokenPreview: preview(acc.accessToken),
    refreshTokenPreview: preview(acc.refreshToken),
  });
}

function preview(token) {
  const t = String(token || '');
  if (!t) return '';
  if (t.length <= 16) return '••••';
  return t.slice(0, 8) + '…' + t.slice(-6);
}

// ── 工具 handler（供 AI 调用） ───────────────────────────────

const toolHandlers = {
  'tools.status': async () => {
    const st = server.status();
    const cfg = accounts.readConfig();
    return {
      ok: true,
      gateway: st,
      baseUrl: `http://${cfg.host || '0.0.0.0'}:${cfg.port}/v1`,
      accounts: accounts.all().map((a) => accounts.publicView(a)),
      summary: st.running
        ? `网关运行中：${st.available}/${st.accounts} 个账号可用，端口 ${st.port}`
        : '网关未启动，可在插件配置页点「启动网关」',
    };
  },

  'tools.models': async () => {
    const models = await server.listModels();
    const mapped = models.map((m) => ({
      id: m.id || m.model || '',
      label: m.name || m.id || '',
      credits: String(m.credits || m.credit || ''),
      free: (() => {
        const c = String(m.credits || m.credit || '').replace(/^x/i, '');
        return c !== '' && Number(c) === 0;
      })(),
    })).filter((m) => m.id);
    mapped.sort((a, b) => (b.free === a.free ? a.label.localeCompare(b.label) : b.free - a.free));
    return { ok: mapped.length > 0, total: mapped.length, free: mapped.filter((m) => m.free).length, models: mapped };
  },

  'tools.start': async () => {
    const r = await server.start();
    return { ok: true, ...r, summary: `网关已启动，端口 ${r.port}` };
  },

  'tools.stop': async () => {
    const r = await server.stop();
    return { ok: true, ...r, summary: '网关已停止' };
  },

  'tools.accounts': async () => ({
    ok: true,
    accounts: accounts.all().map((a) => accounts.publicView(a)),
  }),

  'tools.add_account': async (params) => {
    const acc = accounts.add(params);
    return { ok: true, account: accounts.publicView(acc), summary: `已添加账号 ${acc.label}` };
  },

  'tools.import_accounts': async (params) => {
    const result = accounts.importMany(params.text || '');
    return Object.assign({ ok: result.imported > 0 }, result, {
      summary: `导入完成：成功 ${result.imported}，跳过 ${result.skipped}`,
    });
  },
};

const handlers = Object.assign({}, uiHandlers, toolHandlers);

// ── JSON-RPC 循环 ────────────────────────────────────────────

const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });

function reply(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

/**
 * 宿主不按 handler 名直呼，而是统一发一个信封方法，handler 名放在 params.handler：
 *   - 工具调用：method = "tool.invoke"，params = { handler, args }
 *   - 页面调用：method = "ui.invoke"，  params = { handler, args }
 * 所以要以信封里的 params.handler 作为真正的分派键。
 */
const ENVELOPE_METHODS = new Set(['ui.invoke', 'tool.invoke', 'plugin.invoke']);

function resolveHandler(msg) {
  const params = msg.params || {};
  if (ENVELOPE_METHODS.has(msg.method)) {
    const name = typeof params.handler === 'string' ? params.handler : '';
    return { handler: handlers[name], name, args: params.args || {} };
  }
  // 兼容直接按 handler 名调用的形态（便于本地调试）
  return { handler: handlers[msg.method], name: msg.method, args: params };
}

rl.on('line', async (line) => {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return;
  }
  const { handler, name, args } = resolveHandler(msg);
  if (!handler) {
    // 未知 handler 也要回一条错误，否则宿主会一直等到超时
    if (msg && msg.id != null) {
      reply({ jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: 'handler not found: ' + name } });
    }
    return;
  }
  try {
    const result = await handler(args);
    reply({ jsonrpc: '2.0', id: msg.id, result });
  } catch (e) {
    reply({ jsonrpc: '2.0', id: msg.id, error: { code: -32000, message: String((e && e.message) || e) } });
  }
});

// stdin 关闭不退出：宿主的管道可能重建，进程生命周期由 SIGTERM / 插件停用决定。
rl.on('close', () => {
  process.stderr.write('[wb-gateway] stdin closed, 保持常驻等待\n');
});

// 常驻保活：resident 插件不能因为「暂时没有待处理的 stdin 数据」就退出。
// 宿主的管道可能短暂空窗（例如刚启动还没发第一条请求），
// 没有这个 keepalive 时事件循环会变空，Node 直接以 0 退出，
// 表现就是宿主侧的「插件进程 stdout 已关闭」。
const keepAlive = setInterval(() => {}, 1 << 30);

// ── 启动 ─────────────────────────────────────────────────────

/**
 * 自动启动网关。
 *
 * 插件常驻进程可能在宿主刚拉起、容器网络尚未就绪时启动，首次 bind 偶发失败；
 * 而且用户希望「开着插件就有网关可用」，所以这里退避重试几次，
 * 失败也不退出进程（界面仍可在配置页手动启动 / 改端口）。
 */
async function autoStartGateway() {
  const cfg = accounts.readConfig();
  if (!cfg.autoStart) {
    process.stderr.write('[wb-gateway] 自动启动已关闭\n');
    return;
  }
  const attempts = [0, 400, 1200, 3000];
  for (let i = 0; i < attempts.length; i += 1) {
    if (attempts[i]) await new Promise((r) => setTimeout(r, attempts[i]));
    try {
      const r = await server.start();
      process.stderr.write(`[wb-gateway] 网关已启动 :${r.port}（第 ${i + 1} 次尝试）\n`);
      return;
    } catch (e) {
      const msg = String((e && e.message) || e);
      process.stderr.write(`[wb-gateway] 自启第 ${i + 1} 次失败：${msg}\n`);
      // 端口被占用时重试没意义，直接停手
      if (/已被占用|EADDRINUSE/.test(msg)) return;
    }
  }
  process.stderr.write('[wb-gateway] 自启放弃，请在配置页手动启动\n');
}

(exports.__autoStart = autoStartGateway)();

process.on('SIGTERM', async () => {
  clearInterval(keepAlive);
  await server.stop();
  process.exit(0);
});

process.on('uncaughtException', (e) => {
  process.stderr.write('[wb-gateway] uncaughtException: ' + ((e && e.stack) || e) + '\n');
});

process.on('unhandledRejection', (e) => {
  process.stderr.write('[wb-gateway] unhandledRejection: ' + ((e && e.stack) || e) + '\n');
});
