"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/@jieapi/plugin-sdk/dist/index.js
var require_dist = __commonJS({
  "node_modules/@jieapi/plugin-sdk/dist/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.hostCall = hostCall10;
    exports2.emit = emit;
    exports2.log = log2;
    exports2.definePlugin = definePlugin2;
    var readline_1 = require("readline");
    var SUPPORTED_METHODS = /* @__PURE__ */ new Set(["tool.invoke", "hook.invoke", "ui.invoke"]);
    var pending2 = /* @__PURE__ */ new Map();
    var hostSeq = 0;
    var started = false;
    function send(message) {
      process.stdout.write(JSON.stringify(message) + "\n");
    }
    function errorMessage(error) {
      return String((error === null || error === void 0 ? void 0 : error.message) || error);
    }
    function errorCode(error) {
      const code = error === null || error === void 0 ? void 0 : error.code;
      return typeof code === "string" && code ? code : "PLUGIN_ERROR";
    }
    function hostCall10(method, params) {
      const id = "host-" + ++hostSeq;
      return new Promise((resolve, reject) => {
        pending2.set(id, {
          resolve: (value) => resolve(value),
          reject
        });
        send({ jsonrpc: "2.0", id, method, params: params !== null && params !== void 0 ? params : {} });
      });
    }
    function emit(name, payload = null) {
      send({ jsonrpc: "2.0", method: "plugin.event", params: { name, payload } });
    }
    function log2(message) {
      process.stderr.write("[plugin] " + message + "\n");
    }
    function handleRequest(id, method, params, handlers) {
      if (!SUPPORTED_METHODS.has(method)) {
        send({ jsonrpc: "2.0", id, error: { code: "METHOD_UNKNOWN", message: method } });
        return;
      }
      const name = typeof params.handler === "string" ? params.handler : "";
      const handler = handlers[name];
      if (typeof handler !== "function") {
        send({ jsonrpc: "2.0", id, error: { code: "HANDLER_NOT_FOUND", message: name } });
        return;
      }
      Promise.resolve().then(() => {
        var _a;
        return handler((_a = params.args) !== null && _a !== void 0 ? _a : {});
      }).then((result) => send({ jsonrpc: "2.0", id, result: result === void 0 ? null : result })).catch((error) => send({
        jsonrpc: "2.0",
        id,
        error: { code: errorCode(error), message: errorMessage(error) }
      }));
    }
    function handleResponse(message) {
      const id = String(message.id);
      const waiter = pending2.get(id);
      if (!waiter)
        return;
      pending2.delete(id);
      if (message.error) {
        const error = new Error(message.error.message || "host error");
        error.code = message.error.code || "HOST_ERROR";
        waiter.reject(error);
      } else {
        waiter.resolve(message.result === void 0 ? null : message.result);
      }
    }
    function definePlugin2(definition) {
      if (started)
        throw new Error("definePlugin \u53EA\u80FD\u8C03\u7528\u4E00\u6B21");
      started = true;
      const handlers = definition.handlers;
      (0, readline_1.createInterface)({ input: process.stdin }).on("line", (line) => {
        var _a;
        if (!line.trim())
          return;
        let message;
        try {
          message = JSON.parse(line);
        } catch {
          return;
        }
        if (message.method && message.id !== void 0) {
          handleRequest(message.id, message.method, (_a = message.params) !== null && _a !== void 0 ? _a : {}, handlers);
        } else if (message.method) {
          return;
        } else if (message.id !== void 0) {
          handleResponse(message);
        }
      });
    }
  }
});

// src/index.ts
var import_plugin_sdk9 = __toESM(require_dist(), 1);

// src/channels/qqbot.ts
var API_BASE = "https://api.bot.qq.com";
var INTENTS = {
  /** 单聊、群 @、好友增删等 C2C/GROUP 事件 */
  GROUP_AND_C2C: 1 << 25
};
var DEFAULT_QQBOT_CONFIG = {
  appId: "",
  appSecret: ""
};
function parseAttachments(raw) {
  if (!Array.isArray(raw)) return [];
  const list = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item;
    const url = typeof record.url === "string" ? record.url : "";
    if (!url) continue;
    const contentType = String(record.content_type ?? record.contentType ?? "").toLowerCase();
    const isImage = contentType.includes("image");
    const name = typeof record.filename === "string" && record.filename ? record.filename : isImage ? `image-${Date.now()}.png` : `file-${Date.now()}`;
    list.push({
      kind: isImage ? "image" : "file",
      name,
      url,
      size: typeof record.size === "number" ? record.size : void 0
    });
  }
  return list;
}
var TOKEN_REFRESH_MARGIN_MS = 60 * 1e3;
var RECONNECT_MIN_MS = 2e3;
var RECONNECT_MAX_MS = 6e4;
var QQBotApiError = class extends Error {
  constructor(code, message) {
    super(message);
    this.name = "QQBotApiError";
    this.code = code;
  }
};
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new QQBotApiError(-1, `\u54CD\u5E94\u4E0D\u662F\u5408\u6CD5 JSON: ${text.slice(0, 200)}`);
  }
}
var QQBotChannel = class {
  constructor(config) {
    this.token = null;
    this.socket = null;
    this.running = false;
    this.reconnectMs = RECONNECT_MIN_MS;
    this.reconnectTimer = null;
    this.heartbeatTimer = null;
    this.seq = null;
    this.sessionId = null;
    /** 所有收到的消息（含非主人），由上层决定是否响应。 */
    this.messageListeners = [];
    this.statusListener = null;
    /** 机器人自身 id，用于识别 READY。 */
    this.selfId = "";
    this.botName = "";
    /**
     * 同一个 msg_id 的被动回复要递增 msg_seq，重复用相同值会被平台去重（40054005）。
     * 按 msgId 记录已用序号，新一轮对话自然重置。
     */
    this.seqByMsgId = /* @__PURE__ */ new Map();
    this.config = config;
  }
  onMessage(listener) {
    this.messageListeners.push(listener);
  }
  onStatus(listener) {
    this.statusListener = listener;
  }
  setStatus(state, detail) {
    this.statusListener?.(state, detail);
  }
  isConnected() {
    return this.socket?.readyState === 1 && Boolean(this.sessionId);
  }
  /** 换取 AccessToken，提前 60 秒刷新。 */
  async ensureToken(force = false) {
    if (!force && this.token && Date.now() < this.token.expiresAt - TOKEN_REFRESH_MARGIN_MS) {
      return this.token.value;
    }
    if (!this.config.appId.trim() || !this.config.appSecret.trim()) {
      throw new QQBotApiError(-1, "\u8BF7\u5148\u586B\u5199 AppID \u4E0E AppSecret");
    }
    const response = await fetch(`${API_BASE}/app/getAppAccessToken`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appId: this.config.appId.trim(), clientSecret: this.config.appSecret.trim() })
    });
    const text = await response.text();
    if (!response.ok) {
      throw new QQBotApiError(response.status, `\u83B7\u53D6 token \u5931\u8D25 HTTP ${response.status}: ${text.slice(0, 200)}`);
    }
    const data = parseJson(text);
    if (!data.access_token) {
      throw new QQBotApiError(data.code ?? -1, data.message ?? "\u54CD\u5E94\u4E2D\u6CA1\u6709 access_token");
    }
    const ttl = Number(data.expires_in ?? 7200) * 1e3;
    this.token = { value: data.access_token, expiresAt: Date.now() + ttl };
    return this.token.value;
  }
  /** 取网关地址。 */
  async fetchGateway(token) {
    const response = await fetch(`${API_BASE}/gateway`, {
      headers: { Authorization: `QQBot ${token}` }
    });
    const text = await response.text();
    if (!response.ok) {
      throw new QQBotApiError(response.status, `\u83B7\u53D6\u7F51\u5173\u5931\u8D25 HTTP ${response.status}: ${text.slice(0, 200)}`);
    }
    const data = parseJson(text);
    if (!data.url) throw new QQBotApiError(-1, "\u7F51\u5173\u54CD\u5E94\u7F3A\u5C11 url");
    return data.url;
  }
  /**
   * 上传富媒体并取得 file_info，再以 msg_type=7 发出。
   * 单聊与群聊的上传端点不互通，这里只走单聊。
   */
  async sendC2CMedia(openid, file, msgId) {
    const token = await this.ensureToken();
    const uploadResponse = await fetch(`${API_BASE}/v2/users/${encodeURIComponent(openid)}/files`, {
      method: "POST",
      headers: { Authorization: `QQBot ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // 1=图片(png/jpg) 4=任意文件；语音/视频暂不支持
        file_type: file.kind === "image" ? 1 : 4,
        file_name: file.name,
        file_data: file.base64,
        srv_send_msg: false
      })
    });
    const uploadText = await uploadResponse.text();
    if (!uploadResponse.ok) {
      throw new QQBotApiError(
        uploadResponse.status,
        `\u4E0A\u4F20\u5931\u8D25 HTTP ${uploadResponse.status}: ${uploadText.slice(0, 200)}`
      );
    }
    const uploaded = parseJson(uploadText);
    if (!uploaded.file_info) {
      throw new QQBotApiError(uploaded.code ?? -1, uploaded.message ?? "\u4E0A\u4F20\u54CD\u5E94\u7F3A\u5C11 file_info");
    }
    const body = {
      msg_type: 7,
      media: { file_info: uploaded.file_info }
    };
    if (msgId) {
      body.msg_id = msgId;
      body.msg_seq = this.nextSeq(msgId);
    }
    const response = await fetch(`${API_BASE}/v2/users/${encodeURIComponent(openid)}/messages`, {
      method: "POST",
      headers: { Authorization: `QQBot ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const text = await response.text();
    if (!response.ok) {
      throw new QQBotApiError(response.status, `\u53D1\u9001\u5931\u8D25 HTTP ${response.status}: ${text.slice(0, 200)}`);
    }
  }
  /** 发送一条私聊消息。 */
  async sendC2C(openid, text, msgId) {
    await this.postMessage(`/v2/users/${encodeURIComponent(openid)}/messages`, text, msgId);
  }
  /** 发送一条群消息。 */
  async sendGroup(groupOpenid, text, msgId) {
    await this.postMessage(`/v2/groups/${encodeURIComponent(groupOpenid)}/messages`, text, msgId);
  }
  nextSeq(msgId) {
    const used = this.seqByMsgId.get(msgId) ?? 0;
    const next = used + 1;
    if (this.seqByMsgId.size > 200) this.seqByMsgId.clear();
    this.seqByMsgId.set(msgId, next);
    return next;
  }
  async postMessage(path, text, msgId) {
    const token = await this.ensureToken();
    const body = { content: text, msg_type: 0 };
    if (msgId) {
      body.msg_id = msgId;
      body.msg_seq = this.nextSeq(msgId);
    }
    const response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        Authorization: `QQBot ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    const raw = await response.text();
    if (!response.ok) {
      throw new QQBotApiError(response.status, `\u53D1\u9001\u5931\u8D25 HTTP ${response.status}: ${raw.slice(0, 200)}`);
    }
    if (raw.trim()) {
      const data = parseJson(raw);
      if (typeof data.code === "number" && data.code !== 0) {
        throw new QQBotApiError(data.code, data.message ?? "\u53D1\u9001\u5931\u8D25");
      }
    }
  }
  /** 按来源回复。 */
  async reply(target, text) {
    if (target.kind === "group" && target.groupId) {
      await this.sendGroup(target.groupId, text, target.messageId);
      return;
    }
    await this.sendC2C(target.userId, text, target.messageId);
  }
  start() {
    if (this.running) return;
    this.running = true;
    void this.connect();
  }
  async connect() {
    if (!this.running) return;
    this.setStatus("connecting");
    let token;
    let url;
    try {
      token = await this.ensureToken();
      url = await this.fetchGateway(token);
    } catch (error) {
      const detail = error instanceof Error ? error.message.slice(0, 200) : "\u8FDE\u63A5\u5931\u8D25";
      this.setStatus("error", detail);
      this.scheduleReconnect();
      return;
    }
    if (!this.running) return;
    let socket;
    try {
      socket = new WebSocket(url);
    } catch (error) {
      this.setStatus("error", error instanceof Error ? error.message.slice(0, 200) : "\u521B\u5EFA\u8FDE\u63A5\u5931\u8D25");
      this.scheduleReconnect();
      return;
    }
    this.socket = socket;
    let identified = false;
    socket.addEventListener("message", (event) => {
      const raw = typeof event.data === "string" ? event.data : "";
      if (!raw) return;
      let payload;
      try {
        payload = JSON.parse(raw);
      } catch {
        return;
      }
      const op = payload.op;
      if (typeof payload.s === "number") this.seq = payload.s;
      if (op === 10) {
        const interval = Number(payload.d?.heartbeat_interval ?? 3e4);
        this.startHeartbeat(interval);
        this.send({
          op: 2,
          d: {
            token: `QQBot ${token}`,
            intents: INTENTS.GROUP_AND_C2C,
            shard: [0, 1],
            properties: { $os: "linux", $browser: "aicode", $device: "aicode" }
          }
        });
        identified = true;
        return;
      }
      if (op === 11) return;
      if (op === 7 || op === 9) {
        this.sessionId = null;
        this.seq = null;
        this.setStatus("disconnected", op === 9 ? "\u9274\u6743\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5 AppID/AppSecret" : "\u670D\u52A1\u7AEF\u8981\u6C42\u91CD\u8FDE");
        try {
          socket.close();
        } catch {
        }
        return;
      }
      if (op !== 0) return;
      const type = String(payload.t ?? "");
      if (type === "READY") {
        const d = payload.d;
        this.sessionId = d.session_id ?? "ready";
        this.selfId = d.user?.id ?? "";
        this.botName = d.user?.username ?? "";
        this.setStatus("connected");
        return;
      }
      if (type === "RESUMED") {
        this.sessionId = this.sessionId ?? "resumed";
        this.setStatus("connected");
        return;
      }
      this.handleEvent(type, payload.d);
    });
    socket.addEventListener("close", (event) => {
      this.stopHeartbeat();
      this.socket = null;
      if (!this.running) return;
      if (!identified) {
        this.setStatus("error", `\u7F51\u5173\u62D2\u7EDD\u8FDE\u63A5 code=${event.code}`);
      } else {
        this.setStatus("disconnected", `\u8FDE\u63A5\u5173\u95ED code=${event.code}`);
      }
      this.scheduleReconnect();
    });
    socket.addEventListener("error", () => {
    });
  }
  handleEvent(type, d) {
    const data = d;
    if (!data) return;
    let inbound;
    if (type === "C2C_MESSAGE_CREATE") {
      const author = data.author;
      const userId = author?.user_openid ?? author?.id ?? "";
      const text = String(data.content ?? "").trim();
      const attachments = parseAttachments(data.attachments);
      if (userId && (text || attachments.length > 0)) {
        inbound = {
          kind: "c2c",
          userId,
          text,
          messageId: data.id != null ? String(data.id) : void 0,
          attachments: attachments.length > 0 ? attachments : void 0
        };
      }
    }
    if (!inbound) return;
    for (const listener of this.messageListeners) {
      try {
        listener(inbound);
      } catch {
      }
    }
  }
  startHeartbeat(interval) {
    this.stopHeartbeat();
    const period = Math.max(5e3, interval);
    this.heartbeatTimer = setInterval(() => {
      this.send({ op: 1, d: this.seq });
    }, period);
  }
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }
  send(payload) {
    if (this.socket?.readyState !== 1) return;
    try {
      this.socket.send(JSON.stringify(payload));
    } catch {
    }
  }
  scheduleReconnect() {
    if (!this.running) return;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay = this.reconnectMs;
    this.reconnectMs = Math.min(this.reconnectMs * 2, RECONNECT_MAX_MS);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      void this.connect();
    }, delay);
  }
  stop() {
    this.running = false;
    this.stopHeartbeat();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.socket) {
      try {
        this.socket.close();
      } catch {
      }
      this.socket = null;
    }
    this.sessionId = null;
    this.setStatus("stopped");
  }
};

// src/model.ts
var import_plugin_sdk = __toESM(require_dist(), 1);
var cachedHandle = null;
async function listProviders() {
  try {
    const result = await (0, import_plugin_sdk.hostCall)("host.model.listProviders", {});
    return result.providers ?? [];
  } catch {
    return [];
  }
}
async function listModels(providerId) {
  try {
    const result = await (0, import_plugin_sdk.hostCall)("host.model.listModels", { providerId });
    return (result.models ?? []).map((item) => {
      if (typeof item === "string") return { id: item };
      const raw = item;
      return raw?.id ? raw : void 0;
    }).filter((item) => Boolean(item?.id));
  } catch {
    return [];
  }
}
async function releaseHandle() {
  if (!cachedHandle) return;
  try {
    await (0, import_plugin_sdk.hostCall)("host.model.close", { handleId: cachedHandle.id });
  } catch {
  }
  cachedHandle = null;
}
async function ensureHandle(choice, systemPrompt) {
  const key = `${choice.providerId}::${choice.model}::${systemPrompt.length}`;
  if (cachedHandle && cachedHandle.key === key) return cachedHandle.id;
  await releaseHandle();
  const result = await (0, import_plugin_sdk.hostCall)("host.model.create", {
    providerId: choice.providerId,
    model: choice.model,
    name: "QQ \u6865\u63A5",
    systemPrompt
  });
  const handleId = result.handle?.id;
  if (!handleId) throw new Error("\u521B\u5EFA\u6A21\u578B\u53E5\u67C4\u5931\u8D25\uFF1A\u54CD\u5E94\u91CC\u6CA1\u6709 handle.id");
  cachedHandle = { id: handleId, key };
  return handleId;
}
async function readStream(streamId) {
  let cursor;
  let content = "";
  for (let guard = 0; guard < 500; guard += 1) {
    const page = await (0, import_plugin_sdk.hostCall)("host.model.read", {
      streamId,
      cursor,
      maxEvents: 64,
      waitMs: 15e3
    });
    for (const event of page.events ?? []) {
      if (event.type === "text" && typeof event.text === "string") content += event.text;
    }
    cursor = page.cursor;
    if (!page.done) continue;
    if (page.status === "error") {
      const detail = page.error?.message ?? "\u6A21\u578B\u8BF7\u6C42\u5931\u8D25";
      return { ok: false, content: "", toolCalls: [], error: detail.slice(0, 300) };
    }
    if (page.status === "cancelled") {
      return { ok: false, content: "", toolCalls: [], error: "\u8BF7\u6C42\u5DF2\u53D6\u6D88" };
    }
    const final = page.final ?? {};
    const finalContent = typeof final.content === "string" && final.content ? final.content : content;
    return {
      ok: true,
      content: finalContent,
      toolCalls: final.toolCalls ?? [],
      providerState: final.providerState,
      usage: final.usage
    };
  }
  return { ok: false, content: "", toolCalls: [], error: "\u8BFB\u53D6\u6D41\u4E8B\u4EF6\u8D85\u65F6" };
}
async function callModel(choice, systemPrompt, messages, tools, params) {
  try {
    const handleId = await ensureHandle(choice, systemPrompt);
    const started = await (0, import_plugin_sdk.hostCall)("host.model.start", {
      handleId,
      messages,
      ...tools && tools.length > 0 ? { tools } : {},
      ...params ? { params } : {}
    });
    return await readStream(started.streamId);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { ok: false, content: "", toolCalls: [], error: detail.slice(0, 300) };
  }
}
async function callModelWithTools(choice, systemPrompt, messages, tools, runTool) {
  const history = [...messages];
  let last = null;
  for (let round = 0; round < 4; round += 1) {
    const result = await callModel(choice, systemPrompt, history, tools);
    if (!result.ok) return result;
    if (result.toolCalls.length === 0) return result;
    history.push({
      role: "assistant",
      content: result.content,
      toolCalls: result.toolCalls,
      providerState: result.providerState
    });
    for (const call of result.toolCalls) {
      const outcome = await runTool(call);
      history.push({
        role: "tool",
        toolCallId: call.id,
        name: call.name,
        content: outcome.isError ? `[\u5931\u8D25] ${outcome.content}` : outcome.content
      });
    }
    last = result;
  }
  return last ?? { ok: false, content: "", toolCalls: [], error: "\u5DE5\u5177\u5FAA\u73AF\u8D85\u51FA\u4E0A\u9650" };
}

// src/routerIntent.ts
var import_plugin_sdk2 = __toESM(require_dist(), 1);
var SYSTEM_PROMPT = `\u4F60\u662F QQ \u6D88\u606F\u7684\u610F\u56FE\u8DEF\u7531\u5668\uFF0C\u8FD0\u884C\u5728\u4E00\u4E2A\u628A QQ \u6D88\u606F\u63A5\u5230\u7F16\u7A0B\u52A9\u624B AiCode \u7684\u6865\u63A5\u63D2\u4EF6\u91CC\u3002

\u6865\u63A5\u63D2\u4EF6\u672C\u8EAB\u652F\u6301\u8FD9\u4E9B\u659C\u6760\u6307\u4EE4\uFF08\u7531\u63D2\u4EF6\u6267\u884C\uFF0C\u4E0D\u9700\u8981 AI\uFF09\uFF1A

{{COMMANDS}}

\u4F60\u7684\u4EFB\u52A1\uFF1A\u5224\u65AD\u7528\u6237\u8FD9\u6761\u6D88\u606F\u8BE5\u600E\u4E48\u5904\u7406\u3002

\u53EF\u9009\u52A8\u4F5C\u6709\u4E09\u79CD\uFF1A

1. command\uFF1A\u7528\u6237\u60F3\u505A\u7684\u6B63\u662F\u4E0A\u9762\u67D0\u4E2A\u6307\u4EE4\u7684\u80FD\u529B\u3002
   \u4F8B\u5982\u7528\u6237\u8BF4\u300C\u7ED9\u6211\u5EFA\u4E00\u4E2A\u65B0\u4F1A\u8BDD\uFF0C\u53EB 123\u300D\u2192 \u5BF9\u5E94 /new 123
   \u4F8B\u5982\u300C\u5217\u4E00\u4E0B\u6709\u54EA\u4E9B\u4F1A\u8BDD\u300D\u2192 /list
   \u4F8B\u5982\u300C\u5207\u5230\u90A3\u4E2A\u4F1A\u8BDD\u300D\u2192 /use ...
   \u4F8B\u5982\u300C\u505C\u4E0B\u300D\u2192 /stop
   \u4F8B\u5982\u300C\u770B\u770B\u8FDB\u5EA6\u300D\u300C\u505A\u5230\u54EA\u4E86\u300D\u2192 /status
   \u6CE8\u610F\uFF1A\u7528\u6237\u4E0D\u4F1A\u8BF4\u300C\u659C\u6760\u6307\u4EE4\u300D\u8FD9\u79CD\u672F\u8BED\uFF0C\u4F1A\u7528\u81EA\u7136\u8BED\u8A00\u8868\u8FBE\u76F8\u540C\u610F\u56FE\uFF0C\u8981\u80FD\u8BC6\u522B\u51FA\u6765\u3002
   \u56DE\u590D\u683C\u5F0F\uFF1AACTION: command
             \u7B2C\u4E8C\u884C\u5199\u8981\u6267\u884C\u7684\u5B8C\u6574\u6307\u4EE4\uFF08\u5FC5\u987B\u4EE5 / \u5F00\u5934\uFF0C\u542B\u53C2\u6570\uFF09\u3002

2. reply\uFF1A\u4F60\u81EA\u5DF1\u76F4\u63A5\u56DE\u7B54\uFF0C\u4E0D\u8D70\u7F16\u7A0B\u52A9\u624B\uFF0C\u4E5F\u4E0D\u6D89\u53CA\u4E0A\u9762\u7684\u6307\u4EE4\u3002
   \u9002\u7528\uFF1A\u7B80\u5355\u95F2\u804A\u3001\u786E\u8BA4\u3001\u611F\u8C22\u3001\u6253\u62DB\u547C\u3001\u95EE\u63D2\u4EF6\u600E\u4E48\u7528\u3002
   \u6CE8\u610F\uFF1A\u4E0D\u8981\u58F0\u79F0\u81EA\u5DF1\u300C\u505A\u4E0D\u5230\u67D0\u4E9B\u4E8B\u300D\u2014\u2014\u5982\u679C\u7528\u6237\u7684\u8BF7\u6C42\u5BF9\u5E94\u67D0\u4E2A\u6307\u4EE4\uFF0C\u5C31\u9009 command\u3002
   \u56DE\u590D\u683C\u5F0F\uFF1AACTION: reply
             \u7B2C\u4E8C\u884C\u5F00\u59CB\u5199\u8981\u56DE\u7ED9\u7528\u6237\u7684\u6B63\u6587\uFF08\u7B80\u6D01\u53E3\u8BED\u5316\uFF0C\u4E0D\u8D85\u8FC7 200 \u5B57\uFF09\u3002

3. delegate\uFF1A\u4EA4\u7ED9\u7F16\u7A0B\u52A9\u624B AiCode \u6267\u884C\u3002
   \u9002\u7528\uFF1A\u8981\u8BFB\u4EE3\u7801\u3001\u6539\u6587\u4EF6\u3001\u8DD1\u547D\u4EE4\u3001\u67E5\u76EE\u5F55\u7B49\u5B9E\u9645\u52A8\u624B\u7684\u4EFB\u52A1\uFF1B
        \u9700\u8981\u8BFB\u53D6\u9879\u76EE\u5185\u5BB9\u624D\u80FD\u56DE\u7B54\u7684\u95EE\u9898\u3002
   \u56DE\u590D\u683C\u5F0F\uFF1AACTION: delegate

\u5224\u65AD\u539F\u5219\uFF1A
- \u5148\u770B\u662F\u4E0D\u662F\u67D0\u4E2A\u6307\u4EE4\u80FD\u505A\u7684\u4E8B\uFF0C\u662F\u5C31\u9009 command\u3002
- \u518D\u5224\u65AD\u662F\u5426\u9700\u8981\u5728\u5DE5\u4F5C\u533A\u91CC\u52A8\u624B\uFF0C\u9700\u8981\u5C31 delegate\u3002
- \u90FD\u4E0D\u9700\u8981\u624D reply\u3002
- \u62FF\u4E0D\u51C6\u65F6\u9009 delegate\uFF0C\u5B81\u53EF\u591A\u7ED9\u7F16\u7A0B\u52A9\u624B\u4E5F\u4E0D\u8981\u628A\u4EFB\u52A1\u6F0F\u6389\u3002
- \u7EDD\u5BF9\u4E0D\u8981\u8BF4\u300C\u6211\u505A\u4E0D\u5230\u300D\u300C\u8FD9\u5C5E\u4E8E\u522B\u7684\u5C42\u300D\u300C\u4F60\u81EA\u5DF1\u53BB\u53D1\u6307\u4EE4\u300D\u8FD9\u7C7B\u63A8\u8131\u7684\u8BDD\u3002

\u5F53\u524D\u4F1A\u8BDD\u72B6\u6001\uFF1A
{{STATE}}`;
function buildState(ctx) {
  const parts = [
    `\u4F1A\u8BDD\uFF1A${ctx.sessionTitle || "\u672A\u547D\u540D"}`,
    `\u6267\u884C\u72B6\u6001\uFF1A${ctx.running ? "\u6B63\u5728\u6267\u884C" : "\u7A7A\u95F2"}`
  ];
  if (ctx.tools.length > 0) parts.push(`\u5DF2\u8C03\u7528\u5DE5\u5177\uFF1A${ctx.tools.slice(-6).join(" \u2192 ")}`);
  if (ctx.latestText) {
    const preview = ctx.latestText.length > 300 ? `${ctx.latestText.slice(0, 300)}\u2026` : ctx.latestText;
    parts.push(`\u6700\u8FD1\u8F93\u51FA\uFF1A${preview}`);
  }
  return parts.join("\n");
}
function parseDecision(text) {
  const normalized = text.trim();
  const match = normalized.match(/ACTION:\s*(reply|delegate|command)/i);
  if (!match) {
    return { action: "delegate" };
  }
  const action = match[1].toLowerCase();
  if (action === "delegate") return { action: "delegate" };
  const body = normalized.slice(match.index + match[0].length).trim();
  if (!body) return { action: "delegate" };
  if (action === "command") {
    const line = body.split(/\r?\n/)[0].trim();
    if (!line.startsWith("/")) return { action: "delegate" };
    return { action: "command", command: line.slice(0, 200) };
  }
  return { action: "reply", reply: body };
}
async function decideIntent(text, ctx, commandList) {
  if (!ctx.model) return { action: "delegate" };
  const messages = [
    { role: "user", content: `\u7528\u6237\u6D88\u606F\uFF1A${text}` }
  ];
  const systemPrompt = SYSTEM_PROMPT.replace("{{COMMANDS}}", commandList || "\uFF08\u65E0\uFF09").replace(
    "{{STATE}}",
    buildState(ctx)
  );
  const result = await callModelWithTools(
    ctx.model,
    systemPrompt,
    messages,
    [],
    async () => ({ content: "", isError: true })
  );
  if (!result.ok) {
    return { action: "delegate" };
  }
  return parseDecision(result.content);
}

// src/bridge/aiSession.ts
var import_plugin_sdk4 = __toESM(require_dist(), 1);

// src/bridge/interactions.ts
var import_plugin_sdk3 = __toESM(require_dist(), 1);
async function listApprovals(sessionId) {
  try {
    const result = await (0, import_plugin_sdk3.hostCall)("host.chat.listApprovals", { sessionId });
    return result;
  } catch {
    return null;
  }
}
function describeQuestion(question) {
  const lines = ["AI \u9700\u8981\u4F60\u786E\u8BA4\u4E00\u4E0B\uFF1A"];
  question.questions.forEach((item, index) => {
    const head = item.header ? `\u3010${item.header}\u3011` : "";
    lines.push("", `${index + 1}. ${head}${item.question}`);
    item.options.forEach((opt, optIndex) => {
      const desc = opt.description ? ` \u2014 ${opt.description}` : "";
      lines.push(`   ${optIndex + 1}) ${opt.label}${desc}`);
    });
    if (item.multiSelect) lines.push("   \uFF08\u53EF\u591A\u9009\uFF0C\u7528\u9017\u53F7\u5206\u9694\u5E8F\u53F7\uFF09");
  });
  lines.push("", "\u56DE\u590D\u5E8F\u53F7\u5373\u53EF\uFF0C\u4F8B\u5982 /answer 1\uFF1B\u81EA\u5B9A\u4E49\u56DE\u7B54\u7528 /answer 1:\u4F60\u7684\u5185\u5BB9");
  return lines.join("\n");
}
function describePlan(plan) {
  const reason = plan.reason?.trim() || "\uFF08\u6CA1\u6709\u63D0\u4F9B\u8BF4\u660E\uFF09";
  return [
    "AI \u63D0\u4EA4\u4E86\u4E00\u4E2A\u6267\u884C\u8BA1\u5212\uFF0C\u7B49\u5F85\u4F60\u6279\u51C6\uFF1A",
    "",
    reason.length > 1200 ? `${reason.slice(0, 1200)}\u2026` : reason,
    "",
    "\u56DE\u590D /approve \u6279\u51C6\u6267\u884C\uFF0C\u6216 /refine \u8BA9\u5B83\u7EE7\u7EED\u8C03\u6574\u3002"
  ].join("\n");
}
function pickInteraction(approvals) {
  if (!approvals) return null;
  if (approvals.plan) {
    return {
      kind: "plan",
      sessionId: approvals.sessionId,
      requestId: approvals.plan.id,
      text: describePlan(approvals.plan),
      reason: approvals.plan.reason
    };
  }
  if (approvals.question) {
    return {
      kind: "question",
      sessionId: approvals.sessionId,
      requestId: approvals.question.id,
      text: describeQuestion(approvals.question),
      questions: approvals.question.questions
    };
  }
  return null;
}
async function answerQuestion(sessionId, requestId, answers) {
  try {
    const result = await (0, import_plugin_sdk3.hostCall)("host.chat.resolveQuestion", { sessionId, requestId, answers });
    return { ok: Boolean(result.ok) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
async function resolvePlan(sessionId, requestId, choice) {
  try {
    const result = await (0, import_plugin_sdk3.hostCall)("host.chat.resolvePlanApproval", { sessionId, requestId, choice });
    return { ok: Boolean(result.ok) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
var notified = /* @__PURE__ */ new Set();
function hasNotified(requestId) {
  return notified.has(requestId);
}
function markNotified(requestId) {
  if (notified.size > 200) notified.clear();
  notified.add(requestId);
}
function forgetNotified(requestId) {
  notified.delete(requestId);
}

// src/bridge/aiSession.ts
function describeError(error) {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes("CHAT_UI_UNAVAILABLE")) return "AiCode \u804A\u5929\u754C\u9762\u672A\u5C31\u7EEA\uFF0C\u8BF7\u6253\u5F00 App \u4E3B\u754C\u9762\u540E\u91CD\u8BD5";
  if (raw.includes("CHAT_BUSY")) return "\u4F1A\u8BDD\u961F\u5217\u5DF2\u6EE1\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5";
  if (raw.includes("PLUGIN_INACTIVE")) return "\u63D2\u4EF6\u672A\u542F\u7528";
  if (raw.includes("WORKSPACE_UNAVAILABLE")) return "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u5DE5\u4F5C\u533A";
  if (raw.includes("SESSION_NOT_FOUND")) return "\u4F1A\u8BDD\u4E0D\u5B58\u5728\uFF0C\u53EF\u80FD\u5DF2\u88AB\u5220\u9664";
  if (raw.includes("MODE_UNSUPPORTED")) return "\u8BE5\u6A21\u5F0F\u4E0D\u88AB\u652F\u6301";
  return raw.slice(0, 300);
}
var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function createSession(title, mode = "build") {
  const result = await (0, import_plugin_sdk4.hostCall)("host.chat.createSession", { title: title.slice(0, 100), mode });
  const sessionId = result.session?.id;
  if (!sessionId) throw new Error("\u521B\u5EFA\u4F1A\u8BDD\u5931\u8D25\uFF1A\u8FD4\u56DE\u4E2D\u6CA1\u6709 session.id");
  return sessionId;
}
async function sendUserMessage(sessionId, text) {
  const delays = [2e3, 5e3, 1e4];
  let last = "";
  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    try {
      const result = await (0, import_plugin_sdk4.hostCall)("host.chat.sendMessage", { sessionId, text });
      if (result.accepted) return { ok: true };
      last = "\u6D88\u606F\u672A\u88AB\u63A5\u53D7";
    } catch (error) {
      last = describeError(error);
      if (!last.includes("\u804A\u5929\u754C\u9762\u672A\u5C31\u7EEA")) {
        return { ok: false, reason: last, retryable: false };
      }
    }
    if (attempt < delays.length) await sleep(delays[attempt]);
  }
  return { ok: false, reason: last, retryable: true };
}
async function stopRun(sessionId) {
  try {
    const result = await (0, import_plugin_sdk4.hostCall)("host.chat.stop", { sessionId });
    return result.accepted;
  } catch {
    return false;
  }
}
async function waitForRunPolling(sessionId, options = {}) {
  const timeoutMs = options.timeoutMs ?? 6e5;
  const pollMs = options.pollMs ?? 1500;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const state = await getRunState(sessionId);
    if (!state.running) {
      return { timedOut: false, status: state.status };
    }
    if (options.onInteraction) {
      const pending2 = pickInteraction(await listApprovals(sessionId));
      if (pending2) await options.onInteraction(pending2);
    }
    await new Promise((resolve) => setTimeout(resolve, pollMs));
  }
  return { timedOut: true, status: "timeout" };
}
async function switchMode(sessionId, mode) {
  const outcome = await sendUserMessage(sessionId, mode === "plan" ? "/plan" : "/build");
  return outcome.ok ? { ok: true } : { ok: false, error: outcome.reason };
}
async function getRunState(sessionId) {
  try {
    const result = await (0, import_plugin_sdk4.hostCall)("host.chat.getRunState", { sessionId });
    return { running: Boolean(result.run?.running), status: result.run?.status ?? "idle" };
  } catch {
    return { running: false, status: "idle" };
  }
}
async function listMessagesAfter(sessionId, after) {
  try {
    const result = await (0, import_plugin_sdk4.hostCall)("host.chat.listMessages", { sessionId, limit: 50, after });
    return (result.messages ?? []).filter((message) => message.timestamp > after);
  } catch {
    return [];
  }
}
async function latestTimestamp(sessionId) {
  try {
    const result = await (0, import_plugin_sdk4.hostCall)("host.chat.listMessages", { sessionId, limit: 50 });
    let max = 0;
    for (const message of result.messages ?? []) {
      if (message.timestamp > max) max = message.timestamp;
    }
    return max;
  } catch {
    return 0;
  }
}
async function describeProgress(sessionId) {
  const state = await getRunState(sessionId);
  const messages = await listMessagesAfter(sessionId, 0);
  let startIndex = 0;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "user") {
      startIndex = i;
      break;
    }
  }
  const round = messages.slice(startIndex);
  const tools = [];
  let errors = 0;
  let latestText = "";
  for (const message of round) {
    if (message.role === "tool" && message.toolName) {
      const label = message.isError ? `${message.toolName}\uFF08\u5931\u8D25\uFF09` : message.toolName;
      tools.push(label);
      if (message.isError) errors += 1;
    }
    if (message.role === "assistant" && message.content?.trim()) {
      latestText = message.content.trim();
    }
  }
  return { running: state.running, status: state.status, tools, latestText, errors };
}
function collectAssistantText(messages) {
  const parts = [];
  for (const message of messages) {
    if (message.role !== "assistant") continue;
    if (message.isCompactionMarker || message.isContextSummary) continue;
    const text = message.content?.trim();
    if (text) parts.push(text);
  }
  return parts.join("\n\n").trim();
}
function splitForIm(text, maxChars) {
  const limit = Math.max(200, maxChars);
  if (text.length <= limit) return text ? [text] : [];
  const chunks = [];
  let rest = text;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf("\n\n", limit);
    if (cut < limit * 0.5) cut = rest.lastIndexOf("\n", limit);
    if (cut < limit * 0.5) cut = limit;
    chunks.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest) chunks.push(rest);
  return chunks.filter(Boolean);
}

// src/bridge/router.ts
var import_plugin_sdk7 = __toESM(require_dist(), 1);

// src/bridge/reply.ts
function interactionNotifier(sink) {
  return async (pending2) => {
    if (hasNotified(pending2.requestId)) return;
    markNotified(pending2.requestId);
    try {
      await sink.send(pending2.text);
    } catch {
      forgetNotified(pending2.requestId);
    }
  };
}
function lastTimestampOf(messages) {
  let max = 0;
  for (const message of messages) {
    if (message.timestamp > max) max = message.timestamp;
  }
  return max;
}
var MAX_CHUNKS = 4;
async function emitText(sink, text, maxChars) {
  let chunks = splitForIm(text, maxChars);
  if (chunks.length > MAX_CHUNKS) {
    const head = chunks.slice(0, MAX_CHUNKS - 1);
    const tail = chunks.slice(MAX_CHUNKS - 1).join("\n\n");
    chunks = [...head, tail];
  }
  for (const chunk of chunks) {
    await sink.send(chunk);
  }
  return chunks.length;
}
async function replyComplete(sessionId, startCursor, config, sink) {
  await sink.typing?.(true);
  const outcome = await waitForRunPolling(sessionId, {
    timeoutMs: 6e5,
    onInteraction: interactionNotifier(sink)
  });
  await sink.typing?.(false);
  const messages = await listMessagesAfter(sessionId, startCursor);
  const lastTimestamp = lastTimestampOf(messages);
  if (outcome.status === "error") {
    const detail = outcome.error ? `\uFF1A${outcome.error.slice(0, 300)}` : "";
    await sink.send(`\u672C\u8F6E\u6267\u884C\u5931\u8D25${detail}`);
    return { sentChunks: 1, status: outcome.status, lastTimestamp };
  }
  if (outcome.status === "cancelled") {
    await sink.send("\u672C\u8F6E\u5DF2\u505C\u6B62");
    return { sentChunks: 1, status: outcome.status, lastTimestamp };
  }
  if (outcome.timedOut) {
    const partial = collectAssistantText(messages);
    if (partial) await emitText(sink, `${partial}

\uFF08\u7B49\u5F85\u8D85\u65F6\uFF0C\u4EFB\u52A1\u53EF\u80FD\u4ECD\u5728\u6267\u884C\uFF0C\u53EF\u53D1 /status \u67E5\u770B\uFF09`, config.maxChunkChars);
    else await sink.send("\u7B49\u5F85\u8D85\u65F6\uFF0C\u4EFB\u52A1\u53EF\u80FD\u4ECD\u5728\u6267\u884C\uFF0C\u53EF\u53D1 /status \u67E5\u770B");
    return { sentChunks: 1, status: "timeout", lastTimestamp };
  }
  const text = collectAssistantText(messages);
  if (!text) {
    await sink.send("\u672C\u8F6E\u6CA1\u6709\u6587\u672C\u8F93\u51FA");
    return { sentChunks: 1, status: outcome.status, lastTimestamp };
  }
  const sentChunks = await emitText(sink, text, config.maxChunkChars);
  return { sentChunks, status: outcome.status, lastTimestamp };
}
async function replyStream(sessionId, startCursor, config, sink) {
  await sink.typing?.(true);
  let sentChars = 0;
  let sentChunks = 0;
  const interval = Math.max(1e3, config.streamIntervalMs);
  const flush = async (force) => {
    const messages = await listMessagesAfter(sessionId, startCursor);
    const full = collectAssistantText(messages);
    if (full.length <= sentChars) return;
    const pending2 = full.slice(sentChars);
    const ready = force ? pending2 : cutAtBoundary(pending2);
    if (!ready.trim()) return;
    sentChunks += await emitText(sink, ready.trim(), config.maxChunkChars);
    sentChars += ready.length;
  };
  const notify = interactionNotifier(sink);
  for (; ; ) {
    await new Promise((resolve) => setTimeout(resolve, interval));
    const state = await getRunState(sessionId);
    if (!state.running) break;
    const pending2 = pickInteraction(await listApprovals(sessionId));
    if (pending2) await notify(pending2);
    await flush(false);
  }
  await flush(true);
  await sink.typing?.(false);
  const finalMessages = await listMessagesAfter(sessionId, startCursor);
  const finalTimestamp = lastTimestampOf(finalMessages);
  if (sentChunks === 0) {
    const text = collectAssistantText(finalMessages);
    if (text) sentChunks += await emitText(sink, text, config.maxChunkChars);
    else {
      await sink.send("\u672C\u8F6E\u6CA1\u6709\u6587\u672C\u8F93\u51FA");
      sentChunks = 1;
    }
  }
  return { sentChunks, status: "success", lastTimestamp: finalTimestamp };
}
function cutAtBoundary(text) {
  const marks = ["\n\n", "\n", "\u3002", "\uFF01", "\uFF1F", "\uFF1B", ". ", "! ", "? "];
  const ends = /* @__PURE__ */ new Set();
  for (const mark of marks) {
    let index = text.indexOf(mark);
    while (index >= 0) {
      ends.add(index + mark.length);
      index = text.indexOf(mark, index + mark.length);
    }
  }
  const MIN_CHARS = 8;
  for (const end of [...ends].sort((a, b) => a - b)) {
    const slice = text.slice(0, end);
    if (slice.trim().length >= MIN_CHARS) return slice;
  }
  return "";
}
async function dispatchReply(mode, sessionId, startCursor, config, sink) {
  return mode === "stream" ? replyStream(sessionId, startCursor, config, sink) : replyComplete(sessionId, startCursor, config, sink);
}

// src/approvals.ts
var import_plugin_sdk5 = __toESM(require_dist(), 1);
var pending = /* @__PURE__ */ new Map();
var REVIEW_TIMEOUT_MS = 4 * 60 * 1e3;
function summarizeArguments(toolName, args) {
  const keys = Object.keys(args);
  if (keys.length === 0) return `${toolName}\uFF08\u65E0\u53C2\u6570\uFF09`;
  const parts = keys.slice(0, 4).map((key) => {
    const raw = args[key];
    const text = typeof raw === "string" ? raw : JSON.stringify(raw);
    const trimmed = text.length > 160 ? `${text.slice(0, 160)}\u2026` : text;
    return `${key}=${trimmed}`;
  });
  return `${toolName}(${parts.join(", ")})`;
}
function isAutoAllowed(toolName, allowList) {
  if (allowList.includes(toolName)) return true;
  const short = toolName.split("__").pop();
  return Boolean(short && short !== toolName && allowList.includes(short));
}
function listPending() {
  return [...pending.values()].sort((a, b) => a.createdAt - b.createdAt);
}
function pendingCount() {
  return pending.size;
}
function waitForDecision(callId, toolName, args) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (decision) => {
      if (settled) return;
      settled = true;
      pending.delete(callId);
      clearTimeout(timer);
      resolve(decision);
    };
    const timer = setTimeout(() => finish("pass"), REVIEW_TIMEOUT_MS);
    pending.set(callId, {
      callId,
      toolName,
      arguments: args,
      summary: summarizeArguments(toolName, args),
      createdAt: Date.now(),
      resolve: (decision) => finish(decision)
    });
  });
}
function decideApproval(decision, index) {
  const items = listPending();
  if (items.length === 0) return { ok: false, message: "\u5F53\u524D\u6CA1\u6709\u5F85\u5BA1\u6279\u7684\u8BF7\u6C42" };
  const target = index === void 0 ? items[0] : items[index - 1];
  if (!target) return { ok: false, message: `\u5E8F\u53F7\u8D85\u51FA\u8303\u56F4\uFF0C\u5171 ${items.length} \u6761\u5F85\u5BA1\u6279` };
  target.resolve(decision);
  const verb = decision === "allow" ? "\u5DF2\u5141\u8BB8" : "\u5DF2\u62D2\u7EDD";
  return { ok: true, message: `${verb}\uFF1A${target.summary}` };
}
function clearAllPending() {
  for (const item of pending.values()) item.resolve("pass");
  pending.clear();
}
async function reviewPermission(payload, options) {
  if (isAutoAllowed(payload.toolName, options.autoAllowTools)) {
    return { decision: "allow", reason: "\u53EA\u8BFB\u5DE5\u5177\u767D\u540D\u5355\u81EA\u52A8\u653E\u884C" };
  }
  const decisionPromise = waitForDecision(payload.callId, payload.toolName, payload.arguments ?? {});
  const approval = pending.get(payload.callId);
  if (approval) {
    try {
      await options.onRequest(approval, pending.size);
    } catch {
      approval.resolve("pass");
    }
  }
  const decision = await decisionPromise;
  if (decision === "pass") return { decision: "pass" };
  return { decision, reason: decision === "allow" ? "IM \u4FA7\u5DF2\u5141\u8BB8" : "IM \u4FA7\u5DF2\u62D2\u7EDD" };
}
async function describePendingForIm() {
  const items = listPending();
  if (items.length === 0) return "\u5F53\u524D\u6CA1\u6709\u5F85\u5BA1\u6279\u7684\u8BF7\u6C42";
  const lines = items.map((item, index) => `${index + 1}. ${item.summary}`);
  return ["\u5F85\u5BA1\u6279\uFF1A", ...lines, "", "\u56DE\u590D /allow \u6216 /deny\uFF08\u53EF\u5E26\u5E8F\u53F7\uFF09"].join("\n");
}

// src/store.ts
var import_plugin_sdk6 = __toESM(require_dist(), 1);
var DEFAULT_MODEL_ROUTER = {
  enabled: false,
  providerId: "",
  model: ""
};
var DEFAULT_CONFIG = {
  replyMode: "complete",
  autoAllowTools: ["readFile", "list", "search", "glob", "todo", "memory"],
  // 被动回复单聊只有 4 次额度，分段越少越不容易撞上限
  maxChunkChars: 1800,
  streamIntervalMs: 2500,
  // 官方机器人被动回复有条数上限，默认不额外占用一条
  typingHint: false,
  qqbot: { ...DEFAULT_QQBOT_CONFIG },
  modelRouter: { ...DEFAULT_MODEL_ROUTER }
};
var KV_CONFIG = "bridge-config";
var KV_BINDINGS = "bridge-bindings";
var KV_SECRET = "qqbot-app-secret";
function mergeConfig(partial) {
  return {
    ...DEFAULT_CONFIG,
    ...partial ?? {},
    qqbot: { ...DEFAULT_QQBOT_CONFIG, ...partial?.qqbot ?? {} },
    modelRouter: { ...DEFAULT_MODEL_ROUTER, ...partial?.modelRouter ?? {} }
  };
}
async function readKey(key) {
  try {
    const result = await (0, import_plugin_sdk6.hostCall)("host.secrets.get", { key });
    return result.value ?? "";
  } catch {
    return "";
  }
}
async function writeKey(key, value) {
  if (!value) {
    await (0, import_plugin_sdk6.hostCall)("host.secrets.delete", { key }).catch(() => void 0);
    return;
  }
  await (0, import_plugin_sdk6.hostCall)("host.secrets.set", { key, value });
}
async function loadConfig() {
  const raw = await readKey(KV_CONFIG);
  if (!raw) return mergeConfig(void 0);
  try {
    return mergeConfig(JSON.parse(raw));
  } catch {
    return mergeConfig(void 0);
  }
}
async function saveConfig(patch) {
  const current = await loadConfig();
  const next = mergeConfig({ ...current, ...patch });
  const { qqbot, ...rest } = next;
  const toStore = {
    ...rest,
    qqbot: { ...qqbot, appSecret: "" }
  };
  await writeKey(KV_CONFIG, JSON.stringify(toStore));
  return next;
}
async function loadBindings() {
  const raw = await readKey(KV_BINDINGS);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
async function persistBindings(bindings) {
  await writeKey(KV_BINDINGS, JSON.stringify(bindings));
}
async function getBinding(peerId) {
  return (await loadBindings())[peerId];
}
async function saveBinding(binding) {
  const bindings = await loadBindings();
  bindings[binding.peerId] = binding;
  await persistBindings(bindings);
}
async function removeBinding(peerId) {
  const bindings = await loadBindings();
  delete bindings[peerId];
  await persistBindings(bindings);
}
async function loadAppSecret() {
  return readKey(KV_SECRET);
}
async function saveAppSecret(secret) {
  await writeKey(KV_SECRET, secret);
}

// src/bridge/router.ts
var HELP = [
  "AiCode \u6865\u63A5\u7528\u6CD5\uFF1A",
  "\u76F4\u63A5\u53D1\u6587\u5B57 \u2192 \u4EA4\u7ED9\u5F53\u524D\u7ED1\u5B9A\u7684\u4F1A\u8BDD\u6267\u884C",
  "/new [\u6807\u9898] \u2192 \u65B0\u5EFA\u4F1A\u8BDD\u5E76\u7ED1\u5B9A",
  "/list \u2192 \u5217\u51FA\u5F53\u524D\u5DE5\u4F5C\u533A\u4F1A\u8BDD",
  "/use <\u5E8F\u53F7> \u2192 \u7ED1\u5B9A\u5230\u5DF2\u6709\u4F1A\u8BDD",
  "/stop \u2192 \u505C\u6B62\u5F53\u524D\u4F1A\u8BDD\u6B63\u5728\u6267\u884C\u7684\u4E00\u8F6E",
  "/status \u2192 \u67E5\u770B\u8FD0\u884C\u72B6\u6001\u4E0E\u5F85\u5BA1\u6279",
  "/allow [\u5E8F\u53F7] / /deny [\u5E8F\u53F7] \u2192 \u5904\u7406\u5DE5\u5177\u5BA1\u6279",
  "/answer <\u5E8F\u53F7[:\u5185\u5BB9]> \u2192 \u56DE\u7B54 AI \u7684\u63D0\u95EE",
  "/approve / /refine \u2192 \u6279\u51C6\u6216\u8BA9 AI \u8C03\u6574\u6267\u884C\u8BA1\u5212",
  "/mode \u2192 \u67E5\u770B\u6216\u5207\u6362\u56DE\u590D\u6A21\u5F0F\uFF08complete / stream\uFF09",
  "/unbind \u2192 \u89E3\u9664\u5F53\u524D\u7ED1\u5B9A",
  "/help \u2192 \u663E\u793A\u672C\u8BF4\u660E",
  "",
  "\u4EE5\u4E0B\u4E3A AiCode \u5185\u7F6E\u6307\u4EE4\uFF0C\u4F1A\u8F6C\u7ED9\u5F53\u524D\u4F1A\u8BDD\u6267\u884C\uFF1A",
  "/plan / /build \u2192 \u5207\u6362\u6267\u884C\u6A21\u5F0F\uFF08\u53EA\u51FA\u65B9\u6848 / \u76F4\u63A5\u52A8\u624B\uFF09",
  "/send <\u8DEF\u5F84> \u2192 \u628A\u5DE5\u4F5C\u533A\u91CC\u7684\u6587\u4EF6\u53D1\u56DE QQ",
  "/compress \u2192 \u538B\u7F29\u5F53\u524D\u4F1A\u8BDD\u4E0A\u4E0B\u6587",
  "/init \u2192 \u5206\u6790\u4EE3\u7801\u5E93\u5E76\u751F\u6210/\u6539\u8FDB\u9879\u76EE\u89C4\u5219",
  "/usage \u2192 \u67E5\u770B\u8C03\u7528\u6B21\u6570\u4E0E token \u7528\u91CF",
  "/goal \u2192 \u8BBE\u5B9A/\u67E5\u770B\u5F53\u524D\u4F1A\u8BDD\u7684\u6301\u7EED\u76EE\u6807",
  "/\u6280\u80FD\u540D \u2192 \u89E6\u53D1\u5DF2\u542F\u7528\u7684\u6280\u80FD"
].join("\n");
var replyLocks = /* @__PURE__ */ new Map();
async function withReplyLock(sessionId, task) {
  const previous = replyLocks.get(sessionId) ?? Promise.resolve();
  const next = previous.then(task, task);
  replyLocks.set(sessionId, next.catch(() => void 0));
  await next.catch(() => void 0);
}
async function ensureBinding(ctx) {
  const existing = await getBinding(ctx.peerId);
  if (existing) return existing;
  const title = `QQ \xB7 ${ctx.peerId.slice(-6)}`;
  const sessionId = await createSession(title, "build");
  const binding = {
    peerId: ctx.peerId,
    sessionId,
    cursor: Date.now(),
    title
  };
  await saveBinding(binding);
  await ctx.send(`\u5DF2\u65B0\u5EFA\u4F1A\u8BDD\u300C${title}\u300D\uFF0C\u540E\u7EED\u6D88\u606F\u90FD\u4F1A\u4EA4\u7ED9\u5B83\u6267\u884C\u3002`);
  return binding;
}
async function runPrompt(ctx, binding, config) {
  const startCursor = await latestTimestamp(binding.sessionId);
  const outcome = await sendUserMessage(binding.sessionId, ctx.text);
  if (!outcome.ok) {
    await ctx.send(`\u53D1\u9001\u5931\u8D25\uFF1A${outcome.reason ?? "\u672A\u77E5\u539F\u56E0"}`);
    return;
  }
  const sink = {
    send: (text) => ctx.send(text),
    typing: ctx.typing
  };
  try {
    await withReplyLock(binding.sessionId, async () => {
      const result = await dispatchReply(config.replyMode, binding.sessionId, startCursor, config, sink);
      const latest = await getBinding(ctx.peerId);
      if (latest) {
        latest.cursor = result.lastTimestamp || latest.cursor;
        await saveBinding(latest);
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await ctx.send(`\u56DE\u4F20\u5931\u8D25\uFF1A${message.slice(0, 300)}`);
  }
}
function parseAnswers(input, questions) {
  const raw = input.trim();
  if (!raw) return { error: "\u7528\u6CD5\uFF1A/answer 1 \u6216 /answer 1:\u4F60\u7684\u5185\u5BB9\uFF08\u591A\u9898\u7528\u9017\u53F7\u5206\u9694\uFF09" };
  const segments = raw.split(/[,，]/).map((item) => item.trim()).filter(Boolean);
  const answers = [];
  for (let index = 0; index < questions.length; index += 1) {
    const question = questions[index];
    const segment = segments[index];
    if (!segment) {
      return { error: `\u8FD8\u6709 ${questions.length - index} \u4E2A\u95EE\u9898\u6CA1\u56DE\u7B54\uFF0C\u7528\u9017\u53F7\u5206\u9694\u5404\u9898\u7B54\u6848\u3002` };
    }
    const colonAt = segment.indexOf(":");
    if (colonAt >= 0) {
      const custom = segment.slice(colonAt + 1).trim();
      if (!custom) return { error: `\u7B2C ${index + 1} \u9898\u7684\u81EA\u5B9A\u4E49\u56DE\u7B54\u662F\u7A7A\u7684\u3002` };
      answers.push({ question: question.question, selected: [], customText: custom });
      continue;
    }
    const picked = segment.split(/[\s、]+/).map((item) => Number.parseInt(item, 10)).filter((num) => Number.isInteger(num));
    if (picked.length === 0) {
      answers.push({ question: question.question, selected: [], customText: segment });
      continue;
    }
    const labels = [];
    for (const num of picked) {
      const option = question.options[num - 1];
      if (!option) {
        return { error: `\u7B2C ${index + 1} \u9898\u6CA1\u6709\u5E8F\u53F7 ${num} \u7684\u9009\u9879\uFF08\u5171 ${question.options.length} \u4E2A\uFF09\u3002` };
      }
      labels.push(option.label);
    }
    if (!question.multiSelect && labels.length > 1) {
      return { error: `\u7B2C ${index + 1} \u9898\u53EA\u80FD\u9009\u4E00\u4E2A\u3002` };
    }
    answers.push({ question: question.question, selected: labels });
  }
  return { answers };
}
async function handleCommand(ctx, config) {
  const raw = ctx.text.trim();
  if (!raw.startsWith("/")) return false;
  const [command, ...rest] = raw.split(/\s+/);
  const arg = rest.join(" ").trim();
  const name = command.toLowerCase();
  switch (name) {
    case "/help": {
      await ctx.send(HELP);
      return true;
    }
    case "/new": {
      const title = (arg || `QQ \u4F1A\u8BDD ${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")}`).slice(0, 60);
      const sessionId = await createSession(title, "build");
      await saveBinding({
        peerId: ctx.peerId,
        sessionId,
        cursor: Date.now(),
        title
      });
      await ctx.send(`\u5DF2\u65B0\u5EFA\u5E76\u7ED1\u5B9A\u4F1A\u8BDD\u300C${title}\u300D\u3002`);
      return true;
    }
    case "/list": {
      try {
        const result = await (0, import_plugin_sdk7.hostCall)("host.chat.listSessions", { limit: 20 });
        const sessions = result.sessions ?? [];
        if (sessions.length === 0) {
          await ctx.send("\u5F53\u524D\u5DE5\u4F5C\u533A\u8FD8\u6CA1\u6709\u4F1A\u8BDD\uFF0C\u76F4\u63A5\u53D1\u6D88\u606F\u4F1A\u81EA\u52A8\u65B0\u5EFA\u4E00\u4E2A\u3002");
          return true;
        }
        const lines = sessions.map(
          (session, index) => `${index + 1}. ${session.title}${session.isPinned ? "\uFF08\u7F6E\u9876\uFF09" : ""}`
        );
        await ctx.send(["\u5F53\u524D\u5DE5\u4F5C\u533A\u4F1A\u8BDD\uFF1A", ...lines, "", "\u7528 /use <\u5E8F\u53F7> \u7ED1\u5B9A"].join("\n"));
      } catch (error) {
        await ctx.send(`\u8BFB\u53D6\u4F1A\u8BDD\u5217\u8868\u5931\u8D25\uFF1A${error instanceof Error ? error.message.slice(0, 200) : ""}`);
      }
      return true;
    }
    case "/use": {
      const index = Number.parseInt(arg, 10);
      if (!Number.isFinite(index) || index < 1) {
        await ctx.send("\u7528\u6CD5\uFF1A/use <\u5E8F\u53F7>\uFF0C\u5E8F\u53F7\u6765\u81EA /list");
        return true;
      }
      try {
        const result = await (0, import_plugin_sdk7.hostCall)("host.chat.listSessions", { limit: 50 });
        const sessions = result.sessions ?? [];
        const target = sessions[index - 1];
        if (!target) {
          await ctx.send(`\u5E8F\u53F7\u8D85\u51FA\u8303\u56F4\uFF0C\u5F53\u524D\u5171 ${sessions.length} \u4E2A\u4F1A\u8BDD\u3002`);
          return true;
        }
        await saveBinding({
          peerId: ctx.peerId,
          sessionId: target.id,
          cursor: Date.now(),
          title: target.title
        });
        await ctx.send(`\u5DF2\u7ED1\u5B9A\u5230\u4F1A\u8BDD\u300C${target.title}\u300D\u3002`);
      } catch (error) {
        await ctx.send(`\u7ED1\u5B9A\u5931\u8D25\uFF1A${error instanceof Error ? error.message.slice(0, 200) : ""}`);
      }
      return true;
    }
    case "/send": {
      if (!ctx.sendFile) {
        await ctx.send("\u5F53\u524D\u901A\u9053\u4E0D\u652F\u6301\u53D1\u9001\u6587\u4EF6\u3002");
        return true;
      }
      if (!arg) {
        await ctx.send("\u7528\u6CD5\uFF1A/send <\u5DE5\u4F5C\u533A\u76F8\u5BF9\u8DEF\u5F84>\uFF0C\u4F8B\u5982 /send dist/app.apk");
        return true;
      }
      const outcome = await ctx.sendFile(arg.trim());
      if (!outcome.ok) await ctx.send(`\u53D1\u9001\u5931\u8D25\uFF1A${outcome.error ?? "\u672A\u77E5\u539F\u56E0"}`);
      return true;
    }
    case "/plan":
    case "/build": {
      const binding = await getBinding(ctx.peerId);
      if (!binding) {
        await ctx.send("\u5F53\u524D\u6CA1\u6709\u7ED1\u5B9A\u4F1A\u8BDD\uFF0C\u76F4\u63A5\u53D1\u6D88\u606F\u4F1A\u81EA\u52A8\u65B0\u5EFA\u3002");
        return true;
      }
      const outcome = await switchMode(binding.sessionId, command === "/plan" ? "plan" : "build");
      await ctx.send(
        outcome.ok ? command === "/plan" ? "\u5DF2\u5207\u5230 PLAN \u6A21\u5F0F\uFF1A\u53EA\u51FA\u65B9\u6848\uFF0C\u4E0D\u52A8\u6587\u4EF6\u3002" : "\u5DF2\u5207\u5230 BUILD \u6A21\u5F0F\uFF1A\u53EF\u4EE5\u6539\u6587\u4EF6\u548C\u8DD1\u547D\u4EE4\u3002" : `\u5207\u6362\u5931\u8D25\uFF1A${outcome.error ?? "\u672A\u77E5\u539F\u56E0"}`
      );
      return true;
    }
    case "/compress": {
      const binding = await getBinding(ctx.peerId);
      if (!binding) {
        await ctx.send("\u5F53\u524D\u6CA1\u6709\u7ED1\u5B9A\u4F1A\u8BDD\uFF0C\u76F4\u63A5\u53D1\u6D88\u606F\u4F1A\u81EA\u52A8\u65B0\u5EFA\u3002");
        return true;
      }
      const outcome = await sendUserMessage(binding.sessionId, "/compress");
      await ctx.send(
        outcome.ok ? "\u5DF2\u8BF7\u6C42\u538B\u7F29\u5F53\u524D\u4F1A\u8BDD\u4E0A\u4E0B\u6587\uFF0C\u7A0D\u7B49\u7247\u523B\u3002" : `\u538B\u7F29\u8BF7\u6C42\u5931\u8D25\uFF1A${outcome.reason ?? "\u672A\u77E5\u539F\u56E0"}`
      );
      return true;
    }
    case "/unbind": {
      await removeBinding(ctx.peerId);
      await ctx.send("\u5DF2\u89E3\u9664\u7ED1\u5B9A\uFF0C\u4E0B\u6B21\u53D1\u6D88\u606F\u4F1A\u65B0\u5EFA\u4F1A\u8BDD\u3002");
      return true;
    }
    case "/stop": {
      const binding = await getBinding(ctx.peerId);
      if (!binding) {
        await ctx.send("\u5F53\u524D\u6CA1\u6709\u7ED1\u5B9A\u4F1A\u8BDD\u3002");
        return true;
      }
      const stopped = await stopRun(binding.sessionId);
      await ctx.send(stopped ? "\u5DF2\u8BF7\u6C42\u505C\u6B62\u672C\u8F6E\u6267\u884C\u3002" : "\u505C\u6B62\u8BF7\u6C42\u672A\u88AB\u63A5\u53D7\uFF0C\u53EF\u80FD\u672C\u8F6E\u5DF2\u7ED3\u675F\u3002");
      return true;
    }
    case "/status": {
      const binding = await getBinding(ctx.peerId);
      if (!binding) {
        await ctx.send("\u5F53\u524D\u6CA1\u6709\u7ED1\u5B9A\u4F1A\u8BDD\uFF0C\u76F4\u63A5\u53D1\u6D88\u606F\u4F1A\u81EA\u52A8\u65B0\u5EFA\u3002");
        return true;
      }
      const state = await getRunState(binding.sessionId);
      const progress = await describeProgress(binding.sessionId);
      const lines = [
        `\u4F1A\u8BDD\uFF1A${binding.title ?? binding.sessionId}`,
        `\u72B6\u6001\uFF1A${state.running ? `\u6267\u884C\u4E2D\uFF08${state.status}\uFF09` : "\u7A7A\u95F2"}`
      ];
      if (progress.tools.length > 0) {
        lines.push(`\u5DF2\u8C03\u7528\u5DE5\u5177\uFF1A${progress.tools.slice(-6).join(" \u2192 ")}`);
        if (progress.errors > 0) lines.push(`\u5176\u4E2D\u5931\u8D25 ${progress.errors} \u6B21`);
      } else if (state.running) {
        lines.push("\u5DF2\u8C03\u7528\u5DE5\u5177\uFF1A\u6682\u65E0\uFF08\u53EF\u80FD\u6B63\u5728\u601D\u8003\u6216\u51C6\u5907\u8C03\u7528\uFF09");
      }
      if (progress.latestText) {
        const preview = progress.latestText.length > 300 ? `${progress.latestText.slice(0, 300)}\u2026` : progress.latestText;
        lines.push("", "\u6700\u8FD1\u8F93\u51FA\uFF1A", preview);
      }
      const approvals = await listApprovals(binding.sessionId);
      if (approvals?.plan) {
        lines.push("", "\u5F85\u5904\u7406\uFF1A\u6709\u4E00\u4E2A\u6267\u884C\u8BA1\u5212\u7B49\u5F85\u6279\u51C6\uFF08/approve \u6216 /refine\uFF09");
      }
      if (approvals?.question) {
        lines.push("", "\u5F85\u5904\u7406\uFF1AAI \u6B63\u5728\u7B49\u4F60\u56DE\u7B54\u95EE\u9898\uFF08\u7528 /answer \u56DE\u590D\uFF09");
      }
      lines.push("", `\u56DE\u590D\u6A21\u5F0F\uFF1A${config.replyMode}`);
      if (pendingCount() > 0) lines.push("", await describePendingForIm());
      await ctx.send(lines.join("\n"));
      return true;
    }
    case "/answer": {
      const binding = await getBinding(ctx.peerId);
      if (!binding) {
        await ctx.send("\u5F53\u524D\u6CA1\u6709\u7ED1\u5B9A\u4F1A\u8BDD\u3002");
        return true;
      }
      const approvals = await listApprovals(binding.sessionId);
      if (!approvals?.question) {
        await ctx.send("\u73B0\u5728\u6CA1\u6709\u5F85\u56DE\u7B54\u7684\u95EE\u9898\u3002");
        return true;
      }
      const parsed = parseAnswers(arg, approvals.question.questions);
      if ("error" in parsed) {
        await ctx.send(parsed.error);
        return true;
      }
      const outcome = await answerQuestion(binding.sessionId, approvals.question.id, parsed.answers);
      await ctx.send(outcome.ok ? "\u5DF2\u63D0\u4EA4\u56DE\u7B54\uFF0CAI \u7EE7\u7EED\u6267\u884C\u3002" : `\u63D0\u4EA4\u5931\u8D25\uFF1A${outcome.error ?? "\u672A\u77E5\u539F\u56E0"}`);
      return true;
    }
    case "/approve":
    case "/refine": {
      const binding = await getBinding(ctx.peerId);
      if (!binding) {
        await ctx.send("\u5F53\u524D\u6CA1\u6709\u7ED1\u5B9A\u4F1A\u8BDD\u3002");
        return true;
      }
      const approvals = await listApprovals(binding.sessionId);
      if (!approvals?.plan) {
        await ctx.send("\u73B0\u5728\u6CA1\u6709\u5F85\u6279\u51C6\u7684\u8BA1\u5212\u3002");
        return true;
      }
      const choice = command === "/approve" ? "approve" : "refine";
      const outcome = await resolvePlan(binding.sessionId, approvals.plan.id, choice);
      await ctx.send(
        outcome.ok ? choice === "approve" ? "\u5DF2\u6279\u51C6\u8BA1\u5212\uFF0C\u5F00\u59CB\u6267\u884C\u3002" : "\u5DF2\u8981\u6C42\u7EE7\u7EED\u8C03\u6574\u8BA1\u5212\u3002" : `\u63D0\u4EA4\u5931\u8D25\uFF1A${outcome.error ?? "\u672A\u77E5\u539F\u56E0"}`
      );
      return true;
    }
    case "/allow":
    case "/deny": {
      const index = arg ? Number.parseInt(arg, 10) : void 0;
      const decision = name === "/allow" ? "allow" : "deny";
      const result = decideApproval(decision, Number.isFinite(index) ? index : void 0);
      if (!result.ok) {
        await ctx.send(`${result.message}

${await describePendingForIm()}`);
      } else {
        await ctx.send(result.message);
      }
      return true;
    }
    case "/mode": {
      if (!arg) {
        await ctx.send(`\u5F53\u524D\u56DE\u590D\u6A21\u5F0F\uFF1A${config.replyMode}
\u7528 /mode complete \u6216 /mode stream \u5207\u6362\u3002`);
        return true;
      }
      const next = arg.toLowerCase();
      if (next !== "complete" && next !== "stream") {
        await ctx.send("\u53EA\u652F\u6301 complete \u6216 stream\u3002");
        return true;
      }
      const saved = await saveConfig({ replyMode: next });
      await ctx.send(`\u56DE\u590D\u6A21\u5F0F\u5DF2\u5207\u6362\u4E3A ${saved.replyMode}\u3002`);
      return true;
    }
    default: {
      const binding = await getBinding(ctx.peerId);
      if (!binding) {
        await ctx.send(`\u672A\u77E5\u6307\u4EE4 ${command}\u3002\u5148\u53D1\u6761\u6D88\u606F\u5EFA\u7ACB\u4F1A\u8BDD\uFF0C\u6216\u53D1 /help \u67E5\u770B\u6865\u63A5\u7528\u6CD5\u3002`);
        return true;
      }
      const outcome = await sendUserMessage(binding.sessionId, raw);
      if (!outcome.ok) {
        await ctx.send(`\u6307\u4EE4\u53D1\u9001\u5931\u8D25\uFF1A${outcome.reason ?? "\u672A\u77E5\u539F\u56E0"}`);
      }
      return true;
    }
  }
}
async function handleInbound(ctx) {
  const text = ctx.text.trim();
  if (!text) return;
  const config = await loadConfig();
  if (await handleCommand(ctx, config)) return;
  let binding;
  try {
    binding = await ensureBinding(ctx);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await ctx.send(`\u521B\u5EFA\u4F1A\u8BDD\u5931\u8D25\uFF1A${message.slice(0, 300)}`);
    return;
  }
  await runPrompt(ctx, binding, config);
}
function formatApprovalMessage(toolName, summary, total) {
  return [
    "\u9700\u8981\u4F60\u786E\u8BA4\u4E00\u6B21\u5DE5\u5177\u8C03\u7528\uFF1A",
    summary,
    "",
    `\u5DE5\u5177\uFF1A${toolName}`,
    total > 1 ? `\u5F53\u524D\u5171\u6709 ${total} \u6761\u5F85\u5BA1\u6279\uFF0C\u53EF\u7528 /allow <\u5E8F\u53F7> \u6307\u5B9A\u3002` : "",
    "\u56DE\u590D /allow \u5141\u8BB8\u672C\u6B21\uFF0C/deny \u62D2\u7EDD\u3002",
    "\u8D85\u8FC7 4 \u5206\u949F\u672A\u5904\u7406\u4F1A\u81EA\u52A8\u4EA4\u56DE App \u5185\u786E\u8BA4\u3002"
  ].filter(Boolean).join("\n");
}
function pendingApprovalCount() {
  return listPending().length;
}

// src/bridge/attachments.ts
var import_plugin_sdk8 = __toESM(require_dist(), 1);
var MAX_BYTES = 200 * 1024 * 1024;
function safeName(raw) {
  const base = raw.split(/[\\/]/).pop() ?? "file";
  return base.replace(/[^\w.\-()\u4e00-\u9fa5]/g, "_").slice(0, 80) || "file";
}
function uniqueName(name) {
  const stamp = Date.now().toString(36);
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return `${name}-${stamp}`;
  return `${name.slice(0, dot)}-${stamp}${name.slice(dot)}`;
}
async function saveAttachment(attachment, workspace) {
  try {
    const response = await fetch(attachment.url);
    if (!response.ok) return void 0;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) return void 0;
    const dir = `${workspace}/.aicode/inbox`;
    const name = uniqueName(safeName(attachment.name));
    const absPath = `${dir}/${name}`;
    await (0, import_plugin_sdk8.hostCall)("host.fs.mkdir", { path: dir });
    await (0, import_plugin_sdk8.hostCall)("host.fs.writeBinary", { path: absPath, base64: buffer.toString("base64") });
    return { relPath: `.aicode/inbox/${name}`, absPath };
  } catch {
    return void 0;
  }
}
async function resolveWorkspace() {
  try {
    const info = await (0, import_plugin_sdk8.hostCall)("host.app.info", {});
    const workspace = info?.workspace;
    if (typeof workspace === "string" && workspace) return workspace;
  } catch {
  }
  return process.env.AICODE_WORKSPACE ?? "~/workspace";
}
function buildAttachmentPrompt(text, saved) {
  if (saved.length === 0) return text;
  const lines = saved.map(
    (item) => item.kind === "image" ? `@${item.relPath}\uFF08\u56FE\u7247 ${item.name}\uFF09` : `@${item.relPath}\uFF08\u6587\u4EF6 ${item.name}\uFF09`
  );
  const intro = text.trim() || "\u770B\u4E00\u4E0B\u6211\u53D1\u7684\u5185\u5BB9";
  return `${intro}

${lines.join("\n")}`;
}
async function readFileAsBase64(path) {
  try {
    const stat = await (0, import_plugin_sdk8.hostCall)("host.fs.stat", { path });
    if (!stat.exists || stat.isDir) return void 0;
    if (typeof stat.size === "number" && stat.size > MAX_BYTES) return void 0;
    const result = await (0, import_plugin_sdk8.hostCall)("host.fs.readBinary", { path });
    const name = path.split("/").pop() ?? "file";
    return { name, base64: result.base64, size: result.size };
  } catch {
    return void 0;
  }
}

// src/index.ts
var channel = null;
var currentStatus = "idle";
var lastError = "";
var lastMessageAt = 0;
var connectedAt = 0;
var lastSenderOpenId = "";
function setStatus(next, error = "") {
  currentStatus = next;
  lastError = error;
}
async function log(message, level = "info") {
  await (0, import_plugin_sdk9.hostCall)("host.log", { level, message: message.slice(0, 2e3), tag: "imbridge" }).catch(() => void 0);
}
async function handleInboundMessage(message) {
  const config = await loadConfig();
  if (message.kind !== "c2c") return;
  lastMessageAt = Date.now();
  lastSenderOpenId = message.userId;
  const peerId = `c2c:${message.userId}`;
  const rawText = message.text.trim();
  const useModelRouter = config.modelRouter.enabled && !rawText.startsWith("/");
  if (config.typingHint) {
    await channel?.reply(message, "\u6B63\u5728\u5904\u7406\u2026").catch(() => void 0);
  }
  let promptText = message.text;
  const attachments = message.attachments ?? [];
  if (attachments.length > 0) {
    const workspace = await resolveWorkspace();
    const saved = [];
    for (const attachment of attachments) {
      const stored = await saveAttachment(attachment, workspace);
      if (stored) {
        saved.push({ relPath: stored.relPath, kind: attachment.kind, name: attachment.name });
      }
    }
    if (saved.length === 0) {
      await sendWithinQuota(message, "\u9644\u4EF6\u6CA1\u80FD\u4E0B\u8F7D\u4E0B\u6765\uFF0C\u53EF\u80FD\u662F\u94FE\u63A5\u5DF2\u8FC7\u671F\uFF0C\u91CD\u65B0\u53D1\u4E00\u6B21\u8BD5\u8BD5\u3002");
      return;
    }
    if (saved.length < attachments.length) {
      await sendWithinQuota(message, `\u6709 ${attachments.length - saved.length} \u4E2A\u9644\u4EF6\u6CA1\u4E0B\u8F7D\u6210\u529F\uFF0C\u5176\u4F59\u5DF2\u6536\u5230\u3002`);
    }
    promptText = buildAttachmentPrompt(message.text, saved);
  }
  if (useModelRouter) {
    const decision = await routeWithModel(rawText, peerId, config.modelRouter);
    if (decision?.action === "reply" && decision.reply) {
      await sendWithinQuota(message, decision.reply);
      return;
    }
    if (decision?.action === "command" && decision.command) {
      await log(`\u610F\u56FE\u8DEF\u7531 \u2192 \u6307\u4EE4 ${decision.command}`, "debug");
      await handleInbound({
        peerId,
        text: decision.command,
        send: async (reply) => {
          if (!channel) throw new Error("\u901A\u9053\u672A\u8FDE\u63A5");
          await sendWithinQuota(message, reply);
        },
        typing: async () => void 0,
        sendFile: (path) => sendFileToPeer(message, path)
      });
      return;
    }
  }
  await handleInbound({
    peerId,
    text: promptText,
    send: async (reply) => {
      if (!channel) throw new Error("\u901A\u9053\u672A\u8FDE\u63A5");
      await sendWithinQuota(message, reply);
    },
    typing: async () => {
    },
    sendFile: (path) => sendFileToPeer(message, path)
  });
}
var MAX_REPLIES_PER_MSG = 4;
var replyCountByMsg = /* @__PURE__ */ new Map();
async function sendWithinQuota(message, text) {
  const key = message.messageId ?? "";
  if (!key || !channel) return;
  const used = replyCountByMsg.get(key) ?? 0;
  if (replyCountByMsg.size > 200) replyCountByMsg.clear();
  if (used >= MAX_REPLIES_PER_MSG) {
    await log(`\u6D88\u606F ${key} \u7684\u88AB\u52A8\u56DE\u590D\u989D\u5EA6\u5DF2\u7528\u5C3D\uFF0C\u8DF3\u8FC7\u300C${text.slice(0, 40)}\u300D`, "warn");
    throw new Error("\u672C\u6B21\u56DE\u590D\u6761\u6570\u5DF2\u8FBE\u5E73\u53F0\u4E0A\u9650\uFF0C\u8BF7\u91CD\u65B0\u53D1\u4E00\u6761\u6D88\u606F\u7EE7\u7EED");
  }
  const isLast = used === MAX_REPLIES_PER_MSG - 1;
  const body = isLast ? `${text}

\uFF08\u5DF2\u8FBE\u5355\u6761\u6D88\u606F\u7684\u56DE\u590D\u4E0A\u9650\uFF0C\u5982\u9700\u7EE7\u7EED\u8BF7\u518D\u53D1\u4E00\u6761\uFF09` : text;
  replyCountByMsg.set(key, used + 1);
  await channel.reply(message, body);
}
async function startChannel() {
  const config = await loadConfig();
  const secret = await loadAppSecret();
  if (!config.qqbot.appId.trim()) {
    setStatus("idle", "\u5C1A\u672A\u586B\u5199 AppID");
    return { ok: false, message: "\u8BF7\u5148\u586B\u5199 AppID" };
  }
  if (!secret.trim()) {
    setStatus("idle", "\u5C1A\u672A\u586B\u5199 AppSecret");
    return { ok: false, message: "\u8BF7\u5148\u586B\u5199 AppSecret" };
  }
  stopChannel();
  const ch = new QQBotChannel({
    appId: config.qqbot.appId,
    appSecret: secret
  });
  ch.onStatus((state, detail) => {
    if (state === "connected") {
      connectedAt = Date.now();
      setStatus("connected");
    } else if (state === "stopped") {
      setStatus("stopped");
    } else {
      setStatus(state, detail ?? "");
      if (detail) void log(`\u8FDE\u63A5\u72B6\u6001 ${state}: ${detail}`, state === "error" ? "error" : "warn");
    }
  });
  ch.onMessage((message) => {
    void handleInboundMessage(message).catch(async (error) => {
      const detail = error instanceof Error ? error.message : String(error);
      lastError = detail.slice(0, 300);
      await log(`\u5904\u7406\u6D88\u606F\u5931\u8D25: ${detail.slice(0, 300)}`, "warn");
    });
  });
  channel = ch;
  ch.start();
  setStatus("connecting");
  return { ok: true, message: "\u6B63\u5728\u8FDE\u63A5 QQ \u7F51\u5173" };
}
function stopChannel() {
  if (channel) {
    channel.stop();
    channel = null;
  }
}
(0, import_plugin_sdk9.definePlugin)({
  handlers: {
    "hooks.boot": async () => {
      const config = await loadConfig();
      if (!config.qqbot.appId.trim()) {
        return { logs: ["no qqbot appid configured"] };
      }
      void startChannel();
      return { logs: ["qqbot channel booting"] };
    },
    "hooks.runFinished": () => {
      if (pendingApprovalCount() === 0) clearAllPending();
      return {};
    },
    "hooks.reviewPermission": async (raw) => {
      const payload = raw;
      const config = await loadConfig();
      const peer = await resolveNotifyPeer();
      if (!peer || !channel) {
        return { decision: "pass" };
      }
      return reviewPermission(payload, {
        autoAllowTools: config.autoAllowTools,
        onRequest: async (approval, total) => {
          const text = formatApprovalMessage(approval.toolName, approval.summary, total);
          await channel?.sendC2C(peer.userId, text);
        }
      });
    },
    "ui.status": async () => {
      const config = await loadConfig();
      return {
        running: Boolean(channel),
        status: currentStatus,
        error: lastError,
        appId: config.qqbot.appId,
        botName: channel?.botName ?? "",
        botId: channel?.selfId ?? "",
        connectedAt,
        lastMessageAt,
        lastSenderOpenId,
        pendingApprovals: pendingApprovalCount(),
        hasSecret: Boolean(await loadAppSecret())
      };
    },
    "ui.listProviders": async () => {
      const providers = await listProviders();
      return { providers };
    },
    "ui.listModels": async (args) => {
      const providerId = String(args.providerId ?? "").trim();
      if (!providerId) return { models: [] };
      const models = await listModels(providerId);
      return { models };
    },
    "ui.connect": async () => startChannel(),
    "ui.disconnect": async () => {
      stopChannel();
      setStatus("stopped");
      return { ok: true, message: "\u5DF2\u65AD\u5F00" };
    },
    "ui.getConfig": async () => {
      const config = await loadConfig();
      const hasSecret = Boolean(await loadAppSecret());
      return {
        ...config,
        qqbot: { ...config.qqbot, appSecret: "" },
        hasSecret
      };
    },
    "ui.saveConfig": async (args) => {
      const patch = {};
      if (args.replyMode === "complete" || args.replyMode === "stream") patch.replyMode = args.replyMode;
      if (Array.isArray(args.autoAllowTools)) {
        patch.autoAllowTools = args.autoAllowTools.map((item) => String(item).trim()).filter(Boolean);
      }
      if (typeof args.maxChunkChars === "number") {
        patch.maxChunkChars = Math.min(8e3, Math.max(500, Math.round(args.maxChunkChars)));
      }
      if (typeof args.streamIntervalMs === "number") {
        patch.streamIntervalMs = Math.min(1e4, Math.max(1e3, Math.round(args.streamIntervalMs)));
      }
      if (typeof args.typingHint === "boolean") patch.typingHint = args.typingHint;
      const qqPatch = {};
      if (typeof args.appId === "string") qqPatch.appId = args.appId.trim();
      if (Object.keys(qqPatch).length > 0) {
        const current = await loadConfig();
        patch.qqbot = { ...current.qqbot, ...qqPatch };
      }
      if (typeof args.modelRouterEnabled === "boolean" || typeof args.modelProviderId === "string" || typeof args.modelName === "string") {
        const current = await loadConfig();
        patch.modelRouter = {
          ...current.modelRouter,
          ...typeof args.modelRouterEnabled === "boolean" ? { enabled: args.modelRouterEnabled } : {},
          ...typeof args.modelProviderId === "string" ? { providerId: args.modelProviderId.trim() } : {},
          ...typeof args.modelName === "string" ? { model: args.modelName.trim() } : {}
        };
      }
      const saved = await saveConfig(patch);
      if (typeof args.appSecret === "string" && args.appSecret.trim()) {
        await saveAppSecret(args.appSecret.trim());
      }
      return {
        ...saved,
        qqbot: { ...saved.qqbot, appSecret: "" },
        hasSecret: Boolean(await loadAppSecret())
      };
    },
    "tools.status": async () => ({
      running: Boolean(channel),
      connected: channel?.isConnected() ?? false,
      status: currentStatus,
      error: lastError || void 0,
      botName: channel?.botName ?? "",
      botId: channel?.selfId ?? "",
      pendingApprovals: pendingApprovalCount(),
      lastMessageAt
    }),
    "tools.send": async (args) => {
      const text = String(args.text ?? "").trim();
      if (!text) throw new Error("text \u4E0D\u80FD\u4E3A\u7A7A");
      if (!channel?.isConnected()) throw new Error("\u5C1A\u672A\u8FDE\u63A5 QQ \u7F51\u5173");
      const peer = await resolveNotifyPeer();
      const target = String(args.peerId ?? "").trim() || peer?.userId;
      if (!target) throw new Error("\u6CA1\u6709\u53EF\u7528\u7684\u5BF9\u7AEF\uFF0C\u8BF7\u5148\u5728 QQ \u91CC\u7ED9\u673A\u5668\u4EBA\u53D1\u4E00\u6761\u6D88\u606F");
      await channel.sendC2C(target.replace(/^c2c:/, ""), text);
      return { ok: true, peerId: `c2c:${target.replace(/^c2c:/, "")}` };
    }
  }
});
async function routeWithModel(text, peerId, routerConfig) {
  if (!routerConfig.providerId || !routerConfig.model) return void 0;
  const binding = await getBinding(peerId);
  let sessionTitle = "";
  let running = false;
  let tools = [];
  let latestText = "";
  if (binding) {
    const progress = await describeProgress(binding.sessionId);
    sessionTitle = binding.title ?? binding.sessionId;
    running = progress.running;
    tools = progress.tools;
    latestText = progress.latestText;
  }
  const decision = await decideIntent(
    text,
    {
      sessionTitle,
      running,
      tools,
      latestText,
      model: { providerId: routerConfig.providerId, model: routerConfig.model }
    },
    HELP
  );
  await log(`\u610F\u56FE\u8DEF\u7531 \u2192 ${decision.action}`, "debug");
  return decision;
}
async function sendFileToPeer(message, relPath) {
  if (!channel) return { ok: false, error: "\u901A\u9053\u672A\u8FDE\u63A5" };
  const workspace = await resolveWorkspace();
  const absPath = relPath.startsWith("/") ? relPath : `${workspace}/${relPath.replace(/^\.?\//, "")}`;
  const file = await readFileAsBase64(absPath);
  if (!file) return { ok: false, error: "\u8BFB\u4E0D\u5230\u8FD9\u4E2A\u6587\u4EF6\uFF0C\u68C0\u67E5\u8DEF\u5F84\u662F\u5426\u6B63\u786E\uFF08\u76F8\u5BF9\u5DE5\u4F5C\u533A\uFF09" };
  const isImage = /\.(png|jpe?g|gif|webp|bmp)$/i.test(file.name);
  try {
    await channel.sendC2CMedia(
      message.userId,
      { name: file.name, base64: file.base64, kind: isImage ? "image" : "file" },
      message.messageId
    );
    await log(`\u5DF2\u53D1\u9001\u6587\u4EF6 ${file.name}\uFF08${Math.round(file.size / 1024)} KB\uFF09`, "info");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
async function resolveNotifyPeer() {
  try {
    const bindings = await loadBindings();
    const entries = Object.values(bindings).sort((a, b) => b.cursor - a.cursor);
    const c2c = entries.find((entry) => entry.peerId.startsWith("c2c:"));
    if (!c2c) return void 0;
    return { peerId: c2c.peerId, userId: c2c.peerId.slice("c2c:".length) };
  } catch {
    return void 0;
  }
}
