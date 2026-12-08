"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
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
    exports2.hostCall = hostCall8;
    exports2.emit = emit2;
    exports2.log = log9;
    exports2.definePlugin = definePlugin2;
    var readline_1 = require("readline");
    var SUPPORTED_METHODS = /* @__PURE__ */ new Set(["tool.invoke", "hook.invoke", "ui.invoke"]);
    var pending2 = /* @__PURE__ */ new Map();
    var hostSeq = 0;
    var started = false;
    function send2(message) {
      process.stdout.write(JSON.stringify(message) + "\n");
    }
    function errorMessage2(error) {
      return String((error === null || error === void 0 ? void 0 : error.message) || error);
    }
    function errorCode(error) {
      const code = error === null || error === void 0 ? void 0 : error.code;
      return typeof code === "string" && code ? code : "PLUGIN_ERROR";
    }
    function hostCall8(method, params) {
      const id = "host-" + ++hostSeq;
      return new Promise((resolve, reject) => {
        pending2.set(id, {
          resolve: (value) => resolve(value),
          reject
        });
        send2({ jsonrpc: "2.0", id, method, params: params !== null && params !== void 0 ? params : {} });
      });
    }
    function emit2(name, payload = null) {
      send2({ jsonrpc: "2.0", method: "plugin.event", params: { name, payload } });
    }
    function log9(message) {
      process.stderr.write("[plugin] " + message + "\n");
    }
    function handleRequest(id, method, params, handlers) {
      if (!SUPPORTED_METHODS.has(method)) {
        send2({ jsonrpc: "2.0", id, error: { code: "METHOD_UNKNOWN", message: method } });
        return;
      }
      const name = typeof params.handler === "string" ? params.handler : "";
      const handler = handlers[name];
      if (typeof handler !== "function") {
        send2({ jsonrpc: "2.0", id, error: { code: "HANDLER_NOT_FOUND", message: name } });
        return;
      }
      Promise.resolve().then(() => {
        var _a;
        return handler((_a = params.args) !== null && _a !== void 0 ? _a : {});
      }).then((result) => send2({ jsonrpc: "2.0", id, result: result === void 0 ? null : result })).catch((error) => send2({
        jsonrpc: "2.0",
        id,
        error: { code: errorCode(error), message: errorMessage2(error) }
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

// src/core/errors.ts
function errorMessage(error) {
  if (error instanceof Error) return error.message;
  return String(error);
}
var PluginError;
var init_errors = __esm({
  "src/core/errors.ts"() {
    "use strict";
    PluginError = class extends Error {
      constructor(code, message) {
        super(message);
        this.name = "PluginError";
        this.code = code;
      }
    };
  }
});

// src/core/files.ts
var files_exports = {};
__export(files_exports, {
  baiduDigests: () => baiduDigests,
  hashFile: () => hashFile,
  readChunk: () => readChunk,
  statFile: () => statFile
});
function shellQuote(value) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}
async function statFile(path) {
  try {
    const info = await (0, import_promises.stat)(path);
    if (!info.isFile()) throw new PluginError("NOT_A_FILE", `\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${path}`);
    return { size: info.size, local: true };
  } catch (error) {
    if (error instanceof PluginError) throw error;
  }
  const result = await (0, import_plugin_sdk.hostCall)("host.bash", {
    command: `stat -c %s -- ${shellQuote(path)}`,
    timeout: 20
  });
  const size = Number.parseInt(result.output.trim(), 10);
  if (!Number.isFinite(size)) {
    throw new PluginError("FILE_NOT_FOUND", `\u8BFB\u4E0D\u5230\u6587\u4EF6\uFF1A${path}`);
  }
  return { size, local: false };
}
function runShell(command, timeout = 60) {
  return (0, import_plugin_sdk.hostCall)("host.bash", {
    command,
    timeout
  }).then((result) => {
    if (result.truncated) {
      throw new PluginError("SHELL_TRUNCATED", "\u547D\u4EE4\u8F93\u51FA\u88AB\u622A\u65AD");
    }
    if (result.exitCode !== 0) {
      throw new PluginError("SHELL_FAILED", `\u8FDC\u7AEF\u547D\u4EE4\u5931\u8D25\uFF08${result.exitCode}\uFF09\uFF1A${result.output.slice(0, 200)}`);
    }
    return result.output;
  });
}
async function readChunk(path, local, offset, length, signal) {
  if (signal?.aborted) throw new PluginError("CANCELLED", "\u5DF2\u53D6\u6D88");
  const want = Math.max(0, Math.min(length, Number.MAX_SAFE_INTEGER - offset));
  if (want === 0) return Buffer.alloc(0);
  if (local) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      const stream = (0, import_node_fs.createReadStream)(path, { start: offset, end: offset + want - 1 });
      stream.on("data", (chunk) => chunks.push(chunk));
      stream.on("end", () => resolve(Buffer.concat(chunks)));
      stream.on("error", (error) => reject(error));
    });
  }
  let size = want;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const command = `tail -c +${offset + 1} -- ${shellQuote(path)} | head -c ${size} | base64 -w0`;
    const result = await (0, import_plugin_sdk.hostCall)(
      "host.bash",
      { command, timeout: 120 }
    );
    if (result.exitCode !== 0) {
      throw new PluginError("READ_FAILED", `\u8BFB\u53D6\u8FDC\u7AEF\u6587\u4EF6\u5931\u8D25\uFF1A${result.output.slice(0, 200)}`);
    }
    if (result.truncated) {
      size = Math.floor(size / 2);
      if (size < 1024) throw new PluginError("READ_FAILED", "\u8FDC\u7AEF\u547D\u4EE4\u8F93\u51FA\u4E0A\u9650\u8FC7\u5C0F\uFF0C\u65E0\u6CD5\u8BFB\u53D6\u6587\u4EF6");
      continue;
    }
    const buffer = Buffer.from(result.output.trim(), "base64");
    if (buffer.length === 0 && size > 0) {
      throw new PluginError("READ_FAILED", "\u8FDC\u7AEF\u8FD4\u56DE\u7A7A\u5185\u5BB9");
    }
    return buffer.length > want ? buffer.subarray(0, want) : buffer;
  }
  throw new PluginError("READ_FAILED", "\u8BFB\u53D6\u8FDC\u7AEF\u6587\u4EF6\u5931\u8D25\uFF1A\u8F93\u51FA\u6301\u7EED\u88AB\u622A\u65AD");
}
async function hashLocal(path) {
  return new Promise((resolve, reject) => {
    const md5 = (0, import_node_crypto.createHash)("md5");
    const sha1 = (0, import_node_crypto.createHash)("sha1");
    const stream = (0, import_node_fs.createReadStream)(path);
    stream.on("data", (chunk) => {
      md5.update(chunk);
      sha1.update(chunk);
    });
    stream.on("end", () => resolve({ md5: md5.digest("hex"), sha1: sha1.digest("hex") }));
    stream.on("error", reject);
  });
}
async function hashFile(path, local) {
  if (local) return hashLocal(path);
  const output = await runShell(
    `md5sum -- ${shellQuote(path)}; sha1sum -- ${shellQuote(path)}`,
    300
  );
  const values = output.split("\n").map((line) => line.trim().split(/\s+/)[0]).filter((item) => /^[0-9a-f]{32,40}$/i.test(item ?? ""));
  if (values.length < 2) {
    throw new PluginError("HASH_FAILED", `\u8FDC\u7AEF\u7F3A\u5C11 md5sum/sha1sum\uFF1A${output.slice(0, 200)}`);
  }
  return { md5: values[0].toLowerCase(), sha1: values[1].toLowerCase() };
}
async function baiduDigests(path, local, size, blockSize = 4 * 1024 * 1024) {
  const count = Math.max(1, Math.ceil(size / blockSize));
  if (!local) {
    const script = `f=${shellQuote(path)}; bs=${blockSize}; n=${count}; i=0; while [ $i -lt $n ]; do tail -c +$((i*bs+1)) "$f" | head -c $bs | md5sum | cut -d" " -f1; i=$((i+1)); done`;
    const blockOutput = await runShell(script, 300);
    const blocks2 = blockOutput.split("\n").map((line) => line.trim()).filter((line) => /^[0-9a-f]{32}$/i.test(line)).map((line) => line.toLowerCase());
    if (blocks2.length !== count) {
      throw new PluginError("HASH_FAILED", `\u8FDC\u7AEF\u5206\u5757\u6458\u8981\u4E0D\u5B8C\u6574\uFF08${blocks2.length}/${count}\uFF09`);
    }
    const whole = await runShell(
      `md5sum -- ${shellQuote(path)}; head -c ${Math.min(size, 256 * 1024)} -- ${shellQuote(path)} | md5sum`,
      300
    );
    const values = whole.split("\n").map((line) => line.trim().split(/\s+/)[0]).filter((item) => /^[0-9a-f]{32}$/i.test(item ?? ""));
    if (values.length < 2) {
      throw new PluginError("HASH_FAILED", "\u8FDC\u7AEF\u6574\u6587\u4EF6\u6458\u8981\u7F3A\u5931");
    }
    return { blocks: blocks2, contentMd5: values[0].toLowerCase(), sliceMd5: values[1].toLowerCase() };
  }
  const blocks = [];
  const content = (0, import_node_crypto.createHash)("md5");
  const slice = (0, import_node_crypto.createHash)("md5");
  let consumed = 0;
  await new Promise((resolve, reject) => {
    const stream = (0, import_node_fs.createReadStream)(path);
    let pending2 = Buffer.alloc(0);
    stream.on("data", (chunk) => {
      const buffer = chunk;
      content.update(buffer);
      if (consumed < 256 * 1024) {
        const need = 256 * 1024 - consumed;
        slice.update(buffer.subarray(0, Math.min(need, buffer.length)));
      }
      consumed += buffer.length;
      pending2 = pending2.length ? Buffer.concat([pending2, buffer]) : Buffer.from(buffer);
      while (pending2.length >= blockSize) {
        blocks.push((0, import_node_crypto.createHash)("md5").update(pending2.subarray(0, blockSize)).digest("hex"));
        pending2 = pending2.subarray(blockSize);
      }
    });
    stream.on("end", () => {
      if (pending2.length > 0) {
        blocks.push((0, import_node_crypto.createHash)("md5").update(pending2).digest("hex"));
      }
      resolve();
    });
    stream.on("error", reject);
  });
  if (blocks.length !== count) {
    (0, import_plugin_sdk.log)(`\u767E\u5EA6\u5206\u5757\u6458\u8981\u6570\u91CF\u4E0E\u9884\u671F\u4E0D\u4E00\u81F4\uFF1A${blocks.length}/${count}`);
  }
  return { blocks, contentMd5: content.digest("hex"), sliceMd5: slice.digest("hex") };
}
var import_node_crypto, import_node_fs, import_promises, import_plugin_sdk;
var init_files = __esm({
  "src/core/files.ts"() {
    "use strict";
    import_node_crypto = require("node:crypto");
    import_node_fs = require("node:fs");
    import_promises = require("node:fs/promises");
    import_plugin_sdk = __toESM(require_dist());
    init_errors();
  }
});

// src/net/http.ts
function headerValue(headers, name) {
  const raw = headers[name.toLowerCase()];
  return Array.isArray(raw) ? raw[0] ?? "" : raw ?? "";
}
function decodeBody(buffer, encoding) {
  switch (encoding.toLowerCase()) {
    case "gzip":
      return (0, import_node_zlib.gunzipSync)(buffer);
    case "deflate":
      return (0, import_node_zlib.inflateSync)(buffer);
    case "br":
      return (0, import_node_zlib.brotliDecompressSync)(buffer);
    default:
      return buffer;
  }
}
function parseSetCookies(raw) {
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
}
function send(target, method, headers, body, timeoutMs, signal) {
  return new Promise((resolve, reject) => {
    const req = (target.protocol === "http:" ? import_node_http.request : import_node_https.request)(
      target,
      { method, headers },
      (response) => {
        const chunks = [];
        let size = 0;
        response.on("data", (chunk) => {
          size += chunk.length;
          if (size > MAX_BODY) {
            req.destroy(new Error("\u54CD\u5E94\u4F53\u8FC7\u5927"));
            return;
          }
          chunks.push(chunk);
        });
        response.on("end", () => {
          try {
            const raw = Buffer.concat(chunks);
            const decoded = decodeBody(raw, headerValue(response.headers, "content-encoding"));
            finish(null, { response, body: decoded });
          } catch (error) {
            finish(error instanceof Error ? error : new Error(String(error)));
          }
        });
        response.on("error", (error) => finish(error));
      }
    );
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", onAbort);
      if (error) reject(error);
      else resolve(value);
    };
    const onAbort = () => req.destroy(new Error("\u8BF7\u6C42\u5DF2\u53D6\u6D88"));
    const timer = setTimeout(() => {
      req.destroy(new Error(`\u8BF7\u6C42\u8D85\u65F6\uFF08${Math.round(timeoutMs / 1e3)}s\uFF09\uFF1A${target.toString()}`));
    }, timeoutMs);
    if (signal) {
      if (signal.aborted) {
        req.destroy(new Error("\u8BF7\u6C42\u5DF2\u53D6\u6D88"));
        return;
      }
      signal.addEventListener("abort", onAbort);
    }
    req.on("error", (error) => finish(error));
    if (body === void 0) req.end();
    else req.end(body);
  });
}
async function request(url, options = {}) {
  let target = new import_node_url.URL(url);
  let method = (options.method ?? "GET").toUpperCase();
  let body = options.body;
  const headers = { ...options.headers ?? {} };
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT;
  const maxRedirects = options.maxRedirects ?? 0;
  for (let hop = 0; ; hop += 1) {
    const { response, body: responseBody } = await send(
      target,
      method,
      headers,
      body,
      timeoutMs,
      options.signal
    );
    const status = response.statusCode ?? 0;
    const location = headerValue(response.headers, "location");
    if (maxRedirects > 0 && hop < maxRedirects && location && [301, 302, 303, 307, 308].includes(status)) {
      const next = new import_node_url.URL(location, target);
      if (status === 303 || status === 302 && method === "POST") {
        method = "GET";
        body = void 0;
        for (const key of Object.keys(headers)) {
          if (/^(content-type|content-length)$/i.test(key)) delete headers[key];
        }
      }
      if (next.host !== target.host) {
        for (const key of Object.keys(headers)) {
          if (/^(cookie|authorization)$/i.test(key)) delete headers[key];
        }
      }
      target = next;
      continue;
    }
    return {
      status,
      headers: response.headers,
      setCookies: parseSetCookies(response.headers["set-cookie"]),
      body: responseBody
    };
  }
}
function parseJson(response, label) {
  const text3 = response.body.toString("utf8");
  try {
    return JSON.parse(text3);
  } catch {
    const preview = text3.slice(0, 300).replace(/\s+/g, " ");
    throw new Error(`${label}\u8FD4\u56DE\u4E86\u975E JSON \u5185\u5BB9\uFF08HTTP ${response.status}\uFF09\uFF1A${preview}`);
  }
}
function mergeCookies(base, setCookies) {
  const order = [];
  const values = /* @__PURE__ */ new Map();
  const add = (key, value) => {
    const k = key.trim();
    if (!k) return;
    if (!values.has(k)) order.push(k);
    values.set(k, value.trim());
  };
  for (const part of base.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0) add(part.slice(0, eq), part.slice(eq + 1));
  }
  for (const cookie of setCookies) {
    const first = cookie.split(";")[0] ?? "";
    const eq = first.indexOf("=");
    if (eq > 0) add(first.slice(0, eq), first.slice(eq + 1));
  }
  return order.map((key) => `${key}=${values.get(key)}`).join("; ");
}
function replaceCookie(cookie, key, value) {
  const parts = cookie.split(";").map((item) => item.trim()).filter((item) => item && !item.startsWith(`${key}=`));
  parts.push(`${key}=${value}`);
  return parts.join("; ");
}
function readCookie(cookie, key) {
  for (const part of cookie.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0 && part.slice(0, eq).trim().toLowerCase() === key.toLowerCase()) {
      return part.slice(eq + 1).trim();
    }
  }
  return "";
}
var import_node_http, import_node_https, import_node_url, import_node_zlib, DEFAULT_TIMEOUT, MAX_BODY;
var init_http = __esm({
  "src/net/http.ts"() {
    "use strict";
    import_node_http = require("node:http");
    import_node_https = require("node:https");
    import_node_url = require("node:url");
    import_node_zlib = require("node:zlib");
    DEFAULT_TIMEOUT = 3e4;
    MAX_BODY = 64 * 1024 * 1024;
  }
});

// src/net/exec.ts
var exec_exports = {};
__export(exec_exports, {
  postFormFile: () => postFormFile,
  sendRange: () => sendRange
});
function shellQuote2(value) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}
function tempStem() {
  return `/tmp/yunget-${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
function curlConfig(headers) {
  return Object.entries(headers).map(([key, value]) => {
    const escaped = value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    return `header = "${key}: ${escaped}"`;
  }).join("\n");
}
async function shell(command, timeout) {
  return (0, import_plugin_sdk2.hostCall)("host.bash", { command, timeout });
}
async function sendRange(source, input) {
  const length = Math.max(0, input.stop - input.start);
  const timeoutMs = input.timeoutMs ?? 18e4;
  if (source.local) {
    const bytes = await readChunk(source.path, true, input.start, length);
    const headers = { ...input.headers };
    headers["Content-Length"] = String(bytes.length);
    const response = await request(input.url, {
      method: input.method,
      headers,
      body: bytes.length ? bytes : void 0,
      timeoutMs
    });
    return {
      status: response.status,
      body: response.body.toString("utf8"),
      header: (name) => {
        const raw = response.headers[name.toLowerCase()];
        return Array.isArray(raw) ? raw[0] ?? "" : raw ?? "";
      }
    };
  }
  const stem = tempStem();
  const partFile = `${stem}.part`;
  const configFile = `${stem}.cfg`;
  const headerFile = `${stem}.hdr`;
  const bodyFile = `${stem}.body`;
  const config2 = curlConfig(input.headers);
  await (0, import_plugin_sdk2.hostCall)("host.fs.write", { path: configFile, content: config2 });
  const slice = length > 0 ? `tail -c +${input.start + 1} -- ${shellQuote2(source.path)} | head -c ${length} > ${partFile}` : `: > ${partFile}`;
  const seconds = Math.max(30, Math.ceil(timeoutMs / 1e3));
  const curl = `curl -sS --max-time ${seconds} -K ${configFile} -X ${input.method} -o ${bodyFile} -D ${headerFile} -w '%{http_code}' ` + (length > 0 ? `--data-binary @${partFile} ` : "") + shellQuote2(input.url);
  const script = `${slice} && ${curl}; ec=$?; echo; echo "__EXIT:$ec"; rm -f ${configFile} ${partFile}`;
  const result = await shell(script, Math.min(300, seconds + 20));
  if (result.truncated) {
    (0, import_plugin_sdk2.log)("\u4E0A\u4F20\u7ED3\u679C\u8F93\u51FA\u88AB\u622A\u65AD\uFF0C\u6309\u5931\u8D25\u5904\u7406");
  }
  const output = result.output;
  const exitMatch = /__EXIT:(\d+)/.exec(output);
  const exitCode = exitMatch ? Number(exitMatch[1]) : result.exitCode;
  const statusMatch = /(\d{3})\s*$/.exec(output.replace(/__EXIT:\d+\s*$/, "").trim());
  const status = statusMatch ? Number(statusMatch[1]) : 0;
  if (exitCode !== 0 || !status) {
    const detail = await shell(`cat ${bodyFile} 2>/dev/null | head -c 400; rm -f ${bodyFile} ${headerFile}`, 30).then((item) => item.output.trim()).catch(() => "");
    await shell(`rm -f ${bodyFile} ${headerFile}`, 20).catch(() => void 0);
    throw new PluginError(
      "UPLOAD_FAILED",
      `\u6267\u884C\u73AF\u5883\u4E0A\u4F20\u5931\u8D25\uFF08curl \u9000\u51FA\u7801 ${exitCode ?? "\u672A\u77E5"}${status ? `\uFF0CHTTP ${status}` : ""}\uFF09` + (detail ? `\uFF1A${detail}` : "")
    );
  }
  const headersRaw = await shell(`cat ${headerFile} 2>/dev/null; rm -f ${headerFile}`, 30);
  const bodyRaw = await shell(`cat ${bodyFile} 2>/dev/null | head -c 8192; rm -f ${bodyFile}`, 30);
  const headerMap = /* @__PURE__ */ new Map();
  const blocks = headersRaw.output.split(/\r?\n\r?\n/);
  const last = blocks.filter((block) => block.trim()).pop() ?? "";
  for (const line of last.split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    headerMap.set(line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim());
  }
  return {
    status,
    body: bodyRaw.output,
    header: (name) => headerMap.get(name.toLowerCase()) ?? ""
  };
}
async function postFormFile(source, url, fields, fileName, size, signal, fileField = "file") {
  if (source.local) {
    const { readChunk: readChunk2 } = await Promise.resolve().then(() => (init_files(), files_exports));
    const bytes = await readChunk2(source.path, true, 0, size, signal);
    const boundary = `----YunGet${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    const parts = [];
    for (const [key, value] of fields) {
      parts.push(
        Buffer.from(
          `--${boundary}\r
Content-Disposition: form-data; name="${key}"\r
\r
${value}\r
`,
          "utf8"
        )
      );
    }
    parts.push(
      Buffer.from(
        `--${boundary}\r
Content-Disposition: form-data; name="${fileField}"; filename="${fileName}"\r
Content-Type: application/octet-stream\r
\r
`,
        "utf8"
      )
    );
    parts.push(bytes);
    parts.push(Buffer.from(`\r
--${boundary}--\r
`, "utf8"));
    const payload = Buffer.concat(parts);
    const response = await request(url, {
      method: "POST",
      headers: {
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
        // OSS 的 success_action_status 依赖精确长度，不能交给 chunked。
        "Content-Length": String(payload.length)
      },
      body: payload,
      timeoutMs: 6e5
    });
    return { status: response.status, body: response.body.toString("utf8") };
  }
  const stem = tempStem();
  const bodyFile = `${stem}.body`;
  const argsFile = `${stem}.args`;
  const fieldArgs = fields.map(([key, value]) => `-F "${key}=${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`).join("\n");
  await (0, import_plugin_sdk2.hostCall)("host.fs.write", {
    path: argsFile,
    content: `${fieldArgs}
-F "${fileField}=@${source.path}"
`
  });
  const script = `curl -sS --max-time 600 -K ${argsFile} -o ${bodyFile} -w '%{http_code}' ${shellQuote2(url)}; ec=$?; echo; echo "__EXIT:$ec"; rm -f ${argsFile}`;
  const result = await shell(script, 300);
  const output = result.output;
  const exitMatch = /__EXIT:(\d+)/.exec(output);
  const exitCode = exitMatch ? Number(exitMatch[1]) : result.exitCode;
  const statusMatch = /(\d{3})\s*$/.exec(output.replace(/__EXIT:\d+\s*$/, "").trim());
  const status = statusMatch ? Number(statusMatch[1]) : 0;
  const body = await shell(`cat ${bodyFile} 2>/dev/null | head -c 8192; rm -f ${bodyFile}`, 30).then((item) => item.output).catch(() => "");
  if (exitCode !== 0 || !status) {
    throw new PluginError("UPLOAD_FAILED", `\u6267\u884C\u73AF\u5883\u4E0A\u4F20\u5931\u8D25\uFF08curl \u9000\u51FA\u7801 ${exitCode ?? "\u672A\u77E5"}\uFF09`);
  }
  return { status, body };
}
var import_plugin_sdk2;
var init_exec = __esm({
  "src/net/exec.ts"() {
    "use strict";
    import_plugin_sdk2 = __toESM(require_dist());
    init_http();
    init_files();
    init_errors();
  }
});

// src/index.ts
var import_plugin_sdk9 = __toESM(require_dist());

// src/handlers/tools.ts
var import_plugin_sdk7 = __toESM(require_dist());

// src/core/link.ts
var RE_DEL = /([A-Za-z0-9:/._?#&=%-])(?:删|%e5%88%a0)([A-Za-z0-9:/._?#&=%-])/gi;
var RE_URL = /https?:\/\/[^\s\u4e00-\u9fff<>"]+/i;
var RE_BARE = /(?:pan\.quark\.cn|drive\.uc\.cn|pan\.xunlei\.com|pan\.baidu\.com|yun\.139\.com|(?:[a-z0-9-]+\.)*123(?:pan|\d+)\.(?:com|cn)|115(?:cdn|rc)?\.com|guangyapan\.com|(?:[a-z0-9-]+\.)*ilanzou\.(?:com|net|org|cn)|(?:[a-z0-9-]+\.)*(?:lanzou[a-z0-9-]*|lan[zs]o[ux]|lanzn)\.(?:com|net|org|cn))\/[^\s\u4e00-\u9fff<>"]+/i;
var RE_PWD_URL = /[?&#](?:pwd|password|pass|passcode|code|p)=([A-Za-z0-9]{4,8})/i;
var RE_PWD_TEXT = /(?:提取码|访问码|密码)[：:\s]*([A-Za-z0-9]{4,8})/;
var RE_PWD_FRAGMENT = /#([A-Za-z0-9]{4,6})$/;
var RE_QUARK = /pan\.quark\.cn\/s\/([A-Za-z0-9]+)/i;
var RE_UC = /drive\.uc\.cn\/s\/([A-Za-z0-9]+)/i;
var RE_XUNLEI = /pan\.xunlei\.com\/s\/([A-Za-z0-9_-]+)/i;
var RE_BAIDU = /pan\.baidu\.com\/s\/([A-Za-z0-9_-]+)/i;
var RE_BAIDU_SURL = /pan\.baidu\.com\/[^?\s]*[?&]surl=([A-Za-z0-9_-]+)/i;
var RE_123 = /(?:^|[/.])123(?:pan|\d+)\.(?:com|cn)\/s\/([A-Za-z0-9_-]+)/i;
var RE_123_SUB = /123(?:pan|\d+)\.(?:com|cn)\/123pan\/([A-Za-z0-9_-]+)/i;
var RE_123_SK = /123(?:pan|\d+)\.(?:com|cn)\/[^?\s]*[?&]sk=([A-Za-z0-9_-]+)/i;
var RE_C139 = /yun\.139\.com\/(?:shareweb\/.*?\/w\/i\/|m\/i\?|w\/)([A-Za-z0-9_-]+)/i;
var RE_C139_LINK = /yun\.139\.com\/[^?\s]*[?&]linkID=([A-Za-z0-9_-]+)/i;
var RE_115 = /115(?:cdn|rc)?\.com\/s\/([A-Za-z0-9]+)/i;
var RE_115_CMD = /115(?:cdn|rc)?\.com\/(sw[A-Za-z0-9]{8,})-([A-Za-z0-9]{4,8})/i;
var RE_GUANGYA = /guangyapan\.com\/s\/([A-Za-z0-9_-]+)/i;
var RE_ILANZOU = /(?:^|[/.])ilanzou\.(?:com|net|org|cn)\/s\/([A-Za-z0-9_-]+)/i;
var RE_LANZOU = /(?:^|[/.])(?:lanzou[a-z0-9-]*|lan[zs]o[ux]|lanzn)\.(?:com|net|org|cn)\/([A-Za-z0-9_-]+)/i;
function sanitizeShareInput(raw) {
  let text3 = raw.trim().replace(/https\\:\/\//g, "https://").replace(/http\\:\/\//g, "http://");
  for (let i = 0; i < 4; i += 1) {
    const next = text3.replace(RE_DEL, "$1$2");
    if (next === text3) break;
    text3 = next;
  }
  return text3;
}
function extractShareUrl(raw) {
  const text3 = sanitizeShareInput(raw);
  let url = RE_URL.exec(text3)?.[0] ?? "";
  if (!url) {
    const bare = RE_BARE.exec(text3)?.[0];
    if (bare) url = `https://${bare}`;
  }
  if (!url) return "";
  const cut = url.indexOf("](");
  if (cut > 0) url = url.slice(0, cut);
  return url.replace(/[。，,;；)\]}"'`]+$/g, "");
}
function extractPassword(raw, url) {
  const byUrl = RE_PWD_URL.exec(url)?.[1];
  if (byUrl) return byUrl;
  const byText = RE_PWD_TEXT.exec(raw)?.[1];
  return byText ?? "";
}
function parseShareLink(input, manualPassword = "") {
  const url = extractShareUrl(input);
  const password = manualPassword.trim() || extractPassword(input, url);
  const base = { password, raw: url };
  let match = RE_QUARK.exec(url);
  if (match) return { ...base, platform: "quark", shareId: match[1] };
  match = RE_UC.exec(url);
  if (match) return { ...base, platform: "uc", shareId: match[1] };
  match = RE_XUNLEI.exec(url);
  if (match) return { ...base, platform: "xunlei", shareId: match[1] };
  match = RE_BAIDU.exec(url);
  if (match) {
    const raw = match[1];
    const shareId = raw.length > 1 && raw.startsWith("1") ? raw.slice(1) : raw;
    return { ...base, platform: "baidu", shareId };
  }
  match = RE_BAIDU_SURL.exec(url);
  if (match) return { ...base, platform: "baidu", shareId: match[1] };
  for (const pattern of [RE_123, RE_123_SUB, RE_123_SK]) {
    match = pattern.exec(url);
    if (match) return { ...base, platform: "pan123", shareId: match[1] };
  }
  match = RE_C139.exec(url);
  if (match) return { ...base, platform: "c139", shareId: match[1] };
  match = RE_C139_LINK.exec(url);
  if (match) return { ...base, platform: "c139", shareId: match[1] };
  match = RE_115_CMD.exec(url);
  if (match) return { platform: "pan115", shareId: match[1], password: match[2], raw: url };
  match = RE_115.exec(url);
  if (match) return { ...base, platform: "pan115", shareId: match[1] };
  match = RE_GUANGYA.exec(url);
  if (match) return { ...base, platform: "guangya", shareId: match[1] };
  match = RE_ILANZOU.exec(url);
  if (match) return { ...base, platform: "ilanzou", shareId: match[1] };
  match = RE_LANZOU.exec(url);
  if (match) {
    const fragment = RE_PWD_FRAGMENT.exec(url)?.[1];
    return { ...base, platform: "lanzou", shareId: match[1], password: base.password || fragment || "" };
  }
  return null;
}
var PLATFORM_LABEL = {
  quark: "\u5938\u514B",
  uc: "UC",
  xunlei: "\u8FC5\u96F7",
  baidu: "\u767E\u5EA6\u7F51\u76D8",
  pan123: "123 \u7F51\u76D8",
  c139: "139 \u7F51\u76D8",
  pan115: "115 \u7F51\u76D8",
  guangya: "\u5149\u9E2D\u4E91\u76D8",
  lanzou: "\u84DD\u594F\u4E91",
  ilanzou: "\u84DD\u594F\u4F18\u4EAB\u7248"
};
var ALL_PLATFORMS = [
  "quark",
  "uc",
  "xunlei",
  "pan123",
  "pan115",
  "c139",
  "guangya",
  "lanzou",
  "ilanzou",
  "baidu"
];
function rootParentId(platform) {
  return platform === "baidu" ? "/" : "0";
}

// src/core/format.ts
function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 10 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}
var MIME_BY_EXT = {
  txt: "text/plain",
  md: "text/markdown",
  json: "application/json",
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  ts: "text/plain",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  mp4: "video/mp4",
  mkv: "video/x-matroska",
  mp3: "audio/mpeg",
  flac: "audio/flac",
  pdf: "application/pdf",
  zip: "application/zip",
  "7z": "application/x-7z-compressed",
  rar: "application/vnd.rar",
  tar: "application/x-tar",
  gz: "application/gzip",
  apk: "application/vnd.android.package-archive",
  exe: "application/octet-stream",
  iso: "application/x-iso9660-image"
};
function guessMime(name) {
  const dot = name.lastIndexOf(".");
  if (dot < 0) return "application/octet-stream";
  return MIME_BY_EXT[name.slice(dot + 1).toLowerCase()] ?? "application/octet-stream";
}
var crcTable = null;
function crc32Hex(input) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let value = i;
      for (let bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 3988292384 ^ value >>> 1 : value >>> 1;
      }
      crcTable[i] = value >>> 0;
    }
  }
  const bytes = Buffer.from(input, "utf8");
  let crc = 4294967295;
  for (const byte of bytes) {
    crc = crcTable[(crc ^ byte) & 255] ^ crc >>> 8;
  }
  return ((crc ^ 4294967295) >>> 0).toString(16);
}
function sortedForm(params) {
  return Object.keys(params).sort().map((key) => `${encodeForm(key)}=${encodeForm(params[key])}`).join("&");
}
function encodeForm(value) {
  return encodeURIComponent(value).replace(/%7E/g, "~");
}
function buildQuery(params) {
  return Object.keys(params).filter((key) => params[key] !== void 0).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(String(params[key]))}`).join("&");
}
function xmlError(body) {
  return /<(?:[\w-]+:)?Error(?:\s|>)/.test(body);
}
function xmlValue(body, tag) {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "i").exec(body);
  return match ? match[1].trim() : "";
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// src/handlers/tools.ts
init_errors();
init_files();

// src/net/quark.ts
var import_node_crypto2 = require("node:crypto");
init_http();

// src/net/user-agents.ts
var UA_CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
var UA_QUARK_DL = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) quark-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch";
var UA_UC_DL = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) uc-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch";
var UA_BAIDU_APP = "netdisk;13.15.4;piano;android-android;16;JSbridge4.4.0;jointBridge;1.1.0;";
var UA_BAIDU_SAPI = "tpl:netdisk;android_sapi_v9.0.0.0.3";
var UA_123_DART = "Dart/3.12 (dart:io)";

// src/net/quark.ts
init_files();
init_exec();
init_errors();
var import_plugin_sdk3 = __toESM(require_dist());
var OSS_AGENT = "aliyun-sdk-js/6.6.1 Chrome 98.0.4758.80 on Windows 10 64-bit";
var DEFAULT_PART_SIZE = 8 * 1024 * 1024;
var TEMP_DIR_NAME = "YunGet\u4E34\u65F6\u8F6C\u5B58";
var QUARK = {
  apiBase: "https://drive-pc.quark.cn",
  product: "ucpro",
  origin: "https://pan.quark.cn",
  referer: "https://pan.quark.cn/",
  downloadUA: UA_QUARK_DL,
  downloadVe: "3.23.2",
  label: "\u5938\u514B"
};
var UC = {
  apiBase: "https://pc-api.uc.cn",
  product: "UCBrowser",
  origin: "https://drive.uc.cn",
  referer: "https://drive.uc.cn/",
  downloadUA: UA_UC_DL,
  downloadVe: "1.6.1",
  label: "UC"
};
var QuarkClient = class {
  constructor(platform, credential) {
    this.platform = platform;
    /** 游客态令牌，夸克 412 时需要回带。 */
    this.guestCookie = "";
    /** 仅测试用：把对象存储域名指向替身服务。 */
    this.ossOverride = "";
    this.config = platform === "uc" ? UC : QUARK;
    this.cookie = credential;
  }
  get updatedCredential() {
    return this.cookie;
  }
  /** @internal 仅测试使用。 */
  __setBase(base) {
    this.config = { ...this.config, apiBase: base };
  }
  /** @internal 仅测试使用。 */
  __setOssBase(base) {
    this.ossOverride = base;
  }
  url(path) {
    return `${this.config.apiBase}/1/clouddrive/${path}?pr=${this.config.product}&fr=pc`;
  }
  /**
   * 写操作的 URL。
   *
   * 两家的尾巴不一样：夸克的 rename/move/delete/share 要多带一个空的 `uc_param_str=`，
   * UC 不带；建目录与转存两家都不带。这些空参数属于抓包还原的请求特征，不能省。
   */
  writeUrl(path) {
    const base = `${this.config.apiBase}/1/clouddrive/${path}?pr=${this.config.product}&fr=pc`;
    if (this.platform !== "uc" && /^(file\/(rename|move|delete)|share)$/.test(path)) {
      return `${base}&uc_param_str=`;
    }
    return base;
  }
  absorb(setCookies) {
    if (setCookies.length === 0) return;
    if (this.cookie) {
      this.cookie = mergeCookies(this.cookie, setCookies);
      return;
    }
    for (const raw of setCookies) {
      const first = raw.split(";")[0] ?? "";
      if (first.startsWith("__pugs=")) this.guestCookie = first;
    }
  }
  async call(path, body, options = {}) {
    const headers = {
      "User-Agent": options.ua ?? (options.method ? UA_CHROME : UA_CHROME),
      "Content-Type": "application/json"
    };
    const cookie = this.cookie || this.guestCookie;
    if (cookie) headers.Cookie = cookie;
    if (options.origin) {
      headers.Origin = this.config.origin;
      headers.Referer = this.config.referer;
    }
    const response = await request(options.write ? this.writeUrl(path) : this.url(path), {
      method: options.method ?? "POST",
      headers,
      body: body === void 0 ? void 0 : JSON.stringify(body)
    });
    this.absorb(response.setCookies);
    return this.ensureOk(parseJson(response, this.config.label), path);
  }
  /**
   * 校验登录态并取昵称。
   *
   * 不能用「列目录是否成功」判断登录：账号为空目录时列表就是 0 项，
   * 拿它当失败条件会把正常账号挡在门外。
   */
  async verify() {
    const response = await request(
      this.platform === "uc" ? "https://drive.uc.cn/account/info?fr=pc&platform=pc" : "https://pan.quark.cn/account/info?fr=pc&platform=pc",
      {
        headers: {
          Cookie: this.cookie || this.guestCookie,
          "User-Agent": UA_CHROME,
          Referer: this.config.referer
        }
      }
    );
    this.absorb(response.setCookies);
    const json = parseJson(response, this.config.label);
    const data = json?.data ?? {};
    const identified = Boolean(data.nickname || data.mobilekps || data.user_id);
    if (!json?.success || !identified) {
      throw new PluginError(
        "NEED_LOGIN",
        `${this.config.label}\u767B\u5F55\u6001\u65E0\u6548\uFF1A\u8BF7\u786E\u8BA4 Cookie \u662F\u5728\u5DF2\u767B\u5F55\u72B6\u6001\u4E0B\u590D\u5236\u7684\uFF08\u672A\u767B\u5F55\u65F6\u8BE5\u63A5\u53E3\u4E5F\u4F1A\u8FD4\u56DE\u6210\u529F\uFF09`
      );
    }
    return { nickname: String(data.nickname ?? "") };
  }
  ensureOk(json, action) {
    const status = json?.status;
    const code = json?.code;
    const ok = (status === 0 || status === 200 || status === void 0) && (code === 0 || code === void 0);
    if (!ok) {
      throw new PluginError(
        "PAN_ERROR",
        `${this.config.label}${action}\u5931\u8D25\uFF08code=${code ?? status} ${json?.message ?? ""}\uFF09`
      );
    }
    return json?.data;
  }
  /** 分享解析：token → 文件列表。 */
  async resolveShare(shareId, password, parentId = "0") {
    const tokenBody = this.platform === "uc" ? { pwd_id: shareId, passcode: password, share_for_transfer: true } : { pwd_id: shareId, passcode: password, support_visit_limit_private_share: true };
    const tokenUrl = this.platform === "uc" ? `${this.config.apiBase}/1/clouddrive/share/sharepage/token?pr=${this.config.product}&fr=pc` : `${this.config.apiBase}/1/clouddrive/share/sharepage/token?pr=${this.config.product}&fr=pc`;
    const tokenResponse = await request(tokenUrl, {
      method: "POST",
      headers: {
        "User-Agent": UA_CHROME,
        "Content-Type": this.platform === "uc" ? "application/json;charset=UTF-8" : "application/json",
        ...this.platform === "uc" ? { Origin: this.config.origin, Referer: this.config.referer } : {},
        ...this.cookie ? { Cookie: this.cookie } : {}
      },
      body: JSON.stringify(tokenBody)
    });
    this.absorb(tokenResponse.setCookies);
    const tokenJson = parseJson(tokenResponse, this.config.label);
    const tokenData = this.ensureOk(tokenJson, "\u5206\u4EAB\u89E3\u6790");
    const stoken = String(tokenData?.stoken ?? "");
    if (!stoken) {
      throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u8FD4\u56DE\u5206\u4EAB\u4EE4\u724C\uFF0C\u53EF\u80FD\u662F\u94FE\u63A5\u5931\u6548\u6216\u63D0\u53D6\u7801\u9519\u8BEF`);
    }
    const title = String(tokenData?.title ?? "");
    const items = await this.listShareFiles(shareId, stoken, parentId);
    return { title, stoken, items };
  }
  /**
   * 列分享内的某一层目录。
   *
   * 分享根目录的 fid 是 `0`，点进文件夹后要用它自己的 fid 作为 `pdir_fid`，
   * 否则永远只能看到第一层（分享是文件夹时尤其明显）。
   */
  async listShareFiles(shareId, stoken, parentId = "0") {
    const pdir = parentId || "0";
    const collect = (entries) => entries.map((entry) => ({
      id: String(entry.fid),
      name: String(entry.file_name),
      size: Number(entry.size ?? 0),
      isDir: Boolean(entry.dir),
      token: String(entry.share_fid_token ?? ""),
      shareId,
      shareToken: stoken,
      parentId: pdir
    }));
    const items = [];
    for (let page = 1; page <= 20; page += 1) {
      const detailUrl = this.platform === "uc" ? `${this.config.apiBase}/1/clouddrive/transfer_share/detail?` + buildQuery({
        pr: this.config.product,
        fr: "pc",
        entry: "ft",
        fetch_file_list: 1,
        pwd_id: shareId,
        stoken,
        pdir_fid: pdir,
        _page: page,
        _size: 100,
        _fetch_total: 1,
        _sort: "file_type:asc,file_name:asc"
      }) : `${this.config.apiBase}/1/clouddrive/share/sharepage/detail?` + buildQuery({
        pr: this.config.product,
        fr: "pc",
        pwd_id: shareId,
        stoken,
        pdir_fid: pdir,
        force: 0,
        _page: page,
        _size: 100
      });
      const detailHeaders = { "User-Agent": UA_CHROME };
      if (this.platform === "uc") {
        detailHeaders.Origin = "https://fast.uc.cn";
        detailHeaders.Referer = "https://fast.uc.cn/";
      }
      if (this.cookie) detailHeaders.Cookie = this.cookie;
      const detailResponse = await request(detailUrl, { headers: detailHeaders });
      this.absorb(detailResponse.setCookies);
      const detailData = this.ensureOk(
        parseJson(detailResponse, this.config.label),
        "\u8BFB\u53D6\u5206\u4EAB\u5217\u8868"
      );
      const list = detailData?.list ?? [];
      items.push(...collect(list));
      const total = Number(detailData?.metadata?._total ?? detailData?._total ?? 0);
      if (list.length < 100 || total > 0 && items.length >= total) break;
    }
    return items;
  }
  /** 个人网盘列目录 / 搜索。 */
  async listDir(parentId = "0", keyword = "") {
    if (!this.cookie) {
      throw new PluginError("NO_ACCOUNT", `\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u767B\u5F55${this.config.label}\u8D26\u53F7`);
    }
    const pdir = parentId || "0";
    const target = keyword ? `${this.config.apiBase}/1/clouddrive/file/search?` + buildQuery({ pr: this.config.product, fr: "pc", q: keyword, _page: 1, _size: 100 }) : `${this.config.apiBase}/1/clouddrive/file/sort?` + buildQuery({ pr: this.config.product, fr: "pc", pdir_fid: pdir, _page: 1, _size: 100, _fetch_total: 1 });
    const response = await request(target, {
      headers: { "User-Agent": UA_CHROME, Cookie: this.cookie }
    });
    this.absorb(response.setCookies);
    const raw = parseJson(response, this.config.label);
    const data = this.ensureOk(raw, "\u8BFB\u53D6\u76EE\u5F55");
    (0, import_plugin_sdk3.log)(
      `${this.config.label}\u5217\u76EE\u5F55 parent=${pdir} entries=${Array.isArray(data?.list) ? data.list.length : "n/a"} dataKeys=${data && typeof data === "object" ? Object.keys(data).join(",") : typeof data} total=${data?.metadata?._total ?? data?._total ?? "?"}`
    );
    return (data?.list ?? []).map((entry) => ({
      id: String(entry.fid),
      name: String(entry.file_name),
      size: Number(entry.size ?? 0),
      isDir: Boolean(entry.dir),
      parentId: pdir
    }));
  }
  /** 取下载直链；分享文件登录态下先静默转存再取链。 */
  async downloadUrl(item, options = {}) {
    const dlBase = `${this.config.apiBase}/1/clouddrive/file/download?` + buildQuery({ pr: this.config.product, fr: "pc", sys: "win32", ve: this.config.downloadVe });
    let targetFid = item.id;
    let cleanupTarget = "";
    let tempDirFid = "";
    if (item.shareId && item.shareToken) {
      if (!this.cookie) {
        if (this.platform === "uc") {
          throw new PluginError("NO_ACCOUNT", "\u4E0B\u8F7D UC \u5206\u4EAB\u6587\u4EF6\u8BF7\u5148\u767B\u5F55 UC \u7F51\u76D8\u8D26\u53F7");
        }
      } else {
        const temp = await this.ensureTempDir();
        tempDirFid = temp.subDirFid || temp.baseDirFid;
        targetFid = await this.saveShareFile(item, tempDirFid);
        cleanupTarget = tempDirFid;
      }
    }
    const guest = Boolean(item.shareId && item.shareToken && !this.cookie);
    const body = guest ? {
      fids: [targetFid],
      fids_token: [item.token ?? ""],
      pwd_id: item.shareId,
      stoken: item.shareToken,
      speedup_session: "",
      token: ""
    } : { fids: [targetFid] };
    const headers = {
      "Content-Type": "application/json",
      "User-Agent": this.config.downloadUA,
      Referer: this.config.referer,
      Origin: this.config.origin
    };
    if (this.cookie) headers.Cookie = this.cookie;
    else if (this.guestCookie) headers.Cookie = this.guestCookie;
    const response = await request(dlBase, { method: "POST", headers, body: JSON.stringify(body) });
    this.absorb(response.setCookies);
    const json = parseJson(response, this.config.label);
    const statusOk = json?.status === 0 || json?.status === 200;
    if (!statusOk || json?.code !== 0 || !json?.data?.length || !json.data[0]?.download_url) {
      const code = json?.code ?? json?.status;
      const hint2 = code === 23018 ? "\uFF08\u6E38\u5BA2\u5355\u6587\u4EF6\u4E0A\u9650\u7EA6 50MB\uFF0C\u8BF7\u767B\u5F55\u540E\u91CD\u8BD5\uFF09" : code === 31001 ? "\uFF08\u9700\u8981\u767B\u5F55\u8D26\u53F7\uFF09" : "";
      throw new PluginError("PAN_ERROR", `${this.config.label}\u53D6\u4E0B\u8F7D\u94FE\u63A5\u5931\u8D25\uFF08code=${code}\uFF09${hint2}`);
    }
    const downloadHeaders = {
      "User-Agent": this.config.downloadUA,
      Referer: this.config.referer
    };
    const cookieForDownload = this.cookie || this.guestCookie;
    if (cookieForDownload) downloadHeaders.Cookie = cookieForDownload;
    if (cleanupTarget && options.cleanup !== false) {
      void this.scheduleCleanup(cleanupTarget, Math.max(item.size, Number(json.data[0]?.size ?? 0)));
    }
    return {
      url: String(json.data[0].download_url),
      headers: downloadHeaders,
      refreshedCredential: this.cookie || void 0
    };
  }
  async ensureTempDir() {
    const listUrl = `${this.config.apiBase}/1/clouddrive/file/sort?` + buildQuery({
      pr: this.config.product,
      fr: "pc",
      pdir_fid: "0",
      _page: 1,
      _size: 100,
      _sort: "file_type:asc,updated_at:desc"
    });
    const listResponse = await request(listUrl, {
      headers: {
        Cookie: this.cookie,
        "User-Agent": this.config.downloadUA,
        Referer: this.config.referer
      }
    });
    const listData = this.ensureOk(parseJson(listResponse, this.config.label), "\u8BFB\u53D6\u76EE\u5F55");
    const existing = (listData?.list ?? []).find(
      (entry) => entry.dir === true && entry.file_name === TEMP_DIR_NAME
    );
    let baseDirFid = existing ? String(existing.fid) : "";
    if (!baseDirFid) {
      const created = await this.call("file", {
        pdir_fid: "0",
        file_name: TEMP_DIR_NAME,
        dir_path: "",
        dir_init_lock: false
      }, { ua: this.config.downloadUA, origin: true });
      baseDirFid = String(created?.fid ?? "");
    }
    if (!baseDirFid) return { baseDirFid: "0", subDirFid: "" };
    const sub = await this.call("file", {
      pdir_fid: baseDirFid,
      file_name: `tr_${Date.now()}`,
      dir_path: "",
      dir_init_lock: false
    }, { ua: this.config.downloadUA, origin: true });
    return { baseDirFid, subDirFid: String(sub?.fid ?? "") };
  }
  async saveShareFile(item, toDirFid) {
    const saved = await this.call("share/sharepage/save", {
      pwd_id: item.shareId,
      stoken: item.shareToken,
      pdir_fid: "0",
      to_pdir_fid: toDirFid,
      fid_list: [item.id],
      fid_token_list: [item.token ?? ""],
      scene: "link"
    }, { ua: this.config.downloadUA, origin: true });
    const taskId = String(saved?.task_id ?? "");
    if (!taskId) {
      throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u8FD4\u56DE\u8F6C\u5B58\u4EFB\u52A1`);
    }
    for (let attempt = 0; attempt < 15; attempt += 1) {
      await sleep(600);
      const taskUrl = `${this.config.apiBase}/1/clouddrive/task?` + buildQuery({ pr: this.config.product, fr: "pc", task_id: taskId, retry_index: 0 });
      const response = await request(taskUrl, {
        headers: {
          Cookie: this.cookie,
          "User-Agent": this.config.downloadUA,
          Referer: this.config.referer
        }
      });
      const data = this.ensureOk(parseJson(response, this.config.label), "\u67E5\u8BE2\u8F6C\u5B58\u8FDB\u5EA6");
      const finishedAt = Number(data?.finished_at ?? 0);
      const status = data?.status;
      const taskStatus = data?.task_status;
      if (status === 3 || taskStatus === 3) {
        throw new PluginError("PAN_ERROR", `${this.config.label}\u8F6C\u5B58\u5931\u8D25\uFF0C\u53EF\u80FD\u662F\u7A7A\u95F4\u4E0D\u8DB3\u6216\u6587\u4EF6\u53D7\u9650`);
      }
      const fid = data?.save_as?.save_as_top_fids?.[0];
      if ((finishedAt > 0 || status === 2 || taskStatus === 2) && fid) {
        return String(fid);
      }
    }
    throw new PluginError("PAN_ERROR", `${this.config.label}\u7B49\u5F85\u8F6C\u5B58\u5B8C\u6210\u8D85\u65F6`);
  }
  async scheduleCleanup(fid, size) {
    const seconds = Math.min(30 * 60, Math.max(90, Math.floor(size / (512 * 1024))));
    await sleep(seconds * 1e3).catch(() => {
    });
    try {
      await this.call(`file/delete?uc_param_str=`, {
        action_type: 2,
        filelist: [fid],
        exclude_fids: []
      }, { ua: this.config.downloadUA, origin: true });
    } catch {
    }
  }
  /** 上传：建任务 → 秒传登记 → 分片 PUT → OSS 合并 → finish。 */
  async upload(parentId, name, size, source, onProgress, signal) {
    if (!this.cookie) {
      throw new PluginError("NO_ACCOUNT", `\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u767B\u5F55${this.config.label}\u8D26\u53F7`);
    }
    if (size <= 0) throw new PluginError("EMPTY_FILE", `${this.config.label}\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6`);
    const mime = guessMime(name);
    const now = Date.now();
    const pre = await this.call("file/upload/pre", {
      ccp_hash_update: true,
      dir_name: "",
      file_name: name,
      format_type: mime,
      pdir_fid: parentId || "0",
      size,
      l_created_at: now,
      l_updated_at: now,
      same_path_reuse: false
    }, { ua: this.config.downloadUA, origin: true });
    const taskId = String(pre?.task_id ?? "");
    if (!taskId) throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u8FD4\u56DE\u4E0A\u4F20\u4EFB\u52A1`);
    const digests = await hashFile(source.path, source.local);
    const hashResult = await this.call("file/update/hash", {
      md5: digests.md5,
      sha1: digests.sha1,
      task_id: taskId
    }, { ua: this.config.downloadUA, origin: true });
    if (hashResult?.finish) {
      onProgress?.(size);
      return { instant: true };
    }
    const bucket = String(pre.bucket ?? "");
    const objectKey = String(pre.obj_key ?? "");
    const uploadId = String(pre.upload_id ?? "");
    if (!bucket || !objectKey || !uploadId) {
      throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u8FD4\u56DE\u5B8C\u6574\u4E0A\u4F20\u51ED\u636E`);
    }
    const uploadHost = (() => {
      const raw = this.ossOverride || String(pre.upload_url);
      try {
        return new URL(raw).host;
      } catch {
        return "";
      }
    })();
    if (!uploadHost) throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u8FD4\u56DE\u4E0A\u4F20\u670D\u52A1\u5668`);
    const bucketHost = uploadHost.startsWith(`${bucket}.`) ? uploadHost : `${bucket}.${uploadHost}`;
    const objectPath = objectKey.split("/").map((segment) => encodeURIComponent(segment)).join("/");
    const address = this.ossOverride ? `${this.ossOverride}/${bucket}/${objectPath}` : `https://${bucketHost}/${objectPath}`;
    const declared = Number(pre?.metadata?.part_size ?? 0);
    const partSize = declared > 0 ? declared : DEFAULT_PART_SIZE;
    const count = Math.max(1, Math.ceil(size / partSize));
    const authorize = async (meta) => {
      const result = await this.call("file/upload/auth", {
        auth_info: pre.auth_info,
        auth_meta: meta,
        task_id: taskId
      }, { ua: this.config.downloadUA, origin: true });
      const key = String(result?.auth_key ?? "");
      if (!key) throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u7B7E\u53D1\u4E0A\u4F20\u6388\u6743`);
      return key;
    };
    const etags = [];
    let sent = 0;
    for (let index = 0; index < count; index += 1) {
      if (signal?.aborted) throw new PluginError("CANCELLED", "\u5DF2\u53D6\u6D88\u4E0A\u4F20");
      const start = index * partSize;
      const stop = Math.min(size, start + partSize);
      const date2 = (/* @__PURE__ */ new Date()).toUTCString();
      const meta = `PUT

${mime}
${date2}
x-oss-date:${date2}
x-oss-user-agent:${OSS_AGENT}
/${bucket}/${objectKey}?partNumber=${index + 1}&uploadId=${uploadId}`;
      const authKey = await authorize(meta);
      const putUrl = `${address}?partNumber=${index + 1}&uploadId=${uploadId}`;
      const response = await sendRange(source, {
        url: putUrl,
        method: "PUT",
        headers: {
          Authorization: authKey,
          "Content-Type": mime,
          Referer: this.config.referer,
          "User-Agent": this.config.downloadUA,
          "x-oss-date": date2,
          "x-oss-user-agent": OSS_AGENT
        },
        start,
        stop
      });
      if (response.status < 200 || response.status >= 300) {
        throw new PluginError("UPLOAD_FAILED", `\u6587\u4EF6\u4E0A\u4F20\u5931\u8D25\uFF08HTTP ${response.status}\uFF09`);
      }
      const etag = response.header("etag");
      if (!etag) throw new PluginError("UPLOAD_FAILED", `${this.config.label}\u672A\u786E\u8BA4\u4E0A\u4F20\u5206\u6BB5`);
      etags.push(etag);
      sent = stop;
      onProgress?.(sent);
    }
    const xml = "<CompleteMultipartUpload>" + etags.map((etag, index) => `<Part><PartNumber>${index + 1}</PartNumber><ETag>${etag}</ETag></Part>`).join("") + "</CompleteMultipartUpload>";
    const contentMd5 = (0, import_node_crypto2.createHash)("md5").update(Buffer.from(xml, "utf8")).digest("base64");
    const callbackRaw = typeof pre.callback === "string" ? pre.callback : JSON.stringify(pre.callback ?? {});
    const callbackB64 = Buffer.from(callbackRaw, "utf8").toString("base64");
    const date = (/* @__PURE__ */ new Date()).toUTCString();
    const completeMeta = `POST
${contentMd5}
application/xml
${date}
x-oss-callback:${callbackB64}
x-oss-date:${date}
x-oss-user-agent:${OSS_AGENT}
/${bucket}/${objectKey}?uploadId=${uploadId}`;
    const completeAuth = await authorize(completeMeta);
    const completeResponse = await request(`${address}?uploadId=${uploadId}`, {
      method: "POST",
      headers: {
        Authorization: completeAuth,
        "Content-Type": "application/xml",
        "Content-MD5": contentMd5,
        "x-oss-callback": callbackB64,
        "x-oss-date": date,
        "x-oss-user-agent": OSS_AGENT,
        Referer: this.config.referer,
        "User-Agent": this.config.downloadUA
      },
      body: xml,
      timeoutMs: 12e4,
      signal
    });
    const completeText = completeResponse.body.toString("utf8");
    if (completeResponse.status < 200 || completeResponse.status >= 300 || xmlError(completeText)) {
      throw new PluginError("UPLOAD_FAILED", `\u5408\u5E76\u4E0A\u4F20\u5206\u6BB5\u5931\u8D25\uFF08HTTP ${completeResponse.status}\uFF09`);
    }
    await this.call("file/upload/finish", { obj_key: objectKey, task_id: taskId }, {
      ua: this.config.downloadUA,
      origin: true
    });
    onProgress?.(size);
    return { instant: false };
  }
  // ---------- 写操作 ----------
  requireLogin() {
    if (!this.cookie) {
      throw new PluginError("NO_ACCOUNT", `\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u767B\u5F55${this.config.label}\u8D26\u53F7`);
    }
  }
  /** 新建文件夹。夸克与 UC 都是同一个 `file` 端点建目录。 */
  async mkdir(parentId, name) {
    this.requireLogin();
    const data = await this.call(
      "file",
      {
        pdir_fid: parentId || "0",
        file_name: name,
        dir_path: "",
        dir_init_lock: false
      },
      { ua: this.config.downloadUA, write: true }
    );
    const fid = String(data?.fid ?? "");
    if (!fid) throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u8FD4\u56DE\u65B0\u5EFA\u76EE\u5F55\u7684 id`);
    return fid;
  }
  /** 重命名。只看 status，不要求响应里有 data。 */
  async rename(itemId, newName) {
    this.requireLogin();
    const response = await request(this.writeUrl("file/rename"), {
      method: "POST",
      headers: {
        Cookie: this.cookie,
        "User-Agent": this.config.downloadUA,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ fid: itemId, file_name: newName })
    });
    this.absorb(response.setCookies);
    const json = parseJson(response, this.config.label);
    if (json?.status !== 200) {
      throw new PluginError(
        "PAN_ERROR",
        `${this.config.label}\u91CD\u547D\u540D\u5931\u8D25\uFF08${json?.message ?? json?.status ?? response.status}\uFF09`
      );
    }
  }
  /** 移动：action_type=1 表示移动，返回异步任务 id。 */
  async move(itemIds, destParentId) {
    this.requireLogin();
    const data = await this.call(
      "file/move",
      {
        action_type: 1,
        to_pdir_fid: destParentId || "0",
        filelist: itemIds,
        exclude_fids: []
      },
      { ua: this.config.downloadUA, write: true }
    );
    await this.waitTask(String(data?.task_id ?? ""), "\u79FB\u52A8");
  }
  /** 删除：action_type=2 是删除，不可恢复。 */
  async remove(items) {
    this.requireLogin();
    const data = await this.call(
      "file/delete",
      { action_type: 2, filelist: items.map((item) => item.id), exclude_fids: [] },
      { ua: this.config.downloadUA, write: true }
    );
    await this.waitTask(String(data?.task_id ?? ""), "\u5220\u9664");
  }
  /**
   * 创建分享链接。
   *
   * 该接口是异步任务：先拿到 task_id，再轮询 task 直到出现 share_id，
   * 最后还要用 share/password 换出真正的分享链接。
   * `url_type` 1 表示无提取码、2 表示带提取码；
   * `expired_type` 1 永久 / 2 一天 / 3 七天 / 4 三十天，与平台 UI 的中性码一致。
   */
  async createShare(items, options = {}) {
    this.requireLogin();
    const expireDays = options.expireDays ?? 0;
    const expiredType = expireDays >= 30 ? 4 : expireDays >= 7 ? 3 : expireDays >= 1 ? 2 : 1;
    const passcode = options.passcode ?? "";
    const body = {
      fid_list: items.map((item) => item.id),
      title: options.title || "\u5206\u4EAB\u6587\u4EF6",
      url_type: passcode ? 2 : 1,
      expired_type: expiredType
    };
    if (this.platform === "uc") {
      body.public_search = passcode ? 0 : 1;
    } else {
      body.support_error_code = ["41060"];
    }
    if (passcode) body.passcode = passcode;
    const created = await this.call("share", body, { ua: this.config.downloadUA, write: true });
    const taskId = String(created?.task_id ?? "");
    if (!taskId) {
      throw new PluginError("PAN_ERROR", `${this.config.label}\u672A\u8FD4\u56DE\u521B\u5EFA\u5206\u4EAB\u4EFB\u52A1`);
    }
    const shareId = await this.pollShareId(taskId);
    if (!shareId) {
      throw new PluginError("PAN_ERROR", `${this.config.label}\u7B49\u5F85\u5206\u4EAB\u521B\u5EFA\u5B8C\u6210\u8D85\u65F6`);
    }
    let shareUrl = "";
    let realPasscode = passcode;
    try {
      const info = await this.call("share/password", { share_id: shareId }, { ua: this.config.downloadUA, write: true });
      shareUrl = String(info?.share_url ?? "");
      realPasscode = String(info?.passcode ?? passcode);
    } catch {
    }
    if (!shareUrl) {
      const base = this.platform === "uc" ? "https://drive.uc.cn/s/" : "https://pan.quark.cn/s/";
      shareUrl = `${base}${shareId}${realPasscode ? `?pwd=${encodeURIComponent(realPasscode)}` : ""}`;
    }
    return { shareId, url: shareUrl, passcode: realPasscode };
  }
  async pollShareId(taskId) {
    for (let attempt = 0; attempt < 15; attempt += 1) {
      await sleep(attempt === 0 ? 300 : 1e3);
      const url = `${this.config.apiBase}/1/clouddrive/task?` + buildQuery({ pr: this.config.product, fr: "pc", task_id: taskId, retry_index: 0 });
      const response = await request(url, {
        headers: {
          Cookie: this.cookie,
          "User-Agent": this.config.downloadUA,
          Referer: this.config.referer
        }
      });
      const data = this.ensureOk(parseJson(response, this.config.label), "\u67E5\u8BE2\u5206\u4EAB\u8FDB\u5EA6");
      const finished = Number(data?.finished_at ?? 0) > 0 || data?.status === 2;
      const shareId = String(data?.share_id ?? "");
      if (finished && shareId) return shareId;
    }
    return "";
  }
  /**
   * 把分享里的条目转存到指定目录。
   *
   * 与取链时的静默转存不同，这里保留转存出来的文件、不排清理任务。
   * 每条都要带自己的 `fid_token`，顺序必须与 `fid_list` 一一对应；
   * `pdir_fid` 是分享侧父目录，子目录里的文件要传它自己的 pdir_fid。
   */
  async transfer(shareId, stoken, items, targetParentId) {
    this.requireLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const saved = await this.call(
      "share/sharepage/save",
      {
        pwd_id: shareId,
        stoken,
        pdir_fid: items[0].parentId || "0",
        to_pdir_fid: targetParentId || "0",
        fid_list: items.map((item) => item.id),
        fid_token_list: items.map((item) => item.token ?? ""),
        scene: "link"
      },
      { ua: this.config.downloadUA, write: true }
    );
    await this.waitTask(String(saved?.task_id ?? ""), "\u8F6C\u5B58");
  }
  /** 轮询通用任务直到完成；失败与超时要能区分。 */
  async waitTask(taskId, action) {
    if (!taskId) return;
    for (let attempt = 0; attempt < 20; attempt += 1) {
      await sleep(attempt === 0 ? 300 : 800);
      const url = `${this.config.apiBase}/1/clouddrive/task?` + buildQuery({ pr: this.config.product, fr: "pc", task_id: taskId, retry_index: 0 });
      const response = await request(url, {
        headers: {
          Cookie: this.cookie,
          "User-Agent": this.config.downloadUA,
          Referer: this.config.referer
        }
      });
      const data = this.ensureOk(parseJson(response, this.config.label), `\u67E5\u8BE2${action}\u8FDB\u5EA6`);
      const status = data?.status ?? data?.task_status;
      if (status === 3) {
        throw new PluginError("PAN_ERROR", `${this.config.label}${action}\u5931\u8D25\uFF0C\u5E73\u53F0\u8FD4\u56DE\u5F02\u5E38\u72B6\u6001`);
      }
      const finished = Number(data?.finished_at ?? 0) > 0 || status === 2;
      if (finished) return;
    }
    throw new PluginError("PAN_ERROR", `${this.config.label}\u7B49\u5F85${action}\u5B8C\u6210\u8D85\u65F6`);
  }
};

// src/net/pan123.ts
init_http();
init_files();
init_exec();

// src/net/s3.ts
var import_node_crypto3 = require("node:crypto");
var import_node_fs2 = require("node:fs");
init_http();
init_exec();
init_errors();
var MIN_PART_SIZE = 8 * 1024 * 1024;
function sha256Hex(input) {
  return (0, import_node_crypto3.createHash)("sha256").update(input).digest("hex");
}
function hmac(key, data) {
  return (0, import_node_crypto3.createHmac)("sha256", key).update(data).digest();
}
function encodeSegment(value) {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}
function encodeKey(key) {
  return key.split("/").map(encodeSegment).join("/");
}
function stampNow() {
  const now = /* @__PURE__ */ new Date();
  const stamp = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}T${String(now.getUTCHours()).padStart(2, "0")}${String(now.getUTCMinutes()).padStart(2, "0")}${String(now.getUTCSeconds()).padStart(2, "0")}Z`;
  return { stamp, date: stamp.slice(0, 8) };
}
async function sha256FileRange(source, start, stop) {
  if (source.local) {
    return new Promise((resolve, reject) => {
      const hash = (0, import_node_crypto3.createHash)("sha256");
      const stream = (0, import_node_fs2.createReadStream)(source.path, { start, end: stop - 1 });
      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("end", () => resolve(hash.digest("hex")));
      stream.on("error", reject);
    });
  }
  const { hostCall: hostCall8 } = await Promise.resolve().then(() => __toESM(require_dist()));
  const quoted = `'${source.path.replace(/'/g, `'\\''`)}'`;
  const result = await hostCall8("host.bash", {
    command: `tail -c +${start + 1} -- ${quoted} | head -c ${stop - start} | sha256sum | cut -d' ' -f1`,
    timeout: 300
  });
  const value = result.output.trim().split(/\s+/)[0] ?? "";
  if (!/^[0-9a-f]{64}$/i.test(value)) {
    throw new PluginError("HASH_FAILED", "\u8FDC\u7AEF\u8BA1\u7B97\u5206\u7247\u6458\u8981\u5931\u8D25");
  }
  return value.toLowerCase();
}
function signRequest(options, input) {
  const { stamp, date } = stampNow();
  const origin = new URL(options.endpoint).origin;
  const host = new URL(origin).host;
  const query = (input.query ?? []).map(([key, value]) => [encodeSegment(key), encodeSegment(value)]).sort((a, b) => a[0] === b[0] ? a[1] < b[1] ? -1 : 1 : a[0] < b[0] ? -1 : 1);
  const canonicalQuery = query.map(([key, value]) => `${key}=${value}`).join("&");
  const headers = [["host", host]];
  if (options.securityToken) headers.push(["x-amz-security-token", options.securityToken]);
  headers.push(["x-amz-content-sha256", input.payloadHash]);
  headers.push(["x-amz-date", stamp]);
  if (input.contentType) headers.push(["content-type", input.contentType]);
  headers.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  const headerNames = headers.map(([key]) => key).join(";");
  const canonicalHeaders = headers.map(([key, value]) => `${key}:${value}
`).join("");
  const canonical = `${input.method}
${input.path}
${canonicalQuery}
${canonicalHeaders}
${headerNames}
${input.payloadHash}`;
  const scope = `${date}/${options.region}/s3/aws4_request`;
  const toSign = `AWS4-HMAC-SHA256
${stamp}
${scope}
${sha256Hex(canonical)}`;
  let signingKey = hmac(`AWS4${options.secretKey}`, date);
  signingKey = hmac(signingKey, options.region);
  signingKey = hmac(signingKey, "s3");
  signingKey = hmac(signingKey, "aws4_request");
  const signature = hmac(signingKey, toSign).toString("hex");
  const result = {
    "x-amz-content-sha256": input.payloadHash,
    "x-amz-date": stamp,
    Authorization: `AWS4-HMAC-SHA256 Credential=${options.accessKey}/${scope}, SignedHeaders=${headerNames}, Signature=${signature}`
  };
  if (options.securityToken) result["x-amz-security-token"] = options.securityToken;
  if (input.contentType) result["Content-Type"] = input.contentType;
  return result;
}
async function s3Multipart(options, source, onProgress, signal) {
  const origin = new URL(options.endpoint).origin;
  const basePath = `/${options.bucket}/${encodeKey(options.objectKey)}`;
  const partSize = Math.max(MIN_PART_SIZE, Math.ceil(source.size / 9e3));
  const send2 = async (method, path, query, payload, contentType, timeoutMs = 18e4) => {
    const headers = signRequest(options, {
      method,
      path,
      query,
      payloadHash: sha256Hex(payload),
      contentType
    });
    return request(origin + path + (query.length ? `?${query.map(([k, v]) => `${encodeSegment(k)}=${encodeSegment(v)}`).join("&")}` : ""), {
      method,
      headers,
      body: payload.length ? payload : void 0,
      timeoutMs,
      signal
    });
  };
  if (source.size <= partSize) {
    const headers = signRequest(options, {
      method: "PUT",
      path: basePath,
      query: [],
      payloadHash: await sha256FileRange(source, 0, source.size),
      contentType: source.mime
    });
    const response = await sendRange(source, {
      url: origin + basePath,
      method: "PUT",
      headers,
      start: 0,
      stop: source.size
    });
    if (response.status < 200 || response.status >= 300 || xmlError(response.body)) {
      throw new PluginError("UPLOAD_FAILED", `\u7F51\u76D8\u4E0A\u4F20\u670D\u52A1\u8FD4\u56DE\u9519\u8BEF\uFF08HTTP ${response.status}\uFF09`);
    }
    onProgress?.(source.size);
    return;
  }
  const initiated = await send2("POST", basePath, [["uploads", ""]], Buffer.alloc(0), "application/xml");
  if (initiated.status < 200 || initiated.status >= 300 || xmlError(initiated.body.toString("utf8"))) {
    throw new PluginError("UPLOAD_FAILED", `\u7F51\u76D8\u65E0\u6CD5\u521B\u5EFA\u5206\u6BB5\u4E0A\u4F20\uFF08HTTP ${initiated.status}\uFF09`);
  }
  const uploadId = xmlValue(initiated.body.toString("utf8"), "UploadId");
  if (!uploadId) throw new PluginError("UPLOAD_FAILED", "\u7F51\u76D8\u672A\u521B\u5EFA\u5206\u6BB5\u4E0A\u4F20\u4EFB\u52A1");
  const etags = [];
  let sent = 0;
  const count = Math.ceil(source.size / partSize);
  for (let index = 0; index < count; index += 1) {
    if (signal?.aborted) throw new PluginError("CANCELLED", "\u5DF2\u53D6\u6D88\u4E0A\u4F20");
    const start = index * partSize;
    const stop = Math.min(source.size, start + partSize);
    const query = [
      ["partNumber", String(index + 1)],
      ["uploadId", uploadId]
    ];
    const headers = signRequest(options, {
      method: "PUT",
      path: basePath,
      query,
      payloadHash: await sha256FileRange(source, start, stop),
      contentType: source.mime
    });
    const queryString = query.map(([key, value2]) => `${encodeSegment(key)}=${encodeSegment(value2)}`).join("&");
    const response = await sendRange(source, {
      url: `${origin}${basePath}?${queryString}`,
      method: "PUT",
      headers,
      start,
      stop
    });
    if (response.status < 200 || response.status >= 300) {
      throw new PluginError("UPLOAD_FAILED", `\u6587\u4EF6\u4E0A\u4F20\u5931\u8D25\uFF08HTTP ${response.status}\uFF09`);
    }
    const value = response.header("etag");
    if (!value) throw new PluginError("UPLOAD_FAILED", "\u7F51\u76D8\u672A\u786E\u8BA4\u4E0A\u4F20\u5206\u6BB5");
    etags.push(value);
    sent = stop;
    onProgress?.(sent);
  }
  const xml = "<CompleteMultipartUpload>" + etags.map((etag, index) => `<Part><PartNumber>${index + 1}</PartNumber><ETag>${etag}</ETag></Part>`).join("") + "</CompleteMultipartUpload>";
  const completed = await send2("POST", basePath, [["uploadId", uploadId]], Buffer.from(xml, "utf8"), "application/xml");
  const text3 = completed.body.toString("utf8");
  if (completed.status < 200 || completed.status >= 300 || xmlError(text3)) {
    throw new PluginError("UPLOAD_FAILED", `\u5408\u5E76\u4E0A\u4F20\u5206\u6BB5\u5931\u8D25\uFF08HTTP ${completed.status}\uFF09`);
  }
}

// src/net/pan123.ts
init_errors();
var HOST = "https://yun.123pan.cn";
var SIGN_TABLE = "adefghlmyijnopkqrstubcvwsz";
var SIGN_OFFSET = 57600;
var PART_SIZE = 16 * 1024 * 1024;
function makeSign(apiPath, timestamp = Math.floor(Date.now() / 1e3)) {
  const shifted = new Date((timestamp + SIGN_OFFSET) * 1e3);
  const digits = String(shifted.getUTCFullYear()).padStart(4, "0") + String(shifted.getUTCMonth() + 1).padStart(2, "0") + String(shifted.getUTCDate()).padStart(2, "0") + String(shifted.getUTCHours()).padStart(2, "0") + String(shifted.getUTCMinutes()).padStart(2, "0");
  const mapped = digits.split("").map((char) => SIGN_TABLE[Number(char)] ?? "").join("");
  const authKey = crc32Hex(mapped);
  const random = Math.floor(Math.random() * 1e7);
  const payload = `${timestamp}|${random}|${apiPath}|web|3|${authKey}`;
  return { authKey, authValue: `${timestamp}-${random}-${crc32Hex(payload)}` };
}
var Pan123Client = class {
  constructor(credential) {
    /** 仅测试用：把接口域名指向替身服务。 */
    this.host = HOST;
    this.token = credential;
    this.deviceUuid = Array.from(
      { length: 32 },
      () => "0123456789abcdef"[Math.floor(Math.random() * 16)]
    ).join("");
  }
  get updatedCredential() {
    return this.token;
  }
  /** @internal 仅测试使用。 */
  __setHost(host) {
    this.host = host;
  }
  headers(apiPath, withAuth = true) {
    const headers = {
      platform: "web",
      "app-version": "3",
      Origin: this.host,
      Referer: `${this.host}/`,
      "User-Agent": UA_CHROME
    };
    const { authKey, authValue } = makeSign(apiPath);
    headers["auth-key"] = authKey;
    headers["auth-value"] = authValue;
    if (withAuth && this.token) {
      headers.Authorization = this.token.startsWith("Bearer ") || /^bearer/i.test(this.token) ? this.token : `Bearer ${this.token}`;
    }
    return headers;
  }
  ensureOk(json, action) {
    const code = json?.code;
    if (code === 0 || code === 200) return json?.data;
    if (code === 401 || code === 20101) {
      throw new PluginError("NEED_LOGIN", `123 \u7F51\u76D8\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u586B\u5199\u4EE4\u724C\uFF08${json?.message ?? code}\uFF09`);
    }
    throw new PluginError("PAN_ERROR", `123 \u7F51\u76D8${action}\u5931\u8D25\uFF08code=${code} ${json?.message ?? ""}\uFF09`);
  }
  /** 校验登录态并取昵称：GET /b/api/user/info（带签名）。 */
  async verify() {
    if (!this.token) throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u586B\u5199 123 \u7F51\u76D8\u4EE4\u724C");
    const apiPath = "/b/api/user/info";
    const response = await request(`${this.host}${apiPath}`, { headers: this.headers(apiPath) });
    const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u6821\u9A8C\u767B\u5F55");
    return { nickname: String(data?.Nickname ?? "") };
  }
  /** 分享解析：无需登录，也不带签名。 */
  async resolveShare(shareId, password, parentId = "0") {
    const items = [];
    let next = "0";
    for (let page = 1; page <= 10; page += 1) {
      const query = buildQuery({
        limit: 100,
        next,
        orderBy: "file_name",
        orderDirection: "asc",
        shareKey: shareId,
        ParentFileId: Number.parseInt(parentId || "0", 10) || 0,
        Page: page,
        SharePwd: password || void 0
      });
      const response = await request(`${this.host}/b/api/share/get?${query}`, {
        headers: { "User-Agent": UA_123_DART }
      });
      const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u5206\u4EAB\u89E3\u6790");
      if (data?.Expired === true) {
        throw new PluginError("PAN_ERROR", "123 \u7F51\u76D8\u5206\u4EAB\u5DF2\u5931\u6548");
      }
      for (const entry of data?.InfoList ?? []) {
        items.push({
          id: String(entry.FileId),
          name: String(entry.FileName),
          size: Number(entry.Size ?? 0),
          isDir: Number(entry.Type) === 1,
          token: `${entry.S3KeyFlag ?? ""}|${entry.Etag ?? ""}`,
          shareId,
          parentId: "0"
        });
      }
      const cursor = data?.Next;
      if (cursor === void 0 || cursor === null || String(cursor) === "-1" || String(cursor) === "") break;
      next = String(cursor);
    }
    return { title: "", items };
  }
  /** 个人网盘列目录 / 搜索。 */
  async listDir(parentId = "0", keyword = "") {
    if (!this.token) throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199 123 \u7F51\u76D8\u4EE4\u724C");
    const apiPath = "/b/api/file/list/new";
    const pdir = parentId || "0";
    const items = [];
    let next = "0";
    for (let page = 1; page <= 10; page += 1) {
      const query = buildQuery({
        driveId: 0,
        limit: 100,
        next,
        orderBy: "file_name",
        orderDirection: "asc",
        parentFileId: pdir,
        trashed: "false",
        SearchData: keyword,
        Page: page
      });
      const response = await request(`${this.host}${apiPath}?${query}`, {
        headers: this.headers(apiPath)
      });
      const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u8BFB\u53D6\u76EE\u5F55");
      for (const entry of data?.InfoList ?? []) {
        items.push({
          id: String(entry.FileId),
          name: String(entry.FileName),
          size: Number(entry.Size ?? 0),
          isDir: Number(entry.Type) === 1,
          parentId: pdir,
          token: `${entry.S3KeyFlag ?? ""}|${entry.Etag ?? ""}`,
          modifyTime: entry.UpdateAt ? String(entry.UpdateAt) : void 0
        });
      }
      const cursor = data?.Next;
      if (keyword || cursor === void 0 || cursor === null || String(cursor) === "-1" || String(cursor) === "") break;
      next = String(cursor);
    }
    return items;
  }
  /** 取下载直链，并把 download-v2 的 base64 `params` 解出来。 */
  async downloadUrl(item) {
    const [s3KeyFlag, etag] = (item.token ?? "").split("|");
    const fileId = Number.parseInt(item.id, 10);
    const apiPath = item.shareId ? "/b/api/share/download/info" : "/api/file/download_info";
    const body = item.shareId ? {
      ShareKey: item.shareId,
      FileID: fileId,
      S3keyFlag: s3KeyFlag ?? "",
      Size: item.size,
      Etag: etag ?? ""
    } : {
      driveId: 0,
      etag: etag ?? "",
      fileId,
      s3keyFlag: s3KeyFlag ?? "",
      type: 0,
      fileName: item.name,
      size: item.size
    };
    const response = await request(`${this.host}${apiPath}`, {
      method: "POST",
      headers: {
        ...this.headers(apiPath, Boolean(this.token)),
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u83B7\u53D6\u4E0B\u8F7D\u94FE\u63A5");
    let url = String(data?.DownloadUrl ?? data?.DownloadURL ?? "");
    if (!url) throw new PluginError("PAN_ERROR", "123 \u7F51\u76D8\u672A\u8FD4\u56DE\u4E0B\u8F7D\u94FE\u63A5");
    if (url.toLowerCase().includes("download-v2")) {
      const params = new URL(url).searchParams.get("params");
      if (!params) throw new PluginError("PAN_ERROR", "123 \u7F51\u76D8\u4E0B\u8F7D\u94FE\u63A5\u7F3A\u5C11 params \u53C2\u6570");
      const decoded = Buffer.from(params, "base64").toString("utf8").trim();
      if (!/^https?:\/\//i.test(decoded)) throw new PluginError("PAN_ERROR", "123 \u7F51\u76D8\u4E0B\u8F7D\u94FE\u63A5\u89E3\u7801\u5931\u8D25");
      url = decoded;
    }
    for (let hop = 0; hop < 3 && url.includes("auto_redirect=0"); hop += 1) {
      const probe = await request(url, {
        headers: { Referer: "https://www.123pan.com/", "User-Agent": UA_123_DART }
      });
      const json = parseJson(probe, "123 \u7F51\u76D8\u8DF3\u8F6C");
      const next = String(json?.data?.redirect_url ?? "");
      if (!/^https?:\/\//i.test(next)) break;
      url = next;
    }
    return {
      url,
      headers: { Referer: "https://www.123pan.com/", "User-Agent": UA_123_DART }
    };
  }
  /**
   * 上传：upload_request → 预签名分片 → upload_complete。
   *
   * 123 的 `upload_request` 同时承担秒传判定；`Reuse=true` 时不传字节。
   */
  async upload(parentId, name, size, source, onProgress, signal) {
    if (!this.token) throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199 123 \u7F51\u76D8\u4EE4\u724C");
    if (size <= 0) throw new PluginError("EMPTY_FILE", "123 \u7F51\u76D8\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    const digests = await hashFile(source.path, source.local);
    const plan = await this.requestUpload({
      fileName: name,
      size,
      etag: digests.md5,
      parentFileId: Number.parseInt(parentId || "0", 10) || 0
    });
    if (plan.instant) return { fileId: plan.fileId, instant: true };
    if (!plan.presigned) {
      if (!plan.accessKeyId || !plan.secretAccessKey || !plan.endpoint) {
        throw new PluginError("UPLOAD_FAILED", "123 \u7F51\u76D8\u672A\u8FD4\u56DE\u4E0A\u4F20\u51ED\u636E\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      }
      await s3Multipart(
        {
          endpoint: plan.endpoint,
          bucket: plan.bucket,
          objectKey: plan.key,
          accessKey: plan.accessKeyId,
          secretKey: plan.secretAccessKey,
          securityToken: plan.sessionToken,
          region: "123pan"
        },
        { path: source.path, local: source.local, size, mime: guessMime(name) },
        onProgress,
        signal
      );
      const legacyPath = "/b/api/file/upload_complete";
      const legacy = await request(`${this.host}${legacyPath}`, {
        method: "POST",
        headers: { ...this.headers(legacyPath), "Content-Type": "application/json;charset=UTF-8" },
        body: JSON.stringify({ fileId: Number.parseInt(plan.fileId || "0", 10) || 0 })
      });
      this.ensureOk(parseJson(legacy, "123 \u7F51\u76D8"), "\u5408\u5E76\u4E0A\u4F20\u5206\u6BB5");
      return { fileId: plan.fileId, instant: false };
    }
    const count = Math.max(1, Math.ceil(size / PART_SIZE));
    let sent = 0;
    if (count === 1) {
      const url = await this.presignSingle(plan, 1);
      await this.putPart(source, url, 0, size, signal);
      sent = size;
      onProgress?.(sent);
    } else {
      for (let index = 0; index < count; index += 1) {
        if (signal?.aborted) throw new PluginError("CANCELLED", "\u5DF2\u53D6\u6D88\u4E0A\u4F20");
        const start = index * PART_SIZE;
        const stop = Math.min(size, start + PART_SIZE);
        const url = await this.presignPart(plan, index + 1);
        await this.putPart(source, url, start, stop, signal);
        sent = stop;
        onProgress?.(sent);
      }
    }
    const completePath = "/b/api/file/upload_complete/v2";
    const completeResponse = await request(`${this.host}${completePath}`, {
      method: "POST",
      headers: { ...this.headers(completePath), "Content-Type": "application/json;charset=UTF-8" },
      body: JSON.stringify({
        StorageNode: plan.storageNode,
        bucket: plan.bucket,
        key: plan.key,
        uploadId: plan.uploadId,
        fileId: Number.parseInt(plan.fileId || "0", 10) || 0,
        fileSize: size,
        isMultipart: count > 1
      })
    });
    const completeData = this.ensureOk(parseJson(completeResponse, "123 \u7F51\u76D8"), "\u5408\u5E76\u4E0A\u4F20\u5206\u6BB5");
    const fileId = String(completeData?.file_info?.FileId ?? completeData?.file_info?.fileId ?? plan.fileId);
    return { fileId: fileId === "0" ? void 0 : fileId, instant: false };
  }
  async requestUpload(input) {
    const apiPath = "/b/api/file/upload_request";
    const response = await request(`${this.host}${apiPath}`, {
      method: "POST",
      headers: { ...this.headers(apiPath), "Content-Type": "application/json;charset=UTF-8" },
      body: JSON.stringify({
        driveId: 0,
        duplicate: 1,
        etag: input.etag,
        fileName: input.fileName,
        parentFileId: input.parentFileId,
        size: input.size,
        type: 0
      })
    });
    const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u521B\u5EFA\u4E0A\u4F20\u4EFB\u52A1");
    const fileId = String(data?.Info?.FileId ?? data?.FileId ?? data?.fileId ?? "");
    const validFileId = fileId && fileId !== "0" ? fileId : "";
    if (!validFileId) throw new PluginError("PAN_ERROR", "123 \u7F51\u76D8\u672A\u8FD4\u56DE\u4E0A\u4F20\u6587\u4EF6\u6807\u8BC6");
    const instant = data?.Reuse === true;
    return {
      instant,
      fileId: validFileId,
      key: String(data?.Key ?? ""),
      bucket: String(data?.Bucket ?? ""),
      uploadId: String(data?.UploadId ?? ""),
      storageNode: data?.StorageNode ?? null,
      presigned: Boolean(data?.UploadId),
      accessKeyId: String(data?.AccessKeyId ?? ""),
      secretAccessKey: String(data?.SecretAccessKey ?? ""),
      sessionToken: String(data?.SessionToken ?? ""),
      endpoint: String(data?.EndPoint ?? "")
    };
  }
  async presignSingle(plan, partNumber) {
    const apiPath = "/b/api/file/s3_upload_object/auth";
    const response = await request(`${this.host}${apiPath}`, {
      method: "POST",
      headers: { ...this.headers(apiPath), "Content-Type": "application/json;charset=UTF-8" },
      body: JSON.stringify({
        StorageNode: plan.storageNode,
        bucket: plan.bucket,
        key: plan.key,
        uploadId: plan.uploadId,
        partNumberStart: partNumber,
        partNumberEnd: partNumber + 1
      })
    });
    const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u83B7\u53D6\u4E0A\u4F20\u5730\u5740");
    const url = data?.presignedUrls?.[String(partNumber)] ?? data?.presignedUrls?.[partNumber];
    if (!url) throw new PluginError("UPLOAD_FAILED", "123 \u7F51\u76D8\u672A\u8FD4\u56DE\u5206\u7247\u4E0A\u4F20\u5730\u5740");
    return String(url);
  }
  async presignPart(plan, partNumber) {
    const apiPath = "/b/api/file/s3_repare_upload_parts_batch";
    const response = await request(`${this.host}${apiPath}`, {
      method: "POST",
      headers: { ...this.headers(apiPath), "Content-Type": "application/json;charset=UTF-8" },
      body: JSON.stringify({
        StorageNode: plan.storageNode,
        bucket: plan.bucket,
        key: plan.key,
        uploadId: plan.uploadId,
        partNumberStart: partNumber,
        partNumberEnd: partNumber + 1
      })
    });
    const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u83B7\u53D6\u5206\u7247\u4E0A\u4F20\u5730\u5740");
    const url = data?.presignedUrls?.[String(partNumber)] ?? data?.presignedUrls?.[partNumber];
    if (!url) throw new PluginError("UPLOAD_FAILED", "123 \u7F51\u76D8\u672A\u8FD4\u56DE\u5206\u7247\u4E0A\u4F20\u5730\u5740");
    return String(url);
  }
  async putPart(source, url, start, stop, signal) {
    void signal;
    const response = await sendRange(source, { url, method: "PUT", headers: {}, start, stop });
    if (response.status < 200 || response.status >= 300) {
      throw new PluginError("UPLOAD_FAILED", `\u4E0A\u4F20\u5931\u8D25\uFF08HTTP ${response.status}\uFF09`);
    }
  }
  /**
   * 账号密码登录。
   *
   * 三点容易踩：登录走 user.123pan.cn（与个人盘 API 不同域）；成功判定是 `code == 200`；
   * 密码按原值提交（trim 会误伤密码里带空格的用户），只有账号才 trim。
   */
  async loginWithPassword(passport, password) {
    const account = passport.trim();
    if (!account || !password) {
      throw new PluginError("PARAM_INVALID", "\u8BF7\u8F93\u5165\u8D26\u53F7\u548C\u5BC6\u7801");
    }
    const response = await request("https://user.123pan.cn/api/user/sign_in", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        platform: "web",
        "app-version": "132",
        loginuuid: this.deviceUuid,
        Origin: "https://user.123pan.cn",
        Referer: "https://user.123pan.cn/",
        "User-Agent": UA_CHROME
      },
      body: JSON.stringify({ passport: account, password, remember: false })
    });
    const json = parseJson(response, "123 \u7F51\u76D8\u767B\u5F55");
    const code = Number(json?.code ?? -1);
    if (code !== 200) {
      throw new PluginError("LOGIN_FAILED", describeLoginFailure(response.status, code, String(json?.message ?? "")));
    }
    const token = String(json?.data?.token ?? "");
    if (!token) throw new PluginError("LOGIN_FAILED", "123 \u7F51\u76D8\u767B\u5F55\u672A\u8FD4\u56DE\u4EE4\u724C");
    this.token = token;
    const nickname = await this.fetchNickname();
    return { token, nickname };
  }
  /** 成功登录后取昵称与空间；取不到不影响登录本身。 */
  async fetchNickname() {
    try {
      const apiPath = "/b/api/user/info";
      const response = await request(`${this.host}${apiPath}`, { headers: this.headers(apiPath) });
      const json = parseJson(response, "123 \u7F51\u76D8");
      return String(json?.data?.Nickname ?? "");
    } catch {
      return "";
    }
  }
  // ---------- 写操作 ----------
  requireLogin() {
    if (!this.token) throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199 123 \u7F51\u76D8\u4EE4\u724C");
  }
  async post(apiPath, body, action) {
    const response = await request(`${this.host}${apiPath}`, {
      method: "POST",
      headers: { ...this.headers(apiPath), "Content-Type": "application/json;charset=UTF-8" },
      body: JSON.stringify(body)
    });
    return this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), action);
  }
  /** 新建文件夹：123 没有独立建目录端点，复用上传预创建的 `type=1`。 */
  async mkdir(parentId, name) {
    this.requireLogin();
    const data = await this.post(
      "/b/api/file/upload_request",
      {
        driveId: 0,
        parentFileId: Number.parseInt(parentId || "0", 10) || 0,
        fileName: name,
        size: 0,
        type: 1,
        etag: "",
        duplicate: 1,
        NotReuse: true,
        RequestSource: null
      },
      "\u521B\u5EFA\u6587\u4EF6\u5939"
    );
    return String(data?.Info?.FileId ?? data?.FileId ?? data?.fileId ?? "");
  }
  /** 重命名。 */
  async rename(itemId, newName) {
    this.requireLogin();
    await this.post(
      "/b/api/file/rename",
      {
        driveId: 0,
        fileId: Number.parseInt(itemId, 10) || 0,
        fileName: newName,
        duplicate: 1,
        event: "fileRename",
        operatePlace: "right",
        RequestSource: null
      },
      "\u91CD\u547D\u540D"
    );
  }
  /** 移动。 */
  async move(itemIds, destParentId) {
    this.requireLogin();
    await this.post(
      "/b/api/file/mod_pid",
      {
        fileIdList: itemIds.map((id) => ({ FileId: Number.parseInt(id, 10) || 0 })),
        parentFileId: Number.parseInt(destParentId || "0", 10) || 0,
        event: "fileMove",
        operatePlace: 1,
        RequestSource: null
      },
      "\u79FB\u52A8"
    );
  }
  /**
   * 删除：进回收站而不是直接抹除。
   * `fileTrashInfoList` 每项要求完整的文件元数据，缺 S3KeyFlag/Etag 会被拒。
   */
  async remove(items) {
    this.requireLogin();
    await this.post(
      "/b/api/file/trash",
      {
        driveId: 0,
        fileTrashInfoList: items.map((item) => {
          const [s3KeyFlag, etag] = (item.token ?? "").split("|");
          return {
            FileId: Number.parseInt(item.id, 10) || 0,
            FileName: item.name,
            Type: item.isDir ? 1 : 0,
            Size: item.size,
            S3KeyFlag: s3KeyFlag ?? "",
            Etag: etag ?? ""
          };
        }),
        operation: true,
        event: "intoRecycle",
        operatePlace: 1,
        safeBox: false
      },
      "\u5220\u9664"
    );
  }
  /**
   * 创建分享。`expiration` 是 ISO 绝对时间，不是天数。
   * 单个文件时 `fileIdList` 是标量，多个时才是数组——平台两种形态都见过，按数量区分。
   */
  async createShare(items, options = {}) {
    this.requireLogin();
    const days = options.expireDays ?? 0;
    const expiration = days > 0 ? isoAt(days) : "2099-12-12T08:00:00+08:00";
    const passcode = options.passcode ?? "";
    const itemIds = items.map((item) => item.id);
    const numeric = itemIds.map((id) => Number.parseInt(id, 10) || 0);
    const data = await this.post(
      "/b/api/share/create",
      {
        driveId: 0,
        expiration,
        fileIdList: numeric.length === 1 ? numeric[0] : numeric,
        shareName: options.title || "\u5206\u4EAB\u6587\u4EF6",
        event: "shareCreate",
        fileNum: itemIds.length,
        shareModality: 4,
        trafficLimitSwitch: 1,
        trafficLimit: 0,
        trafficSwitch: 1,
        fillPwdSwitch: 0,
        ...passcode ? { sharePwd: passcode } : {}
      },
      "\u521B\u5EFA\u5206\u4EAB"
    );
    const shareKey = String(data?.ShareKey ?? "");
    if (!shareKey) throw new PluginError("PAN_ERROR", "123 \u7F51\u76D8\u672A\u8FD4\u56DE ShareKey");
    const list = data?.shareLinkList?.list?.[0] ?? data?.shareLinkList?.standBy ?? "";
    return {
      shareId: shareKey,
      url: String(list) || `https://www.123pan.com/s/${shareKey}`,
      passcode
    };
  }
  /**
   * 转存分享到自己网盘。
   *
   * 走的是 mshare 子域的 copy/save：子域数字取自条目 S3KeyFlag 的 `-` 前缀，
   * 不是分享码，也不走本客户端的 auth-key 签名体系。语义是分享转存，不是网盘内复制。
   */
  async transfer(shareId, password, items, targetParentId) {
    this.requireLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const hostOf = (id) => {
      const s3KeyFlag = id.split("|")[0] ?? "";
      const sub = s3KeyFlag.split("-")[0] ?? "";
      if (!sub) {
        throw new PluginError("PAN_ERROR", "\u65E0\u6CD5\u8BC6\u522B\u5206\u4EAB ID\uFF08\u6761\u76EE\u7F3A\u5C11 S3KeyFlag\uFF09");
      }
      return `https://${sub}.mshare.123pan.cn`;
    };
    const host = hostOf(items[0].token ?? "");
    const toParent = Number.parseInt(targetParentId || "0", 10) || 0;
    const fileList = items.map((item) => {
      const [s3KeyFlag, etag, storageNode] = (item.token ?? "").split("|");
      const fileId = Number.parseInt(item.id, 10) || 0;
      return {
        fileID: fileId,
        fileId,
        size: item.size,
        etag: etag ?? "",
        type: item.isDir ? 1 : 0,
        parentFileID: toParent,
        parentFileId: toParent,
        fileName: item.name,
        driveID: 0,
        driveId: 0,
        s3keyFlag: s3KeyFlag ?? "",
        S3KeyFlag: s3KeyFlag ?? "",
        StorageNode: storageNode ?? ""
      };
    });
    const auth = this.token.startsWith("Bearer ") ? this.token : `Bearer ${this.token}`;
    const savePath = "/b/api/restful/goapi/v1/file/copy/save";
    const response = await request(`${host}${savePath}`, {
      method: "POST",
      headers: {
        Authorization: auth,
        loginuuid: this.deviceUuid,
        platform: "web",
        "Content-Type": "application/json;charset=UTF-8",
        "User-Agent": UA_123_DART
      },
      body: JSON.stringify({
        fileList,
        shareKey: shareId,
        // 无提取码也必须发空串，不能省略也不能用 null。
        sharePwd: password || "",
        currentLevel: 1,
        superAdmin: null
      })
    });
    const data = this.ensureOk(parseJson(response, "123 \u7F51\u76D8"), "\u8F6C\u5B58");
    const taskId = String(data?.taskID ?? data?.taskId ?? "");
    if (!taskId) return;
    for (let attempt = 0; attempt < 15; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 1e3));
      const poll = await request(
        `${host}/b/api/restful/goapi/v1/file/copy/save/get?taskID=${encodeURIComponent(taskId)}`,
        {
          headers: {
            Authorization: auth,
            loginuuid: this.deviceUuid,
            platform: "web",
            "User-Agent": UA_123_DART
          }
        }
      );
      const json = parseJson(poll, "123 \u7F51\u76D8");
      const code = Number(json?.code ?? -1);
      if (code !== 0) {
        const message = String(json?.message ?? "");
        if (message) throw new PluginError("PAN_ERROR", `123 \u7F51\u76D8\u8F6C\u5B58\u5931\u8D25\uFF1A${message}`);
        continue;
      }
      const result = json?.data;
      if (!result) continue;
      const status = Number(result.status ?? -1);
      const state = String(result.state ?? "").toLowerCase();
      const done = result.finished === true || status === 2 || status === 3 || ["success", "done", "2"].includes(state) || result.fileId !== void 0 || result.FileId !== void 0 || result.newFileId !== void 0;
      if (done) return;
    }
    throw new PluginError("PAN_ERROR", "123 \u7F51\u76D8\u7B49\u5F85\u8F6C\u5B58\u5B8C\u6210\u8D85\u65F6");
  }
};
function isoAt(days) {
  const target = new Date(Date.now() + days * 24 * 60 * 60 * 1e3);
  const pad = (value) => String(value).padStart(2, "0");
  const offsetMinutes = -target.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  return `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T${pad(target.getHours())}:${pad(target.getMinutes())}:${pad(target.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}
function describeLoginFailure(httpStatus, code, serverMessage) {
  const text3 = serverMessage.toLowerCase();
  if (httpStatus === 429 || code === 429 || /频繁|频率|次数|稍后/.test(text3)) {
    return "123 \u767B\u5F55\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
  }
  if (httpStatus >= 300 && httpStatus < 400) {
    return "123 \u767B\u5F55\u63A5\u53E3\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
  }
  if (httpStatus >= 500) {
    return "123 \u767B\u5F55\u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
  }
  if (/验证码|滑块|安全验证|验证失败|captcha|verify/.test(text3)) {
    return "123 \u8981\u6C42\u989D\u5916\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u6539\u7528\u7C98\u8D34\u4EE4\u724C\u7684\u65B9\u5F0F\u767B\u5F55";
  }
  if (/冻结|封禁|限制/.test(text3)) {
    return "123 \u8D26\u53F7\u6682\u65F6\u4E0D\u53EF\u767B\u5F55\uFF0C\u8BF7\u5148\u5728\u5B98\u65B9\u5BA2\u6237\u7AEF\u68C0\u67E5\u8D26\u53F7\u72B6\u6001";
  }
  return "123 \u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8D26\u53F7\u548C\u5BC6\u7801\u540E\u91CD\u8BD5";
}

// src/net/baidu.ts
var import_node_crypto4 = require("node:crypto");
init_http();
init_files();
init_exec();
init_errors();
var APP_ID = "250528";
var APP_VERSION = "13.15.4";
var SAPI_KEY = "0c2d71b9d3aee3947c59a7480df05e85";
var TEMP_DIR = "/YunGet_Temp";
var BLOCK_SIZE = 4 * 1024 * 1024;
var ERRNO_HINT = {
  "-6": "\u767B\u5F55\u5DF2\u5931\u6548",
  "-12": "\u63D0\u53D6\u7801\u9519\u8BEF",
  "12": "\u6279\u91CF\u8F6C\u5B58\u53D7\u9650\u6216\u76EE\u6807\u4F4D\u7F6E\u5DF2\u5B58\u5728\u540C\u540D\u6587\u4EF6",
  "8888": "\u63A5\u53E3\u89E6\u53D1\u6821\u9A8C\u9650\u5236",
  "9013": "\u8D26\u53F7\u98CE\u63A7\uFF0C\u5EFA\u8BAE\u7A0D\u540E\u91CD\u8BD5",
  "31023": "\u53C2\u6570\u6821\u9A8C\u5931\u8D25",
  "31066": "\u6587\u4EF6\u4E0D\u5B58\u5728\u6216\u5206\u4EAB\u5DF2\u5931\u6548"
};
function errnoHint(code) {
  return ERRNO_HINT[String(code)] ?? "\u672A\u77E5\u9519\u8BEF";
}
function md5Hex(input) {
  return (0, import_node_crypto4.createHash)("md5").update(input).digest("hex");
}
function sha1Hex(input) {
  return (0, import_node_crypto4.createHash)("sha1").update(input).digest("hex");
}
function rc4(key, data) {
  const state = new Uint8Array(256);
  for (let i2 = 0; i2 < 256; i2 += 1) state[i2] = i2;
  const keyBytes = Buffer.from(key, "utf8");
  let j = 0;
  for (let i2 = 0; i2 < 256; i2 += 1) {
    j = j + state[i2] + keyBytes[i2 % keyBytes.length] & 255;
    const tmp = state[i2];
    state[i2] = state[j];
    state[j] = tmp;
  }
  const out = Buffer.alloc(data.length);
  let i = 0;
  j = 0;
  for (let n = 0; n < data.length; n += 1) {
    i = i + 1 & 255;
    j = j + state[i] & 255;
    const tmp = state[i];
    state[i] = state[j];
    state[j] = tmp;
    out[n] = data[n] ^ state[state[i] + state[j] & 255];
  }
  return out;
}
function isAllowedDownloadUrl(value) {
  if (!value) return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.username || url.password || url.hash) return false;
  const host = url.hostname.toLowerCase();
  return ["baidu.com", "baidupcs.com", "baidubce.com"].some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`)
  );
}
var HOSTS = {
  pan: "https://pan.baidu.com",
  pcs: "https://d.pcs.baidu.com",
  passport: "https://passport.baidu.com",
  /** 重命名接口只在 yun.baidu.com 上可用。 */
  yun: "https://yun.baidu.com"
};
function randomPasscode() {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}
var BaiduClient = class {
  constructor(credential) {
    this.hosts = { ...HOSTS };
    /** 上传节点由接口下发，测试时把它改写到替身服务上。 */
    this.uploadBase = "";
    this.cookie = credential;
  }
  /** @internal 仅测试使用。 */
  __setHost(pan, pcs) {
    this.hosts = { pan, pcs, passport: this.hosts.passport, yun: pan };
    this.uploadBase = pcs;
  }
  get updatedCredential() {
    return this.cookie;
  }
  get bduss() {
    return readCookie(this.cookie, "bduss");
  }
  ensureLogin() {
    if (!this.bduss) {
      throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199\u767E\u5EA6\u7F51\u76D8 BDUSS");
    }
  }
  appParams(bdstoken) {
    const devId = `${md5Hex(`yunx|${this.bduss}`).toUpperCase()}|0`;
    return {
      devuid: devId,
      cuid: devId,
      freeisp: "0",
      queryfree: "2",
      apn_id: "0_0",
      app_id: APP_ID,
      clienttype: "1",
      version: APP_VERSION,
      channel: "",
      bdstoken
    };
  }
  async appGet(endpoint, params, allowMissingStatus = false) {
    const url = `${endpoint}?${sortedForm(params)}`;
    const response = await request(url, {
      headers: { Cookie: this.cookie, "User-Agent": UA_BAIDU_APP }
    });
    if (response.status === 401) {
      throw new PluginError("NEED_LOGIN", "\u767E\u5EA6\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u586B\u5199 BDUSS");
    }
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    const errno = Number(json?.errno ?? json?.error_code ?? Number.NaN);
    if (Number.isFinite(errno) && errno !== 0) {
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u63A5\u53E3\u5931\u8D25\uFF08errno=${errno} ${errnoHint(errno)}\uFF09`);
    }
    if (!allowMissingStatus && json?.errno === void 0 && json?.error_code === void 0) {
      throw new PluginError("PAN_ERROR", "\u767E\u5EA6\u63A5\u53E3\u54CD\u5E94\u7F3A\u5C11\u72B6\u6001\u7801");
    }
    return json;
  }
  /** 校验登录态：GET /api/quota。 */
  async verify() {
    this.ensureLogin();
    const response = await request(
      `${this.hosts.pan}/api/quota?checkfree=1&checkexpire=1`,
      { headers: { Cookie: this.cookie, "User-Agent": UA_CHROME, Referer: "https://pan.baidu.com/disk/main" } }
    );
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(json?.errno ?? -1) !== 0) {
      const code = Number(json?.errno);
      throw new PluginError("NEED_LOGIN", `\u767E\u5EA6\u767B\u5F55\u6001\u65E0\u6548\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
    return { nickname: "" };
  }
  /** 分享解析：校验提取码 → 逐页拉列表。 */
  async resolveShare(shareId, password, parentId = "/") {
    let sekey = "";
    const referer = `https://pan.baidu.com/s/1${shareId}`;
    if (password) {
      const response = await request(`${this.hosts.pan}/share/verify?surl=${encodeURIComponent(shareId)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": UA_CHROME,
          Referer: referer,
          ...this.cookie ? { Cookie: this.cookie } : {}
        },
        body: `pwd=${encodeURIComponent(password)}&vcode_str=&vcode=`
      });
      const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
      if (Number(json?.errno ?? 0) !== 0) {
        const code = Number(json?.errno);
        throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u63D0\u53D6\u7801\u6821\u9A8C\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
      }
      sekey = String(json?.randsk ?? "");
    }
    const authCookie = sekey ? replaceCookie(this.cookie, "BDCLND", sekey) : this.cookie;
    const items = [];
    let uk = "";
    let realShareId = shareId;
    for (let page = 1; page <= 20; page += 1) {
      const query = buildQuery({
        method: "list",
        shorturl: shareId,
        page,
        num: 100,
        root: 1,
        dir: parentId || "/",
        sekey: sekey || void 0
      });
      const response = await request(`${this.hosts.pan}/rest/2.0/xpan/share?${query}`, {
        headers: {
          "User-Agent": UA_CHROME,
          Referer: referer,
          ...authCookie ? { Cookie: authCookie } : {}
        }
      });
      const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
      if (Number(json?.errno ?? 0) !== 0) {
        const code = Number(json?.errno);
        throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u5206\u4EAB\u89E3\u6790\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
      }
      realShareId = String(json?.share_id ?? realShareId);
      uk = uk || String(json?.uk ?? "");
      const list = json?.list ?? [];
      for (const entry of list) {
        const fsId = String(entry.fs_id);
        items.push({
          id: fsId,
          name: String(entry.server_filename),
          size: Number(entry.size ?? 0),
          isDir: String(entry.isdir) === "1",
          path: String(entry.path ?? ""),
          token: fsId,
          shareId: realShareId,
          shareToken: sekey,
          userId: uk
        });
      }
      if (list.length < 100) break;
    }
    return { title: "", items };
  }
  /** 个人网盘列目录 / 搜索。 */
  async listDir(parentId = "/", keyword = "") {
    this.ensureLogin();
    const dir = parentId || "/";
    const items = [];
    for (let page = 1; page <= 20; page += 1) {
      const url = keyword ? `${this.hosts.pan}/rest/2.0/xpan/file?` + buildQuery({ method: "search", recursion: 1, key: keyword, page, num: 100 }) : `${this.hosts.pan}/api/list?` + buildQuery({
        channel: "chunlei",
        clienttype: 0,
        app_id: APP_ID,
        order: "time",
        desc: 1,
        showempty: 0,
        web: 1,
        page,
        num: 100,
        dir
      });
      const response = await request(url, {
        headers: {
          Cookie: this.cookie,
          "User-Agent": UA_CHROME,
          Referer: "https://pan.baidu.com/disk/main"
        }
      });
      const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
      if (Number(json?.errno ?? 0) !== 0) {
        const code = Number(json?.errno);
        throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u76EE\u5F55\u52A0\u8F7D\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
      }
      const list = json?.list ?? [];
      for (const entry of list) {
        items.push({
          id: String(entry.fs_id),
          name: String(entry.server_filename),
          size: Number(entry.size ?? 0),
          isDir: String(entry.isdir) === "1",
          path: String(entry.path ?? ""),
          parentId: dir
        });
      }
      if (list.length < 100 || keyword) break;
    }
    return items;
  }
  async bdstoken() {
    const url = `${this.hosts.pan}/api/gettemplatevariable?clienttype=0&app_id=250528&web=1&fields=` + encodeURIComponent('["bdstoken"]');
    try {
      const response = await request(url, {
        headers: { Cookie: this.cookie, "User-Agent": UA_CHROME }
      });
      const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
      const token = String(json?.result?.bdstoken ?? "");
      if (token) return token;
    } catch {
    }
    const fallback = readCookie(this.cookie, "bdstoken");
    if (fallback) return fallback;
    throw new PluginError("PAN_ERROR", "\u83B7\u53D6\u767E\u5EA6 bdstoken \u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
  }
  async ensureTempDir(token) {
    const listUrl = `${this.hosts.pan}/api/list?` + buildQuery({
      channel: "chunlei",
      clienttype: 0,
      app_id: APP_ID,
      order: "time",
      desc: 1,
      showempty: 0,
      web: 1,
      page: 1,
      num: 100,
      dir: "/"
    });
    const response = await request(listUrl, {
      headers: {
        Cookie: this.cookie,
        "User-Agent": UA_CHROME,
        Referer: "https://pan.baidu.com/disk/main"
      }
    });
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    const exists = (json?.list ?? []).some(
      (entry) => String(entry.isdir) === "1" && entry.path === TEMP_DIR
    );
    if (exists) return TEMP_DIR;
    const createResponse = await request(
      `${this.hosts.pan}/api/create?a=commit&channel=chunlei&web=1&app_id=${APP_ID}&clienttype=0&bdstoken=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: {
          Cookie: this.cookie,
          "User-Agent": UA_BAIDU_APP,
          Referer: "https://yun.baidu.com/disk/main",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        },
        body: `path=${encodeURIComponent(TEMP_DIR)}&isdir=1&size&block_list=%5B%5D&method=post&dataType=json`
      }
    );
    const createJson = parseJson(createResponse, "\u767E\u5EA6\u7F51\u76D8");
    return Number(createJson?.errno ?? 0) === 0 ? TEMP_DIR : "/";
  }
  async transferShare(item, toDir, token) {
    const fsId = item.token || item.id;
    if (!fsId || !item.userId) {
      throw new PluginError("PAN_ERROR", "\u767E\u5EA6\u5206\u4EAB\u9879\u7F3A\u5C11\u8F6C\u5B58\u6240\u9700\u7684 share_id / uk / fs_id");
    }
    const params = {
      shareid: item.shareId ?? "",
      from: item.userId,
      channel: "chunlei",
      ondup: "newcopy",
      web: 1,
      app_id: APP_ID,
      bdstoken: token
    };
    if (item.shareToken) params.sekey = item.shareToken;
    const url = `${this.hosts.pan}/share/transfer?${buildQuery(params)}`;
    const cookie = item.shareToken ? replaceCookie(this.cookie, "BDCLND", item.shareToken) : this.cookie;
    const response = await request(url, {
      method: "POST",
      headers: {
        Cookie: cookie,
        "User-Agent": UA_CHROME,
        Origin: "https://pan.baidu.com",
        Referer: "https://pan.baidu.com/s/",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
      },
      body: `fsidlist=${encodeURIComponent(JSON.stringify([fsId]))}&path=${encodeURIComponent(toDir)}`
    });
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(json?.errno ?? 0) !== 0) {
      const code = Number(json?.errno);
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u8F6C\u5B58\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
    const extra = json?.extra?.list?.[0];
    const newPath = String(extra?.to ?? `${toDir.replace(/\/+$/, "")}/${item.name}`);
    return { fsId: String(extra?.to_fs_id ?? fsId), path: newPath };
  }
  async sapiExtra(devId, base, vipType) {
    const form = {
      bduss: this.bduss,
      client: "android",
      tpl: "netdisk",
      appid: "1",
      app_version: APP_VERSION,
      sdk_version: "9.0.0.0.3",
      sdkversion: "9.0.0.0.3",
      clientid: devId,
      cuid: devId
    };
    const sig = md5Hex(`${sortedForm(form)}&sign_key=${SAPI_KEY}`);
    form.sig = sig;
    const response = await request(`${this.hosts.passport}/v2/sapi/center/getuinfo`, {
      method: "POST",
      headers: {
        Cookie: this.cookie,
        "User-Agent": UA_BAIDU_SAPI,
        "Content-Type": "application/x-www-form-urlencoded; charset=utf-8"
      },
      body: sortedForm(form)
    });
    const json = parseJson(response, "\u767E\u5EA6\u8D26\u53F7");
    const uid = String(json?.uid ?? json?.userid ?? "");
    if (!uid) return null;
    const reportParams = {
      ...base,
      channel: "android_16_piano_bd-netdisk_1",
      action: "ANDROID_ACTIVE_FRONTDESK",
      timestamp: String(Date.now()),
      ...vipType ? { vip: vipType } : {}
    };
    const report = await this.appGet(`${this.hosts.pan}/api/report/user`, reportParams, true);
    const uinfo = String(report?.uinfo ?? "");
    if (!uinfo) return null;
    const secret = rc4(uid, Buffer.from(uinfo, "base64")).toString("utf8");
    const stamp = String(Math.floor(Date.now() / 1e3));
    const rand = sha1Hex(`${sha1Hex(this.bduss)}${uid}${secret}${stamp}${devId}`);
    return {
      channel: "android_16_piano_bd-netdisk_1",
      time: stamp,
      rand,
      use: "1",
      ...vipType ? { vip: vipType } : {}
    };
  }
  /** 取下载直链；分享文件会先转存并按体积延迟清理。 */
  async downloadUrl(item) {
    this.ensureLogin();
    let target = { ...item };
    let cleanupPath = "";
    let cleanupToken = "";
    if (item.shareId) {
      const token = await this.bdstoken();
      const tempDir = await this.ensureTempDir(token);
      const transferred = await this.transferShare(item, tempDir, token);
      target = { ...item, id: transferred.fsId, path: transferred.path, shareId: void 0 };
      cleanupPath = transferred.path;
      cleanupToken = token;
    }
    const devId = `${md5Hex(`yunx|${this.bduss}`).toUpperCase()}|0`;
    const appToken = md5Hex(this.bduss);
    const base = this.appParams(appToken);
    let vipType = "";
    try {
      const member = await this.appGet(`${this.hosts.pan}/rest/2.0/xpan/nas`, {
        ...base,
        method: "uinfo"
      });
      const value = String(member?.vip_type ?? "");
      if (value === "0" || value === "1" || value === "2") vipType = value;
    } catch {
    }
    const locate = async (extra) => {
      const json = await this.appGet(
        `${this.hosts.pcs}/rest/2.0/pcs/file`,
        {
          ...base,
          method: "locatedownload",
          ver: "2.0",
          check_blue: "1",
          esl: "1",
          dtype: "0",
          ehps: "1",
          path: target.path ?? "",
          ...extra
        },
        true
      );
      const urls = Array.isArray(json?.urls) ? json.urls : [];
      let fallback = "";
      for (const entry of urls) {
        if (entry?.encrypt !== void 0 && String(entry.encrypt) !== "0") continue;
        const url = String(entry?.url ?? "");
        if (!isAllowedDownloadUrl(url)) continue;
        if (url.startsWith("https://")) return url;
        if (!fallback) fallback = url;
      }
      return fallback || null;
    };
    const headers = {
      "User-Agent": UA_BAIDU_APP,
      Referer: "https://pan.baidu.com/",
      "Accept-Encoding": "identity",
      Cookie: this.cookie
    };
    const finish = (url) => {
      if (cleanupPath) scheduleCleanup(this.hosts.pan, this.cookie, cleanupPath, cleanupToken);
      return { url, headers, refreshedCredential: this.cookie };
    };
    let lastError = null;
    if ((target.path ?? "").startsWith("/")) {
      try {
        const extra = await this.sapiExtra(devId, base, vipType);
        if (extra) {
          const url = await locate(extra);
          if (url) return finish(url);
        }
      } catch (error) {
        lastError = error;
      }
      try {
        const url = await locate(vipType ? { vip: vipType } : {});
        if (url) return finish(url);
      } catch (error) {
        lastError = error;
      }
    }
    if (target.id) {
      try {
        const json = await this.appGet(`${this.hosts.pan}/api/filemetas`, {
          ...base,
          dlink: "1",
          fsids: JSON.stringify([target.id])
        });
        const url = String(json?.info?.[0]?.dlink ?? "");
        if (isAllowedDownloadUrl(url)) return finish(url);
      } catch (error) {
        lastError = error;
      }
    }
    if (lastError instanceof Error) throw lastError;
    throw new PluginError("PAN_ERROR", "\u767E\u5EA6\u6587\u4EF6\u7F3A\u5C11\u8DEF\u5F84\uFF0C\u8BF7\u5148\u8F6C\u5B58\u5230\u4E2A\u4EBA\u7F51\u76D8\u540E\u518D\u4E0B\u8F7D");
  }
  /**
   * 上传：precreate（含秒传）→ 逐块 superfile2 → commit。
   *
   * 分块摘要必须一次性算完再开始传，服务端按 `block_list` 指定要传哪几块。
   */
  async upload(parentPath, name, size, source, onProgress, signal) {
    this.ensureLogin();
    if (size <= 0) throw new PluginError("EMPTY_FILE", "\u767E\u5EA6\u7F51\u76D8\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    const token = await this.bdstoken();
    const remotePath = `${(parentPath || "/").replace(/\/+$/, "")}/${name}`;
    const digests = await baiduDigests(source.path, source.local, size, BLOCK_SIZE);
    const blockJson = JSON.stringify(digests.blocks);
    const query = `channel=chunlei&web=1&app_id=${APP_ID}&clienttype=0&bdstoken=${encodeURIComponent(token)}`;
    const commonHeaders2 = {
      Cookie: this.cookie,
      "User-Agent": UA_BAIDU_APP,
      Referer: "https://pan.baidu.com/disk/main",
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
    };
    const preBody = [
      `path=${encodeURIComponent(remotePath)}`,
      "isdir=0",
      `size=${size}`,
      "autoinit=1",
      "rtype=0",
      `block_list=${encodeURIComponent(blockJson)}`,
      `content-md5=${digests.contentMd5}`,
      `slice-md5=${digests.sliceMd5}`
    ].join("&");
    const preResponse = await request(`${this.hosts.pan}/api/precreate?${query}`, {
      method: "POST",
      headers: commonHeaders2,
      body: preBody
    });
    const pre = parseJson(preResponse, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(pre?.errno ?? 0) !== 0) {
      const code = Number(pre.errno);
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u521B\u5EFA\u4E0A\u4F20\u4EFB\u52A1\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
    if (Number(pre?.return_type) === 2) {
      onProgress?.(size);
      return { fsId: String(pre?.info?.fs_id ?? "") || void 0, instant: true };
    }
    const uploadId = String(pre?.uploadid ?? "");
    if (!uploadId) throw new PluginError("PAN_ERROR", "\u767E\u5EA6\u672A\u521B\u5EFA\u4E0A\u4F20\u4EFB\u52A1");
    const needed = Array.isArray(pre?.block_list) ? pre.block_list.map(Number) : [];
    let server = "";
    if (needed.length > 0) {
      const locateUrl = `${this.hosts.pcs}/rest/2.0/pcs/file?${query}&method=locateupload&upload_version=2.0` + (pre?.uploadsign ? `&uploadsign=${encodeURIComponent(String(pre.uploadsign))}` : "");
      const locateResponse = await request(locateUrl, {
        headers: { Cookie: this.cookie, "User-Agent": UA_BAIDU_APP }
      });
      const json = parseJson(locateResponse, "\u767E\u5EA6\u7F51\u76D8");
      const candidates = [];
      for (const array of [json?.servers, json?.bak_servers]) {
        if (!Array.isArray(array)) continue;
        for (const entry of array) {
          const value = String(entry?.server ?? "");
          try {
            const parsed = new URL(value);
            if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".pcs.baidu.com")) continue;
            candidates.push(`https://${parsed.hostname}`);
          } catch {
            continue;
          }
        }
      }
      const host = String(json?.host ?? "");
      if (candidates.length === 0 && host.endsWith(".pcs.baidu.com")) {
        candidates.push(`https://${host}`);
      }
      server = this.uploadBase || candidates[0] || "";
      if (!server) throw new PluginError("PAN_ERROR", "\u767E\u5EA6\u672A\u8FD4\u56DE\u53EF\u7528\u4E0A\u4F20\u8282\u70B9\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    let sent = 0;
    for (const index of needed) {
      if (signal?.aborted) throw new PluginError("CANCELLED", "\u5DF2\u53D6\u6D88\u4E0A\u4F20");
      if (!Number.isInteger(index) || index < 0 || index >= digests.blocks.length) {
        throw new PluginError("PAN_ERROR", "\u767E\u5EA6\u8FD4\u56DE\u7684\u4E0A\u4F20\u5206\u6BB5\u5E8F\u53F7\u65E0\u6548");
      }
      const start = index * BLOCK_SIZE;
      const stop = Math.min(size, start + BLOCK_SIZE);
      const partUrl = `${server}/rest/2.0/pcs/superfile2?${query}&method=upload&type=tmpfile&path=${encodeURIComponent(remotePath)}&uploadid=${uploadId}&partseq=${index}`;
      const partResponse = await sendRange(source, {
        url: partUrl,
        method: "POST",
        headers: { Cookie: this.cookie, "User-Agent": UA_BAIDU_APP },
        start,
        stop
      });
      if (partResponse.status < 200 || partResponse.status >= 300) {
        throw new PluginError("UPLOAD_FAILED", `\u6587\u4EF6\u4E0A\u4F20\u5931\u8D25\uFF08HTTP ${partResponse.status}\uFF09`);
      }
      const part = JSON.parse(partResponse.body || "{}");
      const remoteMd5 = String(part?.md5 ?? "");
      if (remoteMd5.toLowerCase() !== digests.blocks[index].toLowerCase()) {
        throw new PluginError("UPLOAD_FAILED", "\u767E\u5EA6\u4E0A\u4F20\u5206\u6BB5\u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
      }
      sent = stop;
      onProgress?.(sent);
    }
    const commitBody = [
      `path=${encodeURIComponent(remotePath)}`,
      "isdir=0",
      `size=${size}`,
      `uploadid=${encodeURIComponent(uploadId)}`,
      `block_list=${encodeURIComponent(blockJson)}`,
      "rtype=0",
      `local_mtime=${Math.floor(Date.now() / 1e3)}`
    ].join("&");
    const commitResponse = await request(`${this.hosts.pan}/api/create?a=commit&${query}`, {
      method: "POST",
      headers: { ...commonHeaders2, Referer: "https://yun.baidu.com/disk/main" },
      body: commitBody
    });
    const commit = parseJson(commitResponse, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(commit?.errno ?? 0) !== 0) {
      const code = Number(commit.errno);
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u5408\u5E76\u4E0A\u4F20\u5206\u6BB5\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
    onProgress?.(size);
    return { fsId: String(commit?.fs_id ?? "") || void 0, instant: false };
  }
  // ---------- 写操作 ----------
  /** 百度所有写操作以绝对路径定位，这里统一拼路径。 */
  pathOf(item) {
    return item.path || item.name;
  }
  async fileManager(opera, form, options = {}) {
    const token = await this.bdstoken();
    const query = {
      async: opera === "rename" ? 0 : 2,
      onnest: "fail",
      opera,
      bdstoken: token,
      clienttype: 0,
      app_id: APP_ID,
      web: 1,
      ...options.extraQuery ?? {}
    };
    const host = options.host ?? this.hosts.pan;
    const response = await request(`${host}/api/filemanager?${buildQuery(query)}`, {
      method: "POST",
      headers: {
        Cookie: this.cookie,
        "User-Agent": UA_BAIDU_APP,
        "Content-Type": options.contentType ?? "application/x-www-form-urlencoded",
        ...options.referer ? { Referer: options.referer } : {}
      },
      body: form
    });
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(json?.errno ?? 0) !== 0) {
      const code = Number(json.errno);
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u64CD\u4F5C\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
    return json;
  }
  /**
   * 新建文件夹。
   * 不能用 `filemanager?opera=mkdir`，纯 Cookie 认证下它恒返回 errno=2。
   */
  async mkdir(parentId, name) {
    this.ensureLogin();
    const token = await this.bdstoken();
    const parent = parentId || "/";
    const path = parent.endsWith("/") ? `${parent}${name}` : `${parent}/${name}`;
    const response = await request(
      `${this.hosts.pan}/api/create?a=commit&channel=chunlei&web=1&app_id=${APP_ID}&clienttype=0&bdstoken=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: {
          Cookie: this.cookie,
          "User-Agent": UA_BAIDU_APP,
          Referer: "https://yun.baidu.com/disk/main",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        },
        body: `path=${encodeURIComponent(path)}&isdir=1&size&block_list=%5B%5D&method=post&dataType=json`
      }
    );
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(json?.errno ?? 0) !== 0) {
      const code = Number(json.errno);
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u521B\u5EFA\u6587\u4EF6\u5939\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
    return path;
  }
  /** 重命名：主机是 yun.baidu.com，content-type 不带 charset。 */
  async rename(itemId, newName) {
    this.ensureLogin();
    const filelist = JSON.stringify([{ path: itemId, newname: newName }]);
    await this.fileManager("rename", `filelist=${encodeURIComponent(filelist)}`, {
      host: this.hosts.yun,
      referer: "https://yun.baidu.com/disk/main"
    });
  }
  /** 移动：`newname` 必须填原名，否则会被当重命名处理。 */
  async move(itemIds, destParentId) {
    this.ensureLogin();
    const dest = destParentId || "/";
    const items = itemIds.map((path) => ({
      path,
      dest,
      newname: path.split("/").pop() ?? ""
    }));
    await this.fileManager(
      "move",
      `filelist=${encodeURIComponent(JSON.stringify(items))}`,
      { referer: "https://yun.baidu.com/disk/main" }
    );
  }
  /** 删除：`newVerify=1` 跳过二次确认，`filelist` 是字符串数组。 */
  async remove(items) {
    this.ensureLogin();
    const paths = items.map((item) => this.pathOf(item));
    await this.fileManager(
      "delete",
      `filelist=${encodeURIComponent(JSON.stringify(paths))}`,
      {
        contentType: "application/x-www-form-urlencoded; charset=UTF-8",
        referer: "https://yun.baidu.com/disk/main",
        extraQuery: { newVerify: 1 }
      }
    );
  }
  /** 创建分享：`fid_list` 用 fs_id，百度提取码必填。 */
  async createShare(items, options = {}) {
    this.ensureLogin();
    const token = await this.bdstoken();
    const fsIds = items.map((item) => item.token || item.id);
    const passcode = options.passcode || randomPasscode();
    const period = Math.min(options.expireDays ?? 0, 30);
    const body = `fid_list=${encodeURIComponent(JSON.stringify(fsIds))}&schannel=4&channel_list=%5B%5D&period=${period}&pwd=${encodeURIComponent(passcode)}`;
    const response = await request(
      `${this.hosts.pan}/share/set?channel=chunlei&web=1&app_id=${APP_ID}&bdstoken=${encodeURIComponent(token)}&clienttype=0`,
      {
        method: "POST",
        headers: {
          Cookie: this.cookie,
          "User-Agent": UA_BAIDU_APP,
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Referer: "https://yun.baidu.com/disk/main"
        },
        body
      }
    );
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(json?.errno ?? 0) !== 0) {
      const code = Number(json.errno);
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u521B\u5EFA\u5206\u4EAB\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
    const short = String(json?.shorturl ?? json?.link ?? "").replace(/^\/+/, "");
    const shareId = String(json?.shareid ?? "");
    if (!short && !shareId) throw new PluginError("PAN_ERROR", "\u767E\u5EA6\u672A\u8FD4\u56DE\u5206\u4EAB\u94FE\u63A5");
    return {
      shareId: shareId || short,
      url: short ? `https://pan.baidu.com/s/${short}` : `https://pan.baidu.com/s/1${shareId}`,
      passcode
    };
  }
  /** 转存分享：沿用取链时已有的单文件转存，这里改成批量。 */
  async transfer(shareId, _password, items, targetParentId) {
    this.ensureLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const token = await this.bdstoken();
    const sekey = items[0].shareToken ?? "";
    const params = {
      shareid: items[0].shareId ?? shareId,
      from: items[0].userId ?? "",
      channel: "chunlei",
      ondup: "newcopy",
      web: 1,
      app_id: APP_ID,
      bdstoken: token
    };
    if (sekey) params.sekey = sekey;
    const fsIds = items.map((item) => item.token || item.id);
    const cookie = sekey ? replaceCookie(this.cookie, "BDCLND", sekey) : this.cookie;
    const response = await request(`${this.hosts.pan}/share/transfer?${buildQuery(params)}`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        "User-Agent": UA_CHROME,
        Origin: "https://pan.baidu.com",
        Referer: "https://pan.baidu.com/s/",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
      },
      body: `fsidlist=${encodeURIComponent(JSON.stringify(fsIds))}&path=${encodeURIComponent(targetParentId || "/")}`
    });
    const json = parseJson(response, "\u767E\u5EA6\u7F51\u76D8");
    if (Number(json?.errno ?? 0) !== 0) {
      const code = Number(json.errno);
      throw new PluginError("PAN_ERROR", `\u767E\u5EA6\u8F6C\u5B58\u5931\u8D25\uFF08errno=${code} ${errnoHint(code)}\uFF09`);
    }
  }
};
function scheduleCleanup(host, cookie, path, token) {
  const seconds = 15;
  void (async () => {
    await sleep(seconds * 1e3);
    try {
      await request(
        `${host}/api/filemanager?async=2&onnest=fail&opera=delete&bdstoken=${encodeURIComponent(token)}&newVerify=1&clienttype=0&app_id=${APP_ID}&web=1`,
        {
          method: "POST",
          headers: {
            Cookie: cookie,
            "User-Agent": UA_BAIDU_APP,
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
          },
          body: `filelist=${encodeURIComponent(JSON.stringify([path]))}`
        }
      );
    } catch {
    }
  })();
}

// src/net/xunlei.ts
var import_node_crypto5 = require("node:crypto");
init_http();
init_errors();
var API = "https://api-pan.xunlei.com";
var CAPTCHA_API = "https://xluser-ssl.xunlei.com";
var CLIENT_ID = "Xp6vsxz_7IYVw2BB";
var CLIENT_VERSION = "8.31.0.9726";
var PACKAGE_NAME = "com.xunlei.downloadprovider";
var APP_ID2 = "40";
var APP_KEY = "34a062aaa22f906fca4fefe9fb3a3021";
var APP_UA = "android-ok-http-client/xl-acc-sdk/version-5.0.12.512000";
var CAPTCHA_SALTS = [
  "9uJNVj/wLmdwKrJaVj/omlQ",
  "Oz64Lp0GigmChHMf/6TNfxx7O9PyopcczMsnf",
  "Eb+L7Ce+Ej48u",
  "jKY0",
  "ASr0zCl6v8W4aidjPK5KHd1Lq3t+vBFf41dqv5+fnOd",
  "wQlozdg6r1qxh0eRmt3QgNXOvSZO6q/GXK",
  "gmirk+ciAvIgA/cxUUCema47jr/YToixTT+Q6O",
  "5IiCoM9B1/788ntB",
  "P07JH0h6qoM6TSUAK2aL9T5s2QBVeY9JWvalf",
  "+oK0AN"
];
function md5Hex2(input) {
  return (0, import_node_crypto5.createHash)("md5").update(input, "utf8").digest("hex");
}
function sha1Hex2(input) {
  return (0, import_node_crypto5.createHash)("sha1").update(input, "utf8").digest("hex");
}
function randomHex(length) {
  const hex = "0123456789abcdef";
  return Array.from({ length }, () => hex[Math.floor(Math.random() * 16)]).join("");
}
function buildDeviceSign(deviceId) {
  return `div101.${deviceId}${md5Hex2(sha1Hex2(deviceId + PACKAGE_NAME + APP_ID2 + APP_KEY))}`;
}
function buildCaptchaSign(deviceId, timestampMs) {
  let hash = CLIENT_ID + CLIENT_VERSION + PACKAGE_NAME + deviceId + timestampMs;
  for (const salt of CAPTCHA_SALTS) hash = md5Hex2(hash + salt);
  return `1.${hash}`;
}
function parseCredential(raw) {
  const trimmed = raw.trim().replace(/^Bearer\s+/i, "");
  if (trimmed.startsWith("{")) {
    try {
      const json = JSON.parse(trimmed);
      return {
        accessToken: json.access_token ?? json.accessToken ?? "",
        refreshToken: json.refresh_token ?? json.refreshToken ?? "",
        deviceId: json.device_id ?? json.deviceId ?? "",
        userId: json.user_id ?? json.sub ?? ""
      };
    } catch {
    }
  }
  return { accessToken: trimmed, refreshToken: "", deviceId: "", userId: "" };
}
function serializeCredential(credential) {
  return JSON.stringify({
    access_token: credential.accessToken,
    refresh_token: credential.refreshToken,
    device_id: credential.deviceId,
    user_id: credential.userId
  });
}
var XunleiClient = class {
  constructor(raw) {
    /** @internal 仅测试使用。 */
    this.apiBase = API;
    this.captchaBase = CAPTCHA_API;
    this.credential = parseCredential(raw);
    this.deviceId = this.credential.deviceId || randomHex(32);
  }
  get updatedCredential() {
    if (!this.credential.accessToken) return "";
    const enriched = { ...this.credential, deviceId: this.deviceId };
    return serializeCredential(enriched);
  }
  __setHost(api, captcha) {
    this.apiBase = api;
    this.captchaBase = captcha;
  }
  ensureLogin() {
    if (!this.credential.accessToken) {
      throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u767B\u5F55\u8FC5\u96F7\u8D26\u53F7");
    }
  }
  /** 换一个验证码令牌；失败不阻断请求，迅雷对部分接口不强制。 */
  async captchaToken(action) {
    const timestamp = String(Date.now());
    const response = await request(`${this.captchaBase}/v1/shield/captcha/init`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Id": CLIENT_ID,
        "X-Device-Id": this.deviceId
      },
      body: JSON.stringify({
        action,
        captcha_token: "",
        client_id: CLIENT_ID,
        device_id: this.deviceId,
        meta: {
          client_version: CLIENT_VERSION,
          package_name: PACKAGE_NAME,
          timestamp,
          captcha_sign: buildCaptchaSign(this.deviceId, timestamp)
        },
        redirect_uri: "xlaccsdk01://xunlei.com/callback?state=harbor"
      })
    }).catch(() => null);
    if (!response) return "";
    const json = parseJson(response, "\u8FC5\u96F7\u9A8C\u8BC1\u7801");
    return String(json?.captcha_token ?? "");
  }
  async call(path, input) {
    const token = await this.captchaToken(input.action);
    const headers = {
      "User-Agent": UA_CHROME,
      "X-Client-Id": CLIENT_ID,
      "X-Client-Version": CLIENT_VERSION,
      "X-Device-Id": this.deviceId,
      Origin: "https://pan.xunlei.com",
      Referer: "https://pan.xunlei.com/"
    };
    if (token) headers["X-Captcha-Token"] = token;
    if (this.credential.accessToken) {
      headers.Authorization = `Bearer ${this.credential.accessToken}`;
    }
    if (input.body !== void 0) headers["Content-Type"] = "application/json";
    const query = input.query ? `?${buildQuery(input.query)}` : "";
    const response = await request(`${this.apiBase}${path}${query}`, {
      method: input.method ?? "GET",
      headers,
      body: input.body === void 0 ? void 0 : JSON.stringify(input.body)
    });
    if (response.status === 401) {
      throw new PluginError("NEED_LOGIN", "\u8FC5\u96F7\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
    }
    const json = parseJson(response, "\u8FC5\u96F7");
    if (json?.error || json?.error_description) {
      throw new PluginError(
        "PAN_ERROR",
        `\u8FC5\u96F7\u63A5\u53E3\u5931\u8D25\uFF1A${json.error_description ?? json.error}`
      );
    }
    return json;
  }
  /** 校验登录态：拉一页文件列表，401 即失效。 */
  async verify() {
    this.ensureLogin();
    await this.listDir("0", "");
    return { nickname: this.credential.userId };
  }
  /** 分享解析：免登录也能列文件，但需要 pass_code。 */
  async resolveShare(shareId, password, parentId = "0") {
    const json = await this.call("/drive/v1/share", {
      action: "GET:/drive/v1/share",
      query: {
        share_id: shareId,
        pass_code: password,
        limit: "100",
        page_token: "",
        thumbnail_size: "SIZE_SMALL",
        // 迅雷用 parent_id 进子目录，根目录传 0。
        ...parentId && parentId !== "0" ? { parent_id: parentId } : {}
      }
    });
    const status = String(json?.share_status ?? "");
    if (status === "PASS_CODE_EMPTY" || status === "PASS_CODE_NEED") {
      throw new PluginError("PAN_ERROR", "\u8FC5\u96F7\u5206\u4EAB\u9700\u8981\u63D0\u53D6\u7801\uFF0C\u8BF7\u586B\u5199\u540E\u91CD\u8BD5");
    }
    if (status === "PASS_CODE_ERROR") {
      throw new PluginError("PAN_ERROR", "\u8FC5\u96F7\u5206\u4EAB\u63D0\u53D6\u7801\u9519\u8BEF");
    }
    const passCodeToken = String(json?.pass_code_token ?? "");
    const items = (json?.files ?? []).map((entry) => ({
      id: String(entry.id),
      name: String(entry.name),
      size: Number(entry.size ?? 0),
      isDir: entry.kind === "drive#folder",
      token: passCodeToken,
      shareId,
      shareToken: passCodeToken,
      parentId: "0"
    }));
    return { title: String(json?.title ?? ""), items };
  }
  /** 个人盘列目录：按 next_page_token 翻页。 */
  async listDir(parentId = "0", keyword = "") {
    this.ensureLogin();
    const items = [];
    let pageToken = "";
    for (let page = 0; page < 30; page += 1) {
      const json = await this.call("/drive/v1/files", {
        action: "GET:/drive/v1/files",
        query: {
          limit: "100",
          parent_id: parentId || "0",
          filters: JSON.stringify({ trashed: { eq: false } }),
          page_token: pageToken
        }
      });
      for (const entry of json?.files ?? []) {
        if (keyword && !String(entry.name).toLowerCase().includes(keyword.toLowerCase())) continue;
        items.push({
          id: String(entry.id),
          name: String(entry.name),
          size: Number(entry.size ?? 0),
          isDir: entry.kind === "drive#folder",
          parentId: parentId || "0"
        });
      }
      const next = String(json?.next_page_token ?? "");
      if (!next || next === pageToken) break;
      pageToken = next;
    }
    return items;
  }
  /** 取下载直链：files/{id}?_magic=2021&usage=PLAY。 */
  async downloadUrl(item) {
    this.ensureLogin();
    const json = await this.call(`/drive/v1/files/${encodeURIComponent(item.id)}`, {
      action: `GET:/drive/v1/files/${item.id}`,
      query: { _magic: "2021", usage: "PLAY" }
    });
    const links = json?.links ?? {};
    const url = String(links["application/octet-stream"]?.url ?? "") || String(json?.web_content_link ?? "");
    if (!url) throw new PluginError("PAN_ERROR", "\u8FC5\u96F7\u672A\u8FD4\u56DE\u6587\u4EF6\u76F4\u94FE");
    return {
      url,
      headers: { "User-Agent": APP_UA },
      refreshedCredential: this.updatedCredential || void 0
    };
  }
  /**
   * 上传：先按 gcid 建任务，服务端返回 S3 临时凭据，再走 SigV4 分片。
   *
   * gcid 的算法是「每块 SHA-1 的原始字节按序拼接后再 SHA-1」，不是把十六进制串拼起来。
   */
  async upload(parentId, name, size, source, onProgress, signal) {
    this.ensureLogin();
    if (size <= 0) throw new PluginError("EMPTY_FILE", "\u8FC5\u96F7\u4E91\u76D8\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    let blockSize = 262144;
    while (size / blockSize > 512 && blockSize < 2097152) blockSize *= 2;
    const gcid = await computeGcid(source, size, blockSize, signal);
    const task = await this.call("/drive/v1/files", {
      method: "POST",
      action: "POST:/drive/v1/files",
      body: {
        kind: "drive#file",
        parent_id: parentId || "0",
        name,
        size,
        hash: gcid,
        upload_type: "UPLOAD_TYPE_RESUMABLE",
        space: ""
      }
    });
    const params = task?.resumable?.params;
    const fileId = String(task?.file?.id ?? task?.id ?? "") || void 0;
    if (params && params.endpoint && params.bucket && params.key) {
      await s3Multipart(
        {
          endpoint: String(params.endpoint),
          bucket: String(params.bucket),
          objectKey: String(params.key),
          accessKey: String(params.access_key_id ?? ""),
          secretKey: String(params.access_key_secret ?? ""),
          securityToken: String(params.security_token ?? ""),
          region: "xunlei"
        },
        { path: source.path, local: source.local, size, mime: guessMime(name) },
        onProgress,
        signal
      );
    }
    onProgress?.(size);
    return { fileId, instant: !params };
  }
  // ---------- 写操作 ----------
  /** 响应可能是 `{data:{...}}` 或直接把业务字段放顶层，两种都认。 */
  unwrap(json) {
    return json?.data && typeof json.data === "object" ? json.data : json;
  }
  /** 新建文件夹。`space` 必须是空字符串，传数字会被 400 拒绕。 */
  async mkdir(parentId, name) {
    this.ensureLogin();
    const json = await this.call("/drive/v1/files", {
      method: "POST",
      action: "POST:/drive/v1/files",
      body: { kind: "drive#folder", name, parent_id: parentId || "", space: "" }
    });
    const data = this.unwrap(json);
    const id = String(data?.file?.id ?? data?.id ?? "");
    if (!id) throw new PluginError("PAN_ERROR", "\u8FC5\u96F7\u672A\u8FD4\u56DE\u65B0\u5EFA\u76EE\u5F55\u7684 id");
    return id;
  }
  /** 重命名。迅雷是全库唯一用 PATCH 的写操作，action 里要带真实文件 id。 */
  async rename(itemId, newName) {
    this.ensureLogin();
    const path = `/drive/v1/files/${encodeURIComponent(itemId)}`;
    const json = await this.call(path, {
      method: "PATCH",
      action: `PATCH:/drive/v1/files/${itemId}`,
      body: { name: newName }
    });
    if (!this.unwrap(json)?.id) {
      throw new PluginError("PAN_ERROR", "\u8FC5\u96F7\u91CD\u547D\u540D\u672A\u786E\u8BA4");
    }
  }
  /** 移动：返回 task_id，参考实现不轮询，这里也不阻塞。 */
  async move(itemIds, destParentId) {
    this.ensureLogin();
    await this.call("/drive/v1/files:batchMove", {
      method: "POST",
      action: "POST:/drive/v1/files:batchMove",
      body: { ids: itemIds, to: { parent_id: destParentId || "", space: "" }, space: "" }
    });
  }
  /** 删除：进回收站。 */
  async remove(items) {
    this.ensureLogin();
    await this.call("/drive/v1/files:batchTrash", {
      method: "POST",
      action: "POST:/drive/v1/files:batchTrash",
      body: { ids: items.map((item) => item.id), space: "" }
    });
  }
  /**
   * 创建分享。字段类型全部是字符串，布尔也发 "true"/"false"。
   * `params` 里两个键大小写两版都要发，是抓包还原的请求特征。
   */
  async createShare(items, options = {}) {
    this.ensureLogin();
    const days = options.expireDays ?? 0;
    const passcode = options.passcode ?? "";
    const params = { subscribe_push: "false" };
    if (passcode) {
      params.WithPassCodeInLink = "true";
      params.with_pass_code_in_link = "true";
      params.pass_code = passcode;
    }
    const json = await this.call("/drive/v1/share", {
      method: "POST",
      action: "POST:/drive/v1/share",
      body: {
        file_ids: items.map((item) => item.id),
        share_to: "copy",
        params,
        title: options.title || "\u5206\u4EAB\u6587\u4EF6",
        restore_limit: "-1",
        expiration_days: days > 0 ? String(Math.min(days, 30)) : "-1"
      }
    });
    const data = this.unwrap(json);
    const url = String(data?.share_url ?? "");
    const shareId = String(data?.share_id ?? "");
    if (!url) throw new PluginError("PAN_ERROR", "\u8FC5\u96F7\u672A\u8FD4\u56DE\u5206\u4EAB\u94FE\u63A5");
    return { shareId, url, passcode: String(data?.pass_code ?? passcode) };
  }
  /**
   * 转存别人分享到自己盘。
   * `pass_code_token` 不是提取码，而是分享列表响应里的令牌；
   * `trace_file_ids` 是一个 JSON 字符串，需要再解析一次。
   */
  async transfer(shareId, password, items, targetParentId) {
    this.ensureLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const passCodeToken = String(items[0].token ?? password ?? "");
    await this.call("/drive/v1/share/restore", {
      method: "POST",
      action: "POST:/drive/v1/share/restore",
      body: {
        share_id: shareId,
        pass_code_token: passCodeToken,
        parent_id: targetParentId || "",
        ancestor_ids: [],
        file_ids: items.map((item) => item.id),
        specify_parent_id: true
      }
    });
  }
  /** 发送短信验证码：先拿 captcha，再请求 sendsms。 */
  async sendSmsCode(phone) {
    const value = phone.trim();
    if (!/^\d{6,15}$/.test(value)) {
      throw new PluginError("PARAM_INVALID", "\u8BF7\u8F93\u5165\u6B63\u786E\u7684\u624B\u673A\u53F7");
    }
    const deviceId = md5Hex2(`${value}yunget-xunlei`);
    const response = await request(`${this.captchaBase}/xluser.core.login/v3/sendsms`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": APP_UA },
      body: JSON.stringify({
        clientVersion: "8.31.0.9726",
        packageName: PACKAGE_NAME,
        deviceModel: "YunGet",
        deviceName: "YunGet",
        OSVersion: "14",
        devicesign: buildDeviceSign(deviceId),
        platformVersion: "10",
        providerName: "NONE",
        protocolVersion: "301",
        clientID: CLIENT_ID,
        appName: "ANDROID-com.xunlei.downloadprovider",
        isCompressed: "0",
        sdkVersion: "231500",
        creditkey: "",
        mobile: value,
        register: "0"
      })
    });
    const json = parseJson(response, "\u8FC5\u96F7\u77ED\u4FE1");
    const errorCode = Number(json?.errorCode ?? 0);
    const creditKey = String(json?.creditkey ?? "");
    if (errorCode !== 0 && !creditKey) {
      throw new PluginError("PAN_ERROR", `\u8FC5\u96F7\u53D1\u9001\u77ED\u4FE1\u5931\u8D25\uFF1A${json?.errorDesc ?? errorCode}`);
    }
    return {
      platform: "xunlei",
      phone: value,
      deviceId,
      creditKey,
      smsToken: String(json?.token ?? ""),
      message: String(json?.errorDesc ?? "") || "\u77ED\u4FE1\u9A8C\u8BC1\u7801\u5DF2\u53D1\u9001",
      createdAt: Date.now()
    };
  }
  /** 用短信验证码换 access_token。 */
  async loginWithSms(challenge, code) {
    const value = code.trim();
    if (!/^\d{4,8}$/.test(value)) {
      throw new PluginError("PARAM_INVALID", "\u8BF7\u8F93\u5165\u6536\u5230\u7684\u77ED\u4FE1\u9A8C\u8BC1\u7801");
    }
    const response = await request(`${this.captchaBase}/xluser.core.login/v3/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": APP_UA },
      body: JSON.stringify({
        clientVersion: "8.31.0.9726",
        packageName: PACKAGE_NAME,
        deviceModel: "YunGet",
        deviceName: "YunGet",
        OSVersion: "14",
        devicesign: buildDeviceSign(challenge.deviceId),
        platformVersion: "10",
        providerName: "NONE",
        protocolVersion: "301",
        clientID: CLIENT_ID,
        appName: "ANDROID-com.xunlei.downloadprovider",
        isCompressed: "0",
        sdkVersion: "231500",
        creditkey: challenge.creditKey,
        mobile: challenge.phone,
        verifyCode: value
      })
    });
    const json = parseJson(response, "\u8FC5\u96F7\u767B\u5F55");
    const token = String(json?.token ?? "");
    const accessToken = String(json?.access_token ?? json?.tokenInfo?.access_token ?? json?.creditkey ?? "");
    if (!accessToken) {
      throw new PluginError(
        "LOGIN_FAILED",
        `\u8FC5\u96F7\u767B\u5F55\u5931\u8D25\uFF1A${json?.errorDesc ?? json?.error_description ?? json?.errorCode ?? "\u672A\u8FD4\u56DE\u4EE4\u724C"}`
      );
    }
    const credential = {
      accessToken,
      refreshToken: String(json?.refresh_token ?? json?.tokenInfo?.refresh_token ?? ""),
      deviceId: challenge.deviceId,
      userId: String(json?.sub ?? json?.user_id ?? "")
    };
    this.credential = credential;
    void token;
    return { credential: serializeCredential(credential), nickname: credential.userId || challenge.phone };
  }
};
async function computeGcid(source, size, blockSize, signal) {
  const hashes = [];
  const count = Math.max(1, Math.ceil(size / blockSize));
  const { readChunk: readChunk2 } = await Promise.resolve().then(() => (init_files(), files_exports));
  for (let index = 0; index < count; index += 1) {
    if (signal?.aborted) throw new PluginError("CANCELLED", "\u5DF2\u53D6\u6D88\u4E0A\u4F20");
    const start = index * blockSize;
    const stop = Math.min(size, start + blockSize);
    const bytes = await readChunk2(source.path, source.local, start, stop - start, signal);
    hashes.push((0, import_node_crypto5.createHash)("sha1").update(bytes).digest());
  }
  return (0, import_node_crypto5.createHash)("sha1").update(Buffer.concat(hashes)).digest("hex").toUpperCase();
}

// src/net/pan115.ts
init_http();

// src/net/crypto115.ts
var import_node_crypto6 = require("node:crypto");
var KEY_TABLE = Buffer.from([
  240,
  229,
  105,
  174,
  191,
  220,
  191,
  138,
  26,
  69,
  232,
  190,
  125,
  166,
  115,
  184,
  222,
  143,
  231,
  196,
  69,
  218,
  134,
  196,
  155,
  100,
  139,
  20,
  106,
  180,
  241,
  170,
  56,
  1,
  53,
  158,
  38,
  105,
  44,
  134,
  0,
  107,
  79,
  165,
  54,
  52,
  98,
  166,
  42,
  150,
  104,
  24,
  242,
  74,
  253,
  189,
  107,
  151,
  143,
  77,
  143,
  137,
  19,
  183,
  108,
  142,
  147,
  237,
  14,
  13,
  72,
  62,
  215,
  47,
  136,
  216,
  254,
  254,
  126,
  134,
  80,
  149,
  79,
  209,
  235,
  131,
  38,
  52,
  219,
  102,
  123,
  156,
  126,
  157,
  122,
  129,
  50,
  234,
  182,
  51,
  222,
  58,
  169,
  89,
  52,
  102,
  59,
  170,
  186,
  129,
  96,
  72,
  185,
  213,
  129,
  156,
  248,
  108,
  132,
  119,
  255,
  84,
  120,
  38,
  95,
  190,
  232,
  30,
  54,
  159,
  52,
  128,
  92,
  69,
  44,
  155,
  118,
  213,
  27,
  143,
  204,
  195,
  184,
  245
]);
var LONG_KEY = Buffer.from([120, 6, 173, 76, 51, 134, 93, 24, 76, 1, 63, 70]);
var RSA_N = BigInt(
  "0x8686980c0f5a24c4b9d43020cd2c22703ff3f450756529058b1cf88f09b8602136477198a6e2683149659bd122c33592fdb5ad47944ad1ea4d36c6b172aad6338c3bb6ac6227502d010993ac967d1aef00f0c8e038de2e4d3bc2ec368af2e9f10a6f1eda4f7262f136420c07c331b871bf139f74f3010e3c4fe57df3afb71683e"
);
var RSA_E = 0x10001n;
var BLOCK_BYTES = 128;
function deriveKey(seed, size) {
  const out = Buffer.alloc(size);
  for (let i = 0; i < size; i += 1) {
    out[i] = seed[i % seed.length] + KEY_TABLE[size * i] & 255 ^ KEY_TABLE[size * (size - 1 - i)];
  }
  return out;
}
function xorTransform(data, key) {
  const offset = data.length % 4;
  for (let i = 0; i < data.length; i += 1) {
    const index = i < offset ? i % key.length : (i - offset) % key.length;
    data[i] ^= key[index];
  }
}
function modPow(base, exponent, modulus) {
  let result = 1n;
  let value = base % modulus;
  let power = exponent;
  while (power > 0n) {
    if (power & 1n) result = result * value % modulus;
    value = value * value % modulus;
    power >>= 1n;
  }
  return result;
}
function bigintToFixed(value, length) {
  const hex = value.toString(16).padStart(length * 2, "0");
  const full = Buffer.from(hex, "hex");
  return full.length > length ? full.subarray(full.length - length) : full;
}
function bufferToBigint(value) {
  return BigInt(`0x${value.toString("hex") || "0"}`);
}
function rsaEncode(plain) {
  const chunks = [];
  for (let offset = 0; offset < plain.length; offset += 117) {
    const chunk = plain.subarray(offset, Math.min(offset + 117, plain.length));
    const block = Buffer.alloc(BLOCK_BYTES);
    block[0] = 0;
    block[1] = 2;
    const separator = BLOCK_BYTES - chunk.length - 1;
    for (let i = 2; i < separator; i += 1) {
      let byte = 0;
      while (byte === 0) byte = (0, import_node_crypto6.randomBytes)(1)[0];
      block[i] = byte;
    }
    block[separator] = 0;
    chunk.copy(block, separator + 1);
    chunks.push(bigintToFixed(modPow(bufferToBigint(block), RSA_E, RSA_N), BLOCK_BYTES));
  }
  return Buffer.concat(chunks);
}
function rsaDecode(cipher) {
  const chunks = [];
  for (let offset = 0; offset < cipher.length; offset += BLOCK_BYTES) {
    const block = cipher.subarray(offset, offset + BLOCK_BYTES);
    if (block.length !== BLOCK_BYTES) throw new Error("115 \u5BC6\u6587\u5757\u957F\u5EA6\u5F02\u5E38");
    const plain = bigintToFixed(modPow(bufferToBigint(block), RSA_E, RSA_N), BLOCK_BYTES);
    if (plain[0] !== 0 || plain[1] !== 1 && plain[1] !== 2) {
      throw new Error("115 \u5BC6\u6587\u5934\u90E8\u6821\u9A8C\u5931\u8D25");
    }
    let start = -1;
    for (let i = 2; i < BLOCK_BYTES; i += 1) {
      if (plain[i] === 0) {
        start = i + 1;
        break;
      }
    }
    if (start < 11 || start >= BLOCK_BYTES) throw new Error("115 \u5BC6\u6587\u5206\u9694\u7B26\u5F02\u5E38");
    chunks.push(plain.subarray(start));
  }
  return Buffer.concat(chunks);
}
function reverseInPlace(data) {
  for (let left = 0, right = data.length - 1; left < right; left += 1, right -= 1) {
    const byte = data[left];
    data[left] = data[right];
    data[right] = byte;
  }
}
function symmetricEncode(data, key) {
  xorTransform(data, deriveKey(key, 4));
  reverseInPlace(data);
  xorTransform(data, LONG_KEY);
}
function symmetricDecode(data, key, salt) {
  xorTransform(data, deriveKey(salt, 12));
  reverseInPlace(data);
  xorTransform(data, deriveKey(key, 4));
}
function encode115(payload, key = (0, import_node_crypto6.randomBytes)(16)) {
  const body = Buffer.from(payload, "utf8");
  symmetricEncode(body, key);
  const plain = Buffer.concat([key, body]);
  return { data: rsaEncode(plain).toString("base64"), key };
}
function decode115(encoded, key) {
  const cipher = Buffer.from(encoded.trim(), "base64");
  if (cipher.length === 0 || cipher.length % BLOCK_BYTES !== 0) {
    throw new Error("115 \u54CD\u5E94\u5BC6\u6587\u957F\u5EA6\u5F02\u5E38");
  }
  const plain = rsaDecode(cipher);
  if (plain.length <= 16) throw new Error("115 \u54CD\u5E94\u660E\u6587\u957F\u5EA6\u5F02\u5E38");
  const salt = plain.subarray(0, 16);
  const body = Buffer.from(plain.subarray(16));
  symmetricDecode(body, key, salt);
  return body.toString("utf8");
}

// src/net/pan115.ts
init_exec();
init_errors();
var WEB_API = "https://webapi.115.com";
var PRO_API = "https://proapi.115.com";
var SHARE_REFERER = "https://115cdn.com";
var APP_VERSION_URL = "https://appversion.115.com/1/web/1.0/api/chrome";
var DEFAULT_CLIENT_VERSION = "36.0.1";
var ERRNO_HINT2 = {
  "990001": "\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55",
  "4100012": "\u9700\u8981\u8BBF\u95EE\u7801",
  "4100008": "\u8BBF\u95EE\u7801\u9519\u8BEF",
  "4100026": "\u5206\u4EAB\u4E0D\u5B58\u5728\u6216\u5DF2\u5931\u6548",
  "50028": "\u6587\u4EF6\u8D85\u51FA\u7F51\u9875\u7AEF\u5927\u5C0F\u9650\u5236\uFF0C\u8BF7\u68C0\u67E5\u767B\u5F55\u6001",
  "50029": "\u5BA2\u6237\u7AEF\u7248\u672C\u8FC7\u4F4E\uFF0C\u7A0D\u540E\u91CD\u8BD5\u5373\u53EF"
};
function hint(errno) {
  return ERRNO_HINT2[errno] ?? "\u672A\u77E5\u9519\u8BEF";
}
function toItem(entry, platformParent) {
  const fid = String(entry.fid ?? "");
  const isDir = fid === "" || fid === "0";
  return {
    id: isDir ? String(entry.cid ?? "") : fid,
    name: String(entry.n ?? ""),
    size: Number(entry.s ?? 0),
    isDir,
    token: String(entry.pc ?? ""),
    parentId: platformParent,
    modifyTime: entry.t ? String(entry.t) : void 0
  };
}
function cdnCookie(setCookies) {
  let fallback = "";
  for (const raw of setCookies) {
    const pair = raw.split(";")[0].trim();
    if (!pair.includes("=")) continue;
    const name = pair.slice(0, pair.indexOf("=")).toLowerCase();
    if (name === "expires" || name === "path" || name === "domain") continue;
    if (!fallback) fallback = pair;
    const pathMatch = /;\s*path=([^;]+)/i.exec(raw);
    const path = pathMatch?.[1]?.trim() ?? "";
    if (path && path !== "/") return pair;
  }
  return fallback;
}
var Pan115Client = class {
  constructor(credential) {
    this.clientVersion = "";
    /** 仅测试用。 */
    this.webBase = WEB_API;
    this.proBase = PRO_API;
    this.cookie = credential;
  }
  get updatedCredential() {
    return this.cookie;
  }
  /** @internal 仅测试使用。 */
  __setHost(web, pro) {
    this.webBase = web;
    this.proBase = pro;
  }
  get uid() {
    const match = /(?:^|;\s*)UID=([^;]+)/i.exec(this.cookie);
    return match ? match[1].trim() : "";
  }
  ensureLogin() {
    if (!this.uid) {
      throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199 115 \u7684 Cookie\uFF08\u9700\u542B UID/CID/SEID/KID\uFF09");
    }
  }
  /** 取直链必需：UA 里的客户端版本过低会被 50029 拒掉，所以动态拉一次。 */
  async ensureClientVersion() {
    if (this.clientVersion) return this.clientVersion;
    try {
      const response = await request(APP_VERSION_URL, {
        headers: { Referer: "https://115.com/" }
      });
      const json = parseJson(response, "115 \u7248\u672C");
      const code = String(json?.data?.win?.version_code ?? "");
      this.clientVersion = code || DEFAULT_CLIENT_VERSION;
    } catch {
      this.clientVersion = DEFAULT_CLIENT_VERSION;
    }
    return this.clientVersion;
  }
  async clientUA() {
    return `Mozilla/5.0 115Browser/${await this.ensureClientVersion()}`;
  }
  async getJson(url, referer = "https://115.com/") {
    const response = await request(url, {
      headers: {
        "User-Agent": UA_CHROME,
        Referer: referer,
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json, text/plain, */*",
        ...this.cookie ? { Cookie: this.cookie } : {}
      }
    });
    const json = parseJson(response, "115");
    this.absorb(response.setCookies);
    return json;
  }
  async postForm(url, form, referer) {
    const response = await request(url, {
      method: "POST",
      headers: {
        "User-Agent": UA_CHROME,
        Referer: referer,
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json, text/plain, */*",
        "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
        ...this.cookie ? { Cookie: this.cookie } : {}
      },
      body: buildQuery(form)
    });
    const json = parseJson(response, "115");
    this.absorb(response.setCookies);
    return json;
  }
  absorb(setCookies) {
    if (!setCookies.length || !this.cookie) return;
    const merged = mergeCookies(this.cookie, setCookies);
    const keep = /* @__PURE__ */ new Set(["uid", "cid", "seid", "kid", "phpsessid", "gst", "usersessionid"]);
    const parts = merged.split(";").map((part) => part.trim()).filter((part) => {
      const eq = part.indexOf("=");
      return eq > 0 && keep.has(part.slice(0, eq).toLowerCase());
    });
    if (parts.length) this.cookie = parts.join("; ");
  }
  checkState(json, action) {
    if (json?.state === true) return;
    const errno = String(json?.errno ?? json?.error ?? "");
    throw new PluginError("PAN_ERROR", `115 ${action}\u5931\u8D25${errno ? `\uFF08${errno} ${hint(errno)}\uFF09` : ""}`);
  }
  // ---------- 写操作 ----------
  /** 新建文件夹：pid=父目录，cname=名字；返回新目录 cid。 */
  async mkdir(parentId, name) {
    this.ensureLogin();
    const json = await this.postForm(
      `${this.webBase}/files/add`,
      { pid: parentId || "0", cname: name },
      "https://115.com/"
    );
    this.checkState(json, "\u521B\u5EFA\u6587\u4EF6\u5939");
    const cid = String(json?.cid ?? json?.data?.cid ?? "");
    if (!cid) throw new PluginError("PAN_ERROR", "115 \u672A\u8FD4\u56DE\u65B0\u5EFA\u76EE\u5F55\u7684 id");
    return cid;
  }
  /** 重命名：方括号里嵌真实 id 的重复字段也要发，平台按它匹配。 */
  async rename(itemId, newName) {
    this.ensureLogin();
    const json = await this.postForm(
      `${this.webBase}/files/batch_rename`,
      { fid: itemId, file_name: newName, [`files_new_name[${itemId}]`]: newName },
      "https://115.com/"
    );
    this.checkState(json, "\u91CD\u547D\u540D");
  }
  /** 移动：fid 用下标形式传；返回 move_proid 时要等进度到 100。 */
  async move(itemIds, destParentId) {
    this.ensureLogin();
    const form = { pid: destParentId || "0" };
    itemIds.forEach((id, index) => {
      form[`fid[${index}]`] = id;
    });
    const json = await this.postForm(`${this.webBase}/files/move`, form, "https://115.com/");
    this.checkState(json, "\u79FB\u52A8");
    const proid = String(json?.move_proid ?? json?.data?.move_proid ?? "");
    if (!proid) return;
    for (let attempt = 0; attempt < 20; attempt += 1) {
      await sleep(400);
      const progress = await this.getJson(
        `${this.webBase}/files/move_progress?move_proid=${encodeURIComponent(proid)}`
      );
      if (progress?.state !== true || !progress?.data) return;
      const percent = Number(progress.data.percent ?? 0);
      const count = Number(progress.data.count ?? 0);
      if (percent >= 100 || count <= 0) return;
    }
  }
  /** 删除：进回收站。800007 是「需二次确认」，原样重发一次即可。 */
  async remove(items) {
    this.ensureLogin();
    const form = { pid: items[0]?.parentId || "0", ignore_warn: "1" };
    items.forEach((item, index) => {
      form[`fid[${index}]`] = item.id;
    });
    const url = `${this.webBase}/rb/delete`;
    const json = await this.postForm(url, form, "https://115.com/");
    if (String(json?.errno ?? "") === "800007") {
      const retry = await this.postForm(url, form, "https://115.com/");
      this.checkState(retry, "\u5220\u9664");
      return;
    }
    this.checkState(json, "\u5220\u9664");
  }
  /**
   * 创建分享：先建分享拿 share_code，再单独设有效期。
   * 有效期档位只有 -1/1/3/5/7/15，没有 30 天，所以要向最近的档位取整。
   */
  async createShare(items, options = {}) {
    this.ensureLogin();
    const userId = this.uid.split("_")[0] ?? "";
    const fileIds = items.map((item) => item.id).join(",");
    await this.postForm(
      `${this.webBase}/user/allow_protocol`,
      { action: "pubshare" },
      "https://115.com/"
    ).catch(() => null);
    const json = await this.postForm(
      `${this.webBase}/share/send`,
      { user_id: userId, file_ids: fileIds, ignore_warn: "1" },
      "https://115.com/"
    );
    this.checkState(json, "\u521B\u5EFA\u5206\u4EAB");
    const data = json?.data ?? json;
    const shareCode = String(data?.share_code ?? "");
    if (!shareCode) throw new PluginError("PAN_ERROR", "115 \u672A\u8FD4\u56DE\u5206\u4EAB\u7F16\u53F7");
    const days = options.expireDays ?? 0;
    const slot = days > 0 ? [1, 3, 5, 7, 15].find((value) => value >= days) ?? 15 : -1;
    await this.postForm(
      `${this.webBase}/share/updateshare`,
      { share_code: shareCode, share_duration: String(slot) },
      "https://115.com/"
    ).catch(() => null);
    return {
      shareId: shareCode,
      url: String(data?.share_url ?? `https://115.com/s/${shareCode}`),
      passcode: String(data?.receive_code ?? data?.sys_receive_code ?? "")
    };
  }
  /** 转存别人分享。不返回新文件 id，只能重新列目录确认。 */
  async transfer(shareId, password, items, targetParentId) {
    this.ensureLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const json = await this.postForm(
      `${this.webBase}/share/receive`,
      {
        share_code: shareId,
        receive_code: password || "",
        file_id: items[0].id,
        cid: targetParentId || "0"
      },
      "https://115.com/"
    );
    this.checkState(json, "\u8F6C\u5B58");
  }
  /** 校验登录态并取昵称：GET my.115.com/?ct=ajax&ac=nav。 */
  async verify() {
    this.ensureLogin();
    const response = await request("https://my.115.com/?ct=ajax&ac=nav", {
      headers: {
        Cookie: this.cookie,
        Referer: "https://115.com/",
        "User-Agent": UA_CHROME
      }
    });
    const json = parseJson(response, "115");
    if (json?.state !== true || !json?.data?.user_id) {
      throw new PluginError("NEED_LOGIN", "115 \u767B\u5F55\u6001\u65E0\u6548\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6 Cookie");
    }
    return { nickname: String(json?.data?.user_name ?? "") };
  }
  /** 分享解析：公开分享匿名可解，带提取码时随查询串传。 */
  async resolveShare(shareId, password, parentId = "0") {
    const query = buildQuery({
      share_code: shareId,
      receive_code: password,
      offset: 0,
      limit: 100,
      asc: 0,
      cid: parentId || 0,
      format: "json"
    });
    const referer = password ? `${SHARE_REFERER}/s/${shareId}?password=${encodeURIComponent(password)}&` : `${SHARE_REFERER}/s/${shareId}`;
    const json = await this.getJson(`${this.webBase}/share/snap?${query}`, referer);
    this.checkState(json, "\u5206\u4EAB\u89E3\u6790");
    const items = (json?.data?.list ?? []).map((entry) => ({
      ...toItem(entry, "0"),
      shareId,
      shareToken: password,
      userId: String(json?.data?.userinfo?.user_id ?? "")
    }));
    return { title: String(json?.data?.shareinfo?.share_title ?? ""), items };
  }
  /** 个人盘列目录：offset 是索引分页，不是页码。 */
  async listDir(parentId = "0", keyword = "") {
    this.ensureLogin();
    const cid = parentId || "0";
    const items = [];
    for (let page = 0; page < 20; page += 1) {
      const query = buildQuery({
        aid: 1,
        cid,
        o: "user_ptime",
        asc: 0,
        offset: page * 100,
        show_dir: 1,
        limit: 100,
        snap: 0,
        natsort: 1,
        record_open_time: 1,
        count_folders: 1,
        format: "json"
      });
      const json = await this.getJson(`${this.webBase}/files?${query}`);
      this.checkState(json, "\u5217\u76EE\u5F55");
      const list = json?.data ?? [];
      for (const entry of list) {
        if (keyword && !String(entry.n).toLowerCase().includes(keyword.toLowerCase())) continue;
        items.push(toItem(entry, cid));
      }
      const total = Number(json?.count ?? 0);
      if (list.length < 100 || total > 0 && (page + 1) * 100 >= total) break;
    }
    return items;
  }
  /** 取下载直链：走电脑端加密通道，并回带 CDN Cookie。 */
  async downloadUrl(item) {
    this.ensureLogin();
    const ua = await this.clientUA();
    const timestamp = Math.floor(Date.now() / 1e3);
    if (item.shareId && item.shareToken !== void 0) {
      return this.shareDownload(item, ua, timestamp);
    }
    const pickCode = item.token ?? "";
    if (!pickCode) {
      throw new PluginError("PAN_ERROR", "115 \u6587\u4EF6\u7F3A\u5C11 pickcode\uFF0C\u8BF7\u91CD\u65B0\u5217\u4E00\u6B21\u76EE\u5F55");
    }
    const { data, key } = encode115(JSON.stringify({ pickcode: pickCode }));
    const response = await request(`${this.proBase}/app/chrome/downurl?t=${timestamp}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": ua,
        Referer: "https://115.com/",
        Cookie: this.cookie
      },
      body: `data=${encodeURIComponent(data)}`
    });
    const json = parseJson(response, "115 \u53D6\u94FE");
    this.checkState(json, "\u53D6\u4E0B\u8F7D\u94FE\u63A5");
    const encrypted = String(json?.data ?? "");
    if (!encrypted) throw new PluginError("PAN_ERROR", "115 \u672A\u8FD4\u56DE\u4E0B\u8F7D\u94FE\u63A5");
    const decoded = JSON.parse(decode115(encrypted, key));
    const info = Object.values(decoded).find((entry) => entry && entry.url?.url);
    const url = String(info?.url?.url ?? "");
    if (!url) throw new PluginError("PAN_ERROR", "115 \u672A\u8FD4\u56DE\u53EF\u7528\u76F4\u94FE");
    const guest = cdnCookie(response.setCookies);
    return {
      url,
      headers: {
        // 只带 CDN Cookie，绝不能把账号 Cookie 拼进去。
        ...guest ? { Cookie: guest } : {},
        "User-Agent": ua,
        Referer: "https://115.com/"
      },
      refreshedCredential: this.cookie || void 0
    };
  }
  async shareDownload(item, ua, timestamp) {
    const { data, key } = encode115(
      JSON.stringify({
        share_code: item.shareId,
        receive_code: item.shareToken ?? "",
        file_id: item.id
      })
    );
    const response = await request(`${this.proBase}/app/share/downurl?t=${timestamp}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": ua,
        Referer: `${SHARE_REFERER}/s/${item.shareId}`,
        ...this.cookie ? { Cookie: this.cookie } : {}
      },
      body: `data=${encodeURIComponent(data)}`
    });
    const json = parseJson(response, "115 \u5206\u4EAB\u53D6\u94FE");
    this.checkState(json, "\u5206\u4EAB\u53D6\u4E0B\u8F7D\u94FE\u63A5");
    const decoded = JSON.parse(decode115(String(json.data ?? ""), key));
    const url = String(decoded?.url?.url ?? decoded?.file_url_302 ?? decoded?.file_url ?? "");
    if (!url) throw new PluginError("PAN_ERROR", "115 \u5206\u4EAB\u672A\u8FD4\u56DE\u53EF\u7528\u76F4\u94FE");
    const guest = cdnCookie(response.setCookies);
    return {
      url,
      headers: {
        ...guest ? { Cookie: guest } : {},
        "User-Agent": ua,
        Referer: "https://115.com/"
      }
    };
  }
  /**
   * 上传：向 `sampleinitupload.php` 要 OSS PostObject 策略，再一次表单直传。
   *
   * 115 网页端没有分片，整个文件一次发完（单文件上限 5 GB），
   * 所以字节由执行环境读文件直接 POST，不经过插件中转。
   */
  async upload(parentId, name, size, source, onProgress, signal) {
    this.ensureLogin();
    if (size <= 0) throw new PluginError("EMPTY_FILE", "115 \u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    const policy = await this.postForm(
      "https://uplb.115.com/3.0/sampleinitupload.php",
      {
        filename: name,
        filesize: String(size),
        target: `U_1_${parentId || "0"}`,
        path: ""
      },
      "https://115.com/"
    );
    const host = String(policy?.host ?? "");
    const object = String(policy?.object ?? "");
    const signature = String(policy?.signature ?? "");
    const accessId = String(policy?.accessid ?? "");
    const callback = String(policy?.callback ?? "");
    if (!host || !object || !signature || !accessId) {
      throw new PluginError("UPLOAD_FAILED", "115 \u672A\u8FD4\u56DE\u4E0A\u4F20\u7B56\u7565\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    let target;
    try {
      target = new URL(host);
    } catch {
      throw new PluginError("UPLOAD_FAILED", "115 \u4E0A\u4F20\u5730\u5740\u683C\u5F0F\u5F02\u5E38");
    }
    if (!target.hostname.endsWith(".aliyuncs.com")) {
      throw new PluginError("UPLOAD_FAILED", "115 \u4E0A\u4F20\u5730\u5740\u5F02\u5E38");
    }
    const fields = [
      ["name", name],
      ["key", object],
      ["policy", String(policy.policy ?? "")],
      ["OSSAccessKeyId", accessId],
      ["success_action_status", "200"],
      ["callback", callback],
      ["signature", signature]
    ];
    const response = await postFormFile(source, target.toString(), fields, name, size, signal);
    if (response.status >= 300) {
      throw new PluginError("UPLOAD_FAILED", `115 \u4E0A\u4F20\u5931\u8D25\uFF08HTTP ${response.status}\uFF09`);
    }
    onProgress?.(size);
    let body = {};
    try {
      body = JSON.parse(response.body || "{}");
    } catch {
      body = {};
    }
    const newId = String(body?.data?.file_id ?? body?.file_id ?? "") || void 0;
    return { fileId: newId, instant: false };
  }
};

// src/net/c139.ts
var import_node_crypto7 = require("node:crypto");
var import_node_zlib2 = require("node:zlib");
init_http();
init_errors();
init_exec();
var SHARE_HOST = "https://share-kd-njs.yun.139.com";
var PERSONAL_HOST = "https://personal-kd-njs.yun.139.com";
var SHARE_KEY = Buffer.from("PVGDwmcvfs1uV3d1", "utf8");
var UA_MOBILE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var UA_PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var PART_SIZE2 = 100 * 1024 * 1024;
function md5Hex3(value) {
  return (0, import_node_crypto7.createHash)("md5").update(value, "utf8").digest("hex");
}
function encryptBody(plain, key) {
  const iv = (0, import_node_crypto7.randomBytes)(16);
  const cipher = (0, import_node_crypto7.createCipheriv)(`aes-${key.length * 8}-cbc`, key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return Buffer.concat([iv, encrypted]).toString("base64");
}
function decryptBody(raw, key) {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) return trimmed;
  const data = Buffer.from(trimmed, "base64");
  if (data.length < 32 || (data.length - 16) % 16 !== 0) {
    throw new PluginError("PAN_ERROR", "139 \u54CD\u5E94\u5BC6\u6587\u957F\u5EA6\u5F02\u5E38");
  }
  const decipher = (0, import_node_crypto7.createDecipheriv)(`aes-${key.length * 8}-cbc`, key, data.subarray(0, 16));
  let plain = Buffer.concat([decipher.update(data.subarray(16)), decipher.final()]);
  if (plain.length > 2 && plain[0] === 31 && plain[1] === 139) {
    plain = (0, import_node_zlib2.gunzipSync)(plain);
  }
  return plain.toString("utf8");
}
function encode139(value) {
  return encodeURIComponent(value).replace(/%20/g, "%20").replace(/%21/g, "!").replace(/%27/g, "'").replace(/%28/g, "(").replace(/%29/g, ")").replace(/%2A/g, "*");
}
function mcloudSign(plain) {
  const encoded = encode139(plain);
  const sorted = encoded.split("").sort((a, b) => a.charCodeAt(0) - b.charCodeAt(0)).join("");
  const base64 = Buffer.from(sorted, "utf8").toString("base64");
  const now = /* @__PURE__ */ new Date();
  const pad = (value) => String(value).padStart(2, "0");
  const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const pool = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const random = Array.from({ length: 16 }, () => pool[Math.floor(Math.random() * pool.length)]).join("");
  const sign = md5Hex3(md5Hex3(base64) + md5Hex3(`${ts}:${random}`)).toUpperCase();
  return `${ts},${random},${sign}`;
}
function authorizationOf(cookie) {
  const trimmed = cookie.trim();
  if (/^Basic\s/i.test(trimmed)) return trimmed;
  const match = /(?:^|;\s*)authorization=([^;]+)/i.exec(cookie);
  if (match) {
    const value = match[1].trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  const token = /(?:^|;\s*)auth_token=([^;]+)/i.exec(cookie)?.[1]?.trim() ?? "";
  if (token) {
    let account = "";
    const encrypted = /(?:^|;\s*)orches-i-account-encrypt=([^;]+)/i.exec(cookie)?.[1]?.trim();
    if (encrypted) {
      try {
        account = Buffer.from(decodeURIComponent(encrypted), "base64").toString("utf8").trim();
      } catch {
        account = "";
      }
    }
    if (!account) {
      account = /(?:^|;\s*)login_usernumber=([^;]+)/i.exec(cookie)?.[1]?.trim() ?? "";
    }
    if (account) {
      return `Basic ${Buffer.from(`pc:${account}:${token}`, "utf8").toString("base64")}`;
    }
  }
  return trimmed;
}
function accountOf(cookie) {
  const encrypted = /(?:^|;\s*)orches-i-account-encrypt=([^;]+)/i.exec(cookie)?.[1]?.trim();
  if (encrypted) {
    try {
      const value = Buffer.from(decodeURIComponent(encrypted), "base64").toString("utf8").trim();
      if (value) return value;
    } catch {
    }
  }
  return /(?:^|;\s*)login_usernumber=([^;]+)/i.exec(cookie)?.[1]?.trim() ?? "";
}
var SHARE_HEADERS = {
  "Content-Type": "application/json;charset=UTF-8",
  "hcy-cool-flag": "1",
  "x-deviceinfo": "||3|12.27.0|||||chrome 150.0.0.0|360X444|zh-cn|||",
  "x-huawei-channelsrc": "10245500",
  "x-mm-source": "0002",
  "User-Agent": UA_MOBILE,
  Origin: "https://yun.139.com",
  Referer: "https://yun.139.com/",
  Accept: "application/json, text/plain, */*"
};
var C139Client = class {
  constructor(credential) {
    this.shareBase = SHARE_HOST;
    this.personalBase = PERSONAL_HOST;
    this.cookie = credential;
  }
  get updatedCredential() {
    return this.cookie;
  }
  /** @internal 仅测试使用。 */
  __setHost(share, personal) {
    this.shareBase = share;
    this.personalBase = personal;
  }
  ensureLogin() {
    if (!authorizationOf(this.cookie)) {
      throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199 139 \u7F51\u76D8 Cookie\uFF08\u9700\u542B authorization \u6216 auth_token\uFF09");
    }
  }
  async shareCall(path, payload, withSign) {
    const plain = JSON.stringify(payload);
    const encrypted = encryptBody(plain, SHARE_KEY);
    const headers = {
      ...SHARE_HEADERS,
      ...withSign ? { "mcloud-sign": mcloudSign(plain) } : {}
    };
    if (withSign) {
      const auth = authorizationOf(this.cookie);
      if (auth) headers.Authorization = auth;
    }
    const response = await request(`${this.shareBase}${path}`, {
      method: "POST",
      headers,
      body: encrypted
    });
    const text3 = decryptBody(response.body.toString("utf8"), SHARE_KEY);
    const json = parseJson({ ...response, body: Buffer.from(text3, "utf8") }, "139");
    const code = String(json?.resultCode ?? "0");
    if (code !== "0") {
      throw new PluginError("PAN_ERROR", `139 \u63A5\u53E3\u5931\u8D25\uFF08${code}\uFF09\uFF1A${json?.desc ?? ""}`);
    }
    return json;
  }
  /** 个人盘请求：明文 JSON + 全套渠道头。 */
  async personalCall(path, payload) {
    this.ensureLogin();
    const plain = JSON.stringify(payload);
    const response = await request(`${this.personalBase}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json;charset=UTF-8",
        Authorization: authorizationOf(this.cookie),
        "mcloud-sign": mcloudSign(plain),
        "mcloud-version": "7.17.9",
        "mcloud-client": "10701",
        "mcloud-channel": "1000101",
        "mcloud-route": "001",
        "x-yun-module-type": "100",
        "x-yun-api-version": "v1",
        "x-yun-svc-type": "1",
        "x-SvcType": "1",
        "x-yun-channel-source": "10000034",
        "x-yun-app-channel": "10000034",
        "x-huawei-channelSrc": "10000034",
        caller: "web",
        "x-inner-ntwk": "2",
        "CMS-DEVICE": "default",
        "x-m4c-src": "10002",
        "x-m4c-caller": "PC",
        "X-Deviceinfo": "||9|7.17.9|chrome|116.0.0.0|2cdaf7ada9e353c70eba99092e177991||windows 10||zh-CN|||",
        "x-yun-client-info": "||9|7.17.9|chrome|116.0.0.0|2cdaf7ada9e353c70eba99092e177991||windows 10||zh-CN|||dW5kZWZpbmVk||",
        "INNER-HCY-ROUTER-HTTPS": "1",
        "X-Requested-With": "mark.via",
        "User-Agent": UA_PC,
        Origin: "https://yun.139.com",
        Referer: "https://yun.139.com/"
      },
      body: plain
    });
    const json = parseJson(response, "139");
    const code = String(json?.code ?? "0000");
    if (json?.success === false || code !== "0000" && code !== "0") {
      throw new PluginError("PAN_ERROR", `139 \u63A5\u53E3\u5931\u8D25\uFF08${code}\uFF09\uFF1A${json?.message ?? ""}`);
    }
    return json;
  }
  /** 校验登录态：用个人盘列目录接口（它带全套鉴权头，失败即未登录）。 */
  async verify() {
    this.ensureLogin();
    await this.personalCall("/hcy/file/list", {
      pageInfo: { pageSize: 1, pageCursor: null },
      orderBy: "updated_at",
      orderDirection: "DESC",
      parentFileId: "/"
    });
    return { nickname: "" };
  }
  /** 分享解析：先匿名取标题与明文提取码，再分页列目录。 */
  async resolveShare(shareId, password, parentId = "root") {
    let passwd = password.trim();
    let title = "";
    if (!passwd) {
      try {
        const general = await this.shareCall(
          "/yun-share/richlifeApp/devapp/IOutLink/getOutLinkGeneral",
          { getOutLinkGeneralReq: { linkID: shareId, isPasswd: 1, account: "" } },
          false
        );
        const entry = general?.data?.getOutLinkGeneralResp?.outLinkGeneral?.[0];
        title = String(entry?.lkName ?? "");
        passwd = String(entry?.passwd ?? "");
      } catch {
      }
    }
    const items = [];
    let begin = 1;
    for (let page = 0; page < 20; page += 1) {
      const json = await this.shareCall(
        "/yun-share/richlifeApp/devapp/IOutLink/getOutLinkInfoV6",
        {
          getOutLinkInfoReq: {
            account: "",
            linkID: shareId,
            passwd,
            caSrt: 1,
            coSrt: 1,
            srtDr: 0,
            bNum: begin,
            pCaID: parentId || "root",
            eNum: begin + 199
          }
        },
        false
      );
      for (const folder of json?.data?.caLst ?? []) {
        items.push({
          id: String(folder.caID),
          name: String(folder.caName),
          size: 0,
          isDir: true,
          shareId,
          shareToken: passwd,
          parentId: "root"
        });
      }
      const files = json?.data?.coLst ?? [];
      for (const file of files) {
        items.push({
          id: String(file.coID),
          name: String(file.coName),
          size: Number(file.coSize ?? 0),
          isDir: Number(file.coType) === 2,
          shareId,
          shareToken: passwd,
          parentId: "root"
        });
      }
      if (files.length < 200) break;
      begin += 200;
    }
    return { title, items };
  }
  /** 个人盘列目录：游标分页，`null` 即末页。 */
  async listDir(parentId = "/", keyword = "") {
    const dir = parentId || "/";
    const items = [];
    let cursor = null;
    for (let page = 0; page < 20; page += 1) {
      const json = await this.personalCall("/hcy/file/list", {
        pageInfo: { pageSize: 100, pageCursor: cursor },
        orderBy: "updated_at",
        orderDirection: "DESC",
        parentFileId: dir
      });
      for (const entry of json?.data?.items ?? []) {
        if (keyword && !String(entry.name).toLowerCase().includes(keyword.toLowerCase())) continue;
        items.push({
          id: String(entry.fileId),
          name: String(entry.name),
          size: Number(entry.size ?? 0),
          isDir: entry.type === "folder",
          parentId: dir,
          modifyTime: entry.updatedAt ? String(entry.updatedAt) : void 0
        });
      }
      const next = json?.data?.nextPageCursor;
      if (!next || next === cursor) break;
      cursor = String(next);
    }
    return items;
  }
  async downloadUrl(item) {
    const headers = { "User-Agent": UA_PC, Referer: "https://yun.139.com/" };
    if (item.shareId) {
      const json2 = await this.shareCall(
        "/yun-share/richlifeApp/devapp/IOutLink/dlFromOutLinkV3",
        {
          dlFromOutLinkReqV3: {
            account: accountOf(this.cookie),
            linkID: item.shareId,
            coIDLst: { item: [item.id] },
            commonAccountInfo: { account: accountOf(this.cookie), accountType: 1 }
          }
        },
        true
      );
      const url2 = String(json2?.data?.redrUrl ?? "");
      if (!url2) throw new PluginError("PAN_ERROR", "139 \u5206\u4EAB\u672A\u8FD4\u56DE\u6709\u6548\u76F4\u94FE");
      return { url: url2, headers };
    }
    const json = await this.personalCall("/hcy/file/getDownloadUrl", { fileId: item.id });
    const url = String(json?.data?.url ?? "");
    if (!url) throw new PluginError("PAN_ERROR", "139 \u7F51\u76D8\u53D6\u94FE\u5931\u8D25");
    return { url, headers, refreshedCredential: this.cookie || void 0 };
  }
  // ---------- 写操作 ----------
  /** 新建文件夹：与上传预创建共用端点，靠 `type` 区分。 */
  async mkdir(parentId, name) {
    this.ensureLogin();
    const json = await this.personalCall("/hcy/file/create", {
      parentFileId: parentId || "/",
      name,
      description: "",
      type: "folder",
      fileRenameMode: "force_rename"
    });
    const fileId = String(json?.data?.fileId ?? "");
    if (!fileId) throw new PluginError("PAN_ERROR", "139 \u7F51\u76D8\u672A\u8FD4\u56DE\u65B0\u5EFA\u76EE\u5F55\u7684 id");
    return fileId;
  }
  /** 重命名：只看整体成功标志，不校验 data。 */
  async rename(itemId, newName) {
    this.ensureLogin();
    await this.personalCall("/hcy/file/update", { fileId: itemId, name: newName, description: "" });
  }
  /** 移动：返回 taskId，要轮询到 Succeed 或进度满。 */
  async move(itemIds, destParentId) {
    this.ensureLogin();
    const json = await this.personalCall("/hcy/file/batchMove", {
      fileIds: itemIds,
      toParentFileId: destParentId || "/"
    });
    await this.waitTask(String(json?.data?.taskId ?? ""), "\u79FB\u52A8");
  }
  /** 删除：进回收站，不需要传父目录。 */
  async remove(items) {
    this.ensureLogin();
    const json = await this.personalCall("/hcy/recyclebin/batchTrash", {
      fileIds: items.map((item) => item.id)
    });
    await this.waitTask(String(json?.data?.taskId ?? ""), "\u5220\u9664");
  }
  /**
   * 等待批处理任务完成。
   * 成功条件是状态 Succeed 或进度 100%；任一子项 errCode 非 0000 即失败。
   */
  async waitTask(taskId, action) {
    if (!taskId) return;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await sleep(attempt === 0 ? 500 : 800);
      const json = await this.personalCall("/hcy/task/get", { taskId });
      const info = json?.data?.taskInfo;
      const status = String(info?.status ?? "");
      const progress = Number(info?.progress ?? 0);
      const results = json?.data?.batchFileResults ?? [];
      const failed = results.find(
        (item) => item?.errCode !== void 0 && item?.errCode !== null && String(item.errCode) !== "0000"
      );
      if (failed) {
        throw new PluginError("PAN_ERROR", `139 ${action}\u5931\u8D25\uFF08${failed.errCode}\uFF09`);
      }
      if (status === "Succeed" || progress >= 100) return;
    }
    throw new PluginError("PAN_ERROR", `139 \u7B49\u5F85${action}\u5B8C\u6210\u8D85\u65F6`);
  }
  /**
   * 创建分享。提取码由服务端生成，不能指定。
   * `period` 是天数，永久时字段要整个省略，而不是发 0 或 -1。
   * body 被包在 `getOutLinkReq` 下，签名按这个完整外层算。
   */
  async createShare(items, options = {}) {
    this.ensureLogin();
    const account = accountOf(this.cookie);
    const days = options.expireDays ?? 0;
    const request2 = {
      subLinkType: 0,
      encrypt: 1,
      coIDLst: items.filter((item) => !item.isDir).map((item) => item.id),
      caIDLst: items.filter((item) => item.isDir).map((item) => item.id),
      pubType: 1,
      dedicatedName: options.title || "\u5206\u4EAB\u6587\u4EF6",
      periodUnit: 1,
      viewerLst: [],
      extInfo: { isWatermark: 0, shareChannel: "3001" },
      commonAccountInfo: { account, accountType: 1 }
    };
    if (days > 0) request2.period = Math.min(days, 30);
    const json = await this.personalCall("/orchestration/personalCloud-rebuild/outlink/v1.0/getOutLink", {
      getOutLinkReq: request2
    });
    const entry = json?.data?.getOutLinkRes?.getOutLinkResSet?.[0];
    const url = String(entry?.linkUrl ?? "");
    if (!url) throw new PluginError("PAN_ERROR", "139 \u7F51\u76D8\u672A\u8FD4\u56DE\u5206\u4EAB\u94FE\u63A5");
    return {
      shareId: String(entry?.linkID ?? ""),
      url,
      passcode: String(entry?.passwd ?? "")
    };
  }
  /**
   * 转存别人分享：先建批处理任务，再轮询任务详情。
   * `contentInfoList` 的元素要加前导 `/`，`catalogInfoList` 不加。
   */
  async transfer(shareId, _password, items, targetParentId) {
    this.ensureLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const account = accountOf(this.cookie);
    const taskInfo = {
      contentInfoList: items.filter((item) => !item.isDir).map((item) => `/${item.id}`),
      catalogInfoList: items.filter((item) => item.isDir).map((item) => item.id),
      newCatalogID: targetParentId || "/",
      linkID: shareId,
      newCatalogName: "\u624B\u673A\u56FE\u7247",
      needPassword: true
    };
    const created = await this.shareCall(
      "/yun-share/richlifeApp/devapp/IBatchOprTask/createOuterLinkBatchOprTask",
      {
        createOuterLinkBatchOprTaskReq: {
          msisdn: account,
          ownerAccount: "",
          taskType: 1,
          taskInfo,
          linkID: shareId,
          needPassword: true
        },
        commonAccountInfo: { account, accountType: 1 }
      },
      true
    );
    const taskId = String(created?.data?.taskID ?? "");
    if (!taskId) return;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await sleep(attempt === 0 ? 500 : 1e3);
      const json = await this.shareCall(
        "/yun-share/richlifeApp/devapp/IBatchOprTask/queryBatchOprTaskDetail",
        {
          queryBatchOprTaskDetailReq: { taskID: taskId, msisdn: account },
          commonAccountInfo: { account, accountType: 1 }
        },
        true
      );
      const task = json?.data?.batchOprTask;
      const progress = Number(task?.progress ?? 0);
      if (progress >= 100 && Number(task?.taskStatus ?? 0) === 2) return;
    }
    throw new PluginError("PAN_ERROR", "139 \u7B49\u5F85\u8F6C\u5B58\u5B8C\u6210\u8D85\u65F6");
  }
  /**
   * 上传：create（含秒传判定）→ 分批取分片地址 → 逐片 PUT → complete。
   *
   * 分片地址自带签名，PUT 时不能带账号凭证，但必须带 Origin/Referer。
   */
  async upload(parentId, name, size, source, onProgress, signal) {
    this.ensureLogin();
    if (size <= 0) throw new PluginError("EMPTY_FILE", "139 \u7F51\u76D8\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    const partSize = size > 30 * 1024 * 1024 * 1024 ? 512 * 1024 * 1024 : PART_SIZE2;
    const count = Math.max(1, Math.ceil(size / partSize));
    const contentHash = await wholeSha256(source, size);
    const partInfos = Array.from({ length: Math.min(count, 100) }, (_, index) => ({
      partNumber: index + 1,
      partSize: Math.min(partSize, size - index * partSize),
      parallelHashCtx: { partOffset: index * partSize }
    }));
    const created = await this.personalCall("/hcy/file/create", {
      contentHash,
      contentHashAlgorithm: "SHA256",
      contentType: "application/octet-stream",
      parallelUpload: false,
      partInfos,
      size,
      parentFileId: parentId || "/",
      name,
      type: "file",
      fileRenameMode: "auto_rename"
    });
    const fileId = String(created?.data?.fileId ?? "");
    if (created?.data?.exist === true) {
      throw new PluginError("UPLOAD_FAILED", `139 \u7F51\u76D8\u5DF2\u6709\u540C\u540D\u6587\u4EF6\uFF1A${name}\uFF0C\u8BF7\u6539\u540D\u540E\u91CD\u8BD5`);
    }
    if (created?.data?.rapidUpload === true) {
      onProgress?.(size);
      return { fileId, instant: true };
    }
    const uploadId = String(created?.data?.uploadId ?? "");
    if (!fileId || !uploadId) throw new PluginError("UPLOAD_FAILED", "139 \u7F51\u76D8\u672A\u521B\u5EFA\u4E0A\u4F20\u4EFB\u52A1");
    const urls = /* @__PURE__ */ new Map();
    for (const info of created?.data?.partInfos ?? []) {
      urls.set(Number(info.partNumber), String(info.uploadUrl ?? ""));
    }
    for (let batch = 100; batch < count; batch += 100) {
      const requestParts = Array.from({ length: Math.min(100, count - batch) }, (_, index) => {
        const partNumber = batch + index + 1;
        const offset = (partNumber - 1) * partSize;
        return {
          partNumber,
          partSize: Math.min(partSize, size - offset),
          parallelHashCtx: { partOffset: offset }
        };
      });
      const json = await this.personalCall("/hcy/file/getUploadUrl", {
        fileId,
        uploadId,
        partInfos: requestParts
      });
      for (const info of json?.data?.partInfos ?? []) {
        urls.set(Number(info.partNumber), String(info.uploadUrl ?? ""));
      }
    }
    let sent = 0;
    for (let partNumber = 1; partNumber <= count; partNumber += 1) {
      if (signal?.aborted) throw new PluginError("CANCELLED", "\u5DF2\u53D6\u6D88\u4E0A\u4F20");
      const url = urls.get(partNumber);
      if (!url) throw new PluginError("UPLOAD_FAILED", `139 \u7F51\u76D8\u672A\u8FD4\u56DE\u7B2C ${partNumber} \u7247\u7684\u4E0A\u4F20\u5730\u5740`);
      const start = (partNumber - 1) * partSize;
      const stop = Math.min(size, start + partSize);
      const response = await sendRange(source, {
        url,
        method: "PUT",
        // 地址已自带签名，只带必要来源头；多带账号凭证会被拒。
        headers: { "Content-Type": "application/octet-stream", Origin: "https://yun.139.com", Referer: "https://yun.139.com/" },
        start,
        stop
      });
      if (response.status < 200 || response.status >= 300) {
        throw new PluginError("UPLOAD_FAILED", `139 \u4E0A\u4F20\u5931\u8D25\uFF08HTTP ${response.status}\uFF09`);
      }
      sent = stop;
      onProgress?.(sent);
    }
    await this.personalCall("/hcy/file/complete", {
      contentHash,
      contentHashAlgorithm: "SHA256",
      fileId,
      uploadId
    });
    onProgress?.(size);
    return { fileId, instant: false };
  }
};
async function wholeSha256(source, size) {
  if (source.local) {
    const { createReadStream: createReadStream3 } = await import("node:fs");
    return new Promise((resolve, reject) => {
      const hash = (0, import_node_crypto7.createHash)("sha256");
      const stream = createReadStream3(source.path);
      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("end", () => resolve(hash.digest("hex")));
      stream.on("error", reject);
    });
  }
  const { hostCall: hostCall8 } = await Promise.resolve().then(() => __toESM(require_dist()));
  const quoted = `'${source.path.replace(/'/g, `'\\''`)}'`;
  const result = await hostCall8("host.bash", {
    command: `sha256sum -- ${quoted} | cut -d' ' -f1`,
    timeout: Math.min(300, Math.max(60, Math.ceil(size / (10 * 1024 * 1024))))
  });
  const value = result.output.trim().split(/\s+/)[0] ?? "";
  if (!/^[0-9a-f]{64}$/i.test(value)) {
    throw new PluginError("HASH_FAILED", "139 \u4E0A\u4F20\u65E0\u6CD5\u8BA1\u7B97\u6587\u4EF6\u6458\u8981");
  }
  return value.toLowerCase();
}

// src/net/guangya.ts
init_http();
init_files();
init_errors();
var API2 = "https://api.guangyapan.com";
var ACCOUNT = "https://account.guangyapan.com";
var WEB = "https://www.guangyapan.com";
var CLIENT_ID2 = "aMe-8VSlkrbQXpUR";
var PAGE_SIZE = 100;
var PENDING_CODES = /* @__PURE__ */ new Set(["145", "146", "147", "155", "163"]);
var CODE_HINT = {
  "157": "\u7F51\u76D8\u7A7A\u95F4\u4E0D\u8DB3",
  "200": "\u5206\u4EAB\u5DF2\u53D6\u6D88\u6216\u4E0D\u53EF\u8BBF\u95EE",
  "201": "\u5206\u4EAB\u5DF2\u8FC7\u671F",
  "202": "\u5206\u4EAB\u4E0D\u53EF\u8BBF\u95EE",
  "205": "\u5206\u4EAB\u4E0B\u8F7D\u53D7\u9650\uFF0C\u9700\u8981\u767B\u5F55\u8F6C\u5B58",
  "206": "\u5206\u4EAB\u4E0B\u8F7D\u53D7\u9650\uFF0C\u9700\u8981\u767B\u5F55\u8F6C\u5B58",
  "207": "\u5206\u4EAB\u8005\u672A\u5F00\u542F\u514D\u767B\u5F55\u4E0B\u8F7D\uFF0C\u9700\u8981\u767B\u5F55\u8F6C\u5B58",
  "209": "\u63D0\u53D6\u7801\u9519\u8BEF\u6216\u7F3A\u5931",
  "504": "\u5206\u4EAB\u4E0B\u8F7D\u53D7\u9650"
};
function randomHex2(length) {
  return Array.from({ length }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
}
function newDeviceSign(deviceId) {
  return `wdi10.${deviceId}${randomHex2(32)}`;
}
function deviceIdFromSign(sign, fallback) {
  const index = sign.indexOf(".");
  if (index < 0) return fallback;
  const rest = sign.slice(index + 1);
  return rest.length >= 32 ? rest.slice(0, 32) : fallback;
}
function normalizePhone(raw) {
  const value = raw.trim();
  if (/^\d{11}$/.test(value)) return `+86 ${value}`;
  if (value.startsWith("+86")) return `+86 ${value.slice(3).replace(/\D/g, "")}`;
  return value;
}
function parseCredential2(raw) {
  const trimmed = raw.trim().replace(/^Bearer\s+/i, "");
  if (trimmed.startsWith("{")) {
    try {
      const json = JSON.parse(trimmed);
      return {
        accessToken: json.access_token ?? json.accessToken ?? "",
        refreshToken: json.refresh_token ?? json.refreshToken ?? "",
        deviceId: json.device_id ?? json.deviceId ?? "",
        deviceSign: json.device_sign ?? json.deviceSign ?? ""
      };
    } catch {
    }
  }
  return { accessToken: trimmed, refreshToken: "", deviceId: "", deviceSign: "" };
}
function businessHeaders(deviceId, token) {
  const headers = {
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    "User-Agent": UA_CHROME,
    Origin: WEB,
    Referer: `${WEB}/`,
    dt: "4",
    traceparent: `00-${randomHex2(32)}-${randomHex2(16)}-01`,
    did: deviceId
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
function pickId(entry) {
  for (const key of ["fileId", "file_id", "id", "resId", "resourceId"]) {
    const value = entry?.[key];
    if (value !== void 0 && value !== null && String(value) !== "") return String(value);
  }
  return "";
}
function pickName(entry) {
  for (const key of ["fileName", "name", "filename", "dirName", "title"]) {
    const value = entry?.[key];
    if (value !== void 0 && value !== null && String(value) !== "") return String(value);
  }
  return "";
}
function pickSize(entry) {
  for (const key of ["fileSize", "size", "file_size"]) {
    const value = Number(entry?.[key]);
    if (Number.isFinite(value) && value > 0) return value;
  }
  return 0;
}
function isFolder(entry, name) {
  const resType = String(entry?.resType ?? "");
  if (resType === "2") return true;
  if (resType === "1") return false;
  for (const key of ["isDir", "isdir", "dir", "isFolder", "folder"]) {
    if (typeof entry?.[key] === "boolean") return entry[key];
  }
  const type = String(entry?.type ?? entry?.fileType ?? "");
  if (["folder", "dir", "directory", "0"].includes(type)) return true;
  if (entry?.dirName) return true;
  return !name.includes(".") && String(entry?.dirType ?? "") === "1";
}
var GuangYaClient = class {
  constructor(raw) {
    this.apiBase = API2;
    this.accountBase = ACCOUNT;
    this.credential = parseCredential2(raw);
    this.deviceId = this.credential.deviceId || randomHex2(32);
    this.deviceSign = this.credential.deviceSign || newDeviceSign(this.deviceId);
  }
  get updatedCredential() {
    if (!this.credential.accessToken) return "";
    return JSON.stringify({
      access_token: this.credential.accessToken,
      refresh_token: this.credential.refreshToken,
      device_id: this.deviceId,
      device_sign: this.deviceSign
    });
  }
  /** @internal 仅测试使用。 */
  __setHost(api, account) {
    this.apiBase = api;
    this.accountBase = account;
  }
  ensureLogin() {
    if (!this.credential.accessToken) {
      throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u767B\u5F55\u5149\u9E2D\u8D26\u53F7");
    }
  }
  async call(path, body, token) {
    const response = await request(`${this.apiBase}${path}`, {
      method: "POST",
      headers: businessHeaders(this.deviceId, token),
      body: JSON.stringify(body ?? {})
    });
    const json = parseJson(response, "\u5149\u9E2D");
    return json;
  }
  /** 业务码是字符串；`156`（秒传）要单独放行。 */
  checkBusiness(json, action, allow = []) {
    const code = String(json?.code ?? "");
    if (json?.success === false && json?.error) {
      throw new PluginError("PAN_ERROR", `\u5149\u9E2D${action}\u5931\u8D25\uFF1A${json.error}`);
    }
    if (code === "" || code === "0" || allow.includes(code)) return json?.data;
    if (code === "207") {
      throw new PluginError("SHARE_RESTRICTED", "\u5206\u4EAB\u8005\u672A\u5F00\u542F\u514D\u767B\u5F55\u4E0B\u8F7D\uFF0C\u9700\u8981\u767B\u5F55\u540E\u8F6C\u5B58");
    }
    throw new PluginError(
      "PAN_ERROR",
      `\u5149\u9E2D${action}\u5931\u8D25\uFF08${code}${CODE_HINT[code] ? ` ${CODE_HINT[code]}` : ""}\uFF09`
    );
  }
  /** 校验登录态：GET /v1/user/me。 */
  async verify() {
    this.ensureLogin();
    const response = await request(`${this.accountBase}/v1/user/me`, {
      headers: this.accountHeaders()
    });
    const json = parseJson(response, "\u5149\u9E2D\u8D26\u53F7");
    const data = json?.data ?? json;
    const nickname = String(data?.name ?? data?.nickname ?? data?.username ?? "");
    if (!nickname && json?.error) {
      throw new PluginError("NEED_LOGIN", `\u5149\u9E2D\u767B\u5F55\u6001\u65E0\u6548\uFF1A${json.error}`);
    }
    return { nickname };
  }
  /** 分享解析：提取码换访问令牌 → 游标翻页。 */
  async resolveShare(shareId, password, parentId = "") {
    const tokenJson = await this.call("/userres/v1/get_share_access_token", {
      shareId,
      code: password || ""
    });
    const accessToken = String(
      tokenJson?.data?.accessToken ?? tokenJson?.data?.access_token ?? ""
    );
    if (!accessToken) {
      throw new PluginError("PAN_ERROR", "\u5149\u9E2D\u5206\u4EAB\u94FE\u63A5\u65E0\u6548\u6216\u63D0\u53D6\u7801\u9519\u8BEF");
    }
    let title = "";
    try {
      const summary = await this.call("/userres/v1/get_share_summary", { shareId });
      title = String(summary?.data?.title ?? summary?.data?.shareName ?? "");
    } catch {
    }
    const items = [];
    let cursor = null;
    let previous = null;
    for (let page = 0; page < 1e3; page += 1) {
      const body = {
        parentId: parentId || "",
        pageSize: PAGE_SIZE,
        orderBy: 0,
        sortType: 0,
        accessToken
      };
      if (cursor !== null) body.cursor = /^\d+$/.test(String(cursor)) ? Number(cursor) : cursor;
      const json = await this.call("/userres/v1/get_share_page_files_list", body);
      this.checkBusiness(json, "\u8BFB\u53D6\u5206\u4EAB\u5217\u8868");
      const data = json?.data ?? {};
      const list = data.list ?? data.items ?? data.files ?? data.records ?? data.content ?? [];
      for (const entry of list) {
        const name = pickName(entry);
        const id = pickId(entry);
        if (!id) continue;
        items.push({
          id,
          name,
          size: pickSize(entry),
          isDir: isFolder(entry, name),
          token: accessToken,
          shareId,
          shareToken: accessToken,
          parentId: ""
        });
      }
      const next = data.cursor;
      const hasMore = data.hasMore !== void 0 ? Boolean(data.hasMore) : next !== void 0 && next !== null && String(next) !== previous;
      if (!hasMore || next === void 0 || next === null || String(next) === previous) break;
      previous = String(next);
      cursor = next;
    }
    return { title, items };
  }
  /** 个人盘列目录：`page` 从 0 递增。 */
  async listDir(parentId = "", keyword = "") {
    this.ensureLogin();
    const items = [];
    for (let page = 0; page < 100; page += 1) {
      const json = await this.call(
        "/userres/v1/file/get_file_list",
        { parentId: parentId || "", page, pageSize: PAGE_SIZE, orderBy: 0, sortType: 0 },
        this.credential.accessToken
      );
      const data = this.checkBusiness(json, "\u8BFB\u53D6\u76EE\u5F55");
      const list = data?.list ?? data?.items ?? data?.files ?? [];
      for (const entry of list) {
        const name = pickName(entry);
        if (keyword && !name.toLowerCase().includes(keyword.toLowerCase())) continue;
        const id = pickId(entry);
        if (!id) continue;
        items.push({
          id,
          name,
          size: pickSize(entry),
          isDir: isFolder(entry, name),
          parentId: parentId || ""
        });
      }
      const total = Number(data?.total ?? 0);
      if (list.length < PAGE_SIZE || total > 0 && (page + 1) * PAGE_SIZE >= total) break;
    }
    return items;
  }
  async downloadUrl(item) {
    const headers = { "User-Agent": UA_CHROME, Referer: `${WEB}/` };
    const readUrl = (data2) => {
      for (const key of ["signedURL", "signedUrl", "downloadUrl", "download_url", "url", "cdnUrl"]) {
        const value = data2?.[key];
        if (value && typeof value === "string") return value;
      }
      return "";
    };
    if (item.shareId) {
      const json2 = await this.call("/userres/v1/get_share_download_url", {
        fileId: item.id,
        accessToken: item.shareToken ?? item.token ?? ""
      });
      const data2 = this.checkBusiness(json2, "\u83B7\u53D6\u5206\u4EAB\u4E0B\u8F7D\u94FE\u63A5");
      const url2 = readUrl(data2);
      if (!url2) throw new PluginError("PAN_ERROR", "\u5149\u9E2D\u672A\u8FD4\u56DE\u4E0B\u8F7D\u5730\u5740");
      return { url: url2, headers };
    }
    this.ensureLogin();
    const json = await this.call(
      "/userres/v1/get_res_download_url",
      { fileId: item.id },
      this.credential.accessToken
    );
    const data = this.checkBusiness(json, "\u83B7\u53D6\u4E0B\u8F7D\u94FE\u63A5");
    const url = readUrl(data);
    if (!url) throw new PluginError("PAN_ERROR", "\u5149\u9E2D\u672A\u8FD4\u56DE\u4E0B\u8F7D\u5730\u5740");
    return { url, headers, refreshedCredential: this.updatedCredential || void 0 };
  }
  // ---------- 写操作 ----------
  /**
   * 等待异步任务。
   * 完成是 status=2 且内部 code=0；status=3 或 status=2 但 code 非 0 都是失败。
   */
  async waitTask(taskId, action) {
    if (!taskId) return;
    for (let attempt = 0; attempt < 80; attempt += 1) {
      await sleep(750);
      const json = await this.call(
        "/userres/v1/get_task_status",
        { taskId },
        this.credential.accessToken
      );
      const data = this.checkBusiness(json, `\u67E5\u8BE2${action}\u8FDB\u5EA6`);
      if (!data) continue;
      const status = Number(data.status ?? 0);
      const detailCode = Number(data.detail?.code ?? 0);
      if (status === 2 && detailCode === 0) return;
      if (status === 3 || status === 2 && detailCode !== 0) {
        throw new PluginError(
          "PAN_ERROR",
          `\u5149\u9E2D${action}\u5931\u8D25${data.detail?.msg ? `\uFF1A${data.detail.msg}` : ""}`
        );
      }
    }
    throw new PluginError("PAN_ERROR", `\u5149\u9E2D\u7B49\u5F85${action}\u5B8C\u6210\u8D85\u65F6`);
  }
  /** 新建文件夹。根目录 parentId 是空串。 */
  async mkdir(parentId, name) {
    this.ensureLogin();
    const json = await this.call(
      "/userres/v1/file/create_dir",
      { parentId: parentId || "", dirName: name, failIfNameExist: true },
      this.credential.accessToken
    );
    const data = this.checkBusiness(json, "\u65B0\u5EFA\u6587\u4EF6\u5939");
    const id = String(data?.fileId ?? data?.id ?? "");
    if (!id || String(data?.resType ?? "") === "1") {
      throw new PluginError("PAN_ERROR", "\u5149\u9E2D\u672A\u521B\u5EFA\u6587\u4EF6\u5939\uFF0C\u8BF7\u68C0\u67E5\u662F\u5426\u5B58\u5728\u540C\u540D\u6587\u4EF6");
    }
    return id;
  }
  /** 重命名。文件与文件夹同一个端点。 */
  async rename(itemId, newName) {
    this.ensureLogin();
    const json = await this.call(
      "/userres/v1/file/rename",
      { fileId: itemId, newName },
      this.credential.accessToken
    );
    const data = this.checkBusiness(json, "\u91CD\u547D\u540D");
    await this.waitTask(String(data?.taskId ?? ""), "\u91CD\u547D\u540D");
  }
  /** 移动。 */
  async move(itemIds, destParentId) {
    this.ensureLogin();
    const json = await this.call(
      "/userres/v1/file/move_file",
      { fileIds: itemIds, parentId: destParentId || "" },
      this.credential.accessToken
    );
    const data = this.checkBusiness(json, "\u79FB\u52A8");
    await this.waitTask(String(data?.taskId ?? ""), "\u79FB\u52A8");
  }
  /** 删除。 */
  async remove(items) {
    this.ensureLogin();
    const json = await this.call(
      "/userres/v1/file/delete_file",
      { fileIds: items.map((item) => item.id) },
      this.credential.accessToken
    );
    const data = this.checkBusiness(json, "\u5220\u9664");
    await this.waitTask(String(data?.taskId ?? ""), "\u5220\u9664");
  }
  /** 创建分享。`validateDuration` 0 表示永久；有无提取码靠 `shareType` 区分。 */
  async createShare(items, options = {}) {
    this.ensureLogin();
    const code = options.passcode ?? "";
    const json = await this.call(
      "/userres/v1/share_file",
      {
        fileIds: items.map((item) => item.id),
        title: options.title || "\u5206\u4EAB\u6587\u4EF6",
        validateDuration: Math.min(options.expireDays ?? 0, 30),
        shareType: code ? 1 : 0,
        code,
        autoFillCode: false,
        trafficLimit: "0",
        maxRestoreCount: 0,
        downloadType: 1
      },
      this.credential.accessToken
    );
    const data = this.checkBusiness(json, "\u521B\u5EFA\u5206\u4EAB");
    const shareId = String(data?.shareId ?? data?.id ?? "");
    const url = String(data?.shareUrl ?? "") || (shareId ? `${WEB}/s/${shareId}` : "");
    if (!url) throw new PluginError("PAN_ERROR", "\u5149\u9E2D\u672A\u8FD4\u56DE\u5206\u4EAB\u94FE\u63A5");
    return { shareId, url, passcode: String(data?.code ?? code) };
  }
  /**
   * 转存别人分享。
   * body 里的 `accessToken` 是分享访问令牌，与 Authorization 的账号令牌不是一回事。
   */
  async transfer(_shareId, password, items, targetParentId) {
    this.ensureLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const shareToken = String(items[0].shareToken ?? items[0].token ?? password ?? "");
    const json = await this.call(
      "/userres/v1/restore_share",
      {
        accessToken: shareToken,
        fileIds: items.map((item) => item.id),
        parentId: targetParentId || ""
      },
      this.credential.accessToken
    );
    const data = this.checkBusiness(json, "\u8F6C\u5B58");
    await this.waitTask(String(data?.taskId ?? ""), "\u8F6C\u5B58");
  }
  /**
   * 上传：建任务（含秒传）→ OSS 分片 → 轮询 taskId 直到落库。
   */
  async upload(parentId, name, size, source, onProgress, signal) {
    this.ensureLogin();
    if (size <= 0) throw new PluginError("EMPTY_FILE", "\u5149\u9E2D\u4E91\u76D8\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    const digests = await hashFile(source.path, source.local);
    const created = await this.call(
      "/nd.bizuserres.s/v1/get_res_center_token",
      {
        capacity: 2,
        name,
        parentId: parentId || "",
        res: { fileSize: size, md5: digests.md5 }
      },
      this.credential.accessToken
    );
    const data = this.checkBusiness(created, "\u521B\u5EFA\u4E0A\u4F20\u4EFB\u52A1", ["156"]);
    const taskId = String(data?.taskId ?? "");
    if (!taskId) throw new PluginError("UPLOAD_FAILED", "\u5149\u9E2D\u672A\u8FD4\u56DE\u4E0A\u4F20\u4EFB\u52A1");
    const instant = String(created?.code ?? "") === "156";
    const creds = data?.creds ?? data;
    const endpoint = String(creds?.fullEndPoint ?? creds?.endPoint ?? "");
    const bucket = String(creds?.bucketName ?? "");
    const objectKey = String(creds?.objectPath ?? "").replace(/^\//, "");
    const securityToken = String(creds?.sessionToken ?? "");
    const accessKey = String(creds?.accessKeyID ?? creds?.accessKeyId ?? "");
    const secretKey = String(creds?.secretAccessKey ?? "");
    if (!instant) {
      if (!endpoint || !bucket || !objectKey || !accessKey || !secretKey) {
        throw new PluginError("UPLOAD_FAILED", "\u5149\u9E2D\u672A\u8FD4\u56DE\u5B8C\u6574\u4E0A\u4F20\u51ED\u636E");
      }
      const base = endpoint.startsWith("http") ? endpoint : `https://${endpoint}`;
      const host = new URL(base).host;
      const hostWithBucket = host.startsWith(`${bucket}.`) ? host : `${bucket}.${host}`;
      await s3Multipart(
        {
          endpoint: `https://${hostWithBucket}`,
          bucket,
          objectKey,
          accessKey,
          secretKey,
          securityToken,
          region: ""
        },
        { path: source.path, local: source.local, size, mime: guessMime(name) },
        onProgress,
        signal
      );
    }
    for (let attempt = 0; attempt < 180; attempt += 1) {
      await sleep(1e3);
      const info = await this.call(
        "/nd.bizuserres.s/v1/file/get_info_by_task_id",
        { taskId },
        this.credential.accessToken
      );
      const code = String(info?.code ?? "");
      if (PENDING_CODES.has(code)) continue;
      const fileData = this.checkBusiness(info, "\u786E\u8BA4\u4E0A\u4F20\u7ED3\u679C");
      const fileId = String(fileData?.fileId ?? "");
      if (fileId) {
        onProgress?.(size);
        return { fileId, instant };
      }
    }
    throw new PluginError("UPLOAD_FAILED", "\u5149\u9E2D\u4E0A\u4F20\u786E\u8BA4\u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u5728\u7F51\u76D8\u91CC\u786E\u8BA4");
  }
  // ---------- 短信验证码登录 ----------
  accountHeaders() {
    return {
      "Content-Type": "application/json",
      "X-Client-Id": CLIENT_ID2,
      "X-Client-Version": "0.0.1",
      "X-Device-Id": encodeURIComponent(deviceIdFromSign(this.deviceSign, this.deviceId)),
      "X-Device-Model": "chrome%2F131.0.0.0",
      "X-Device-Name": "PC-Chrome",
      "X-Device-Sign": encodeURIComponent(this.deviceSign),
      "X-Os-Version": "Win32",
      "X-Platform-Version": "1",
      "X-Protocol-Version": "301",
      "X-Sdk-Version": "9.1.3",
      Accept: "application/json, text/plain, */*",
      "Accept-Language": "zh-CN",
      Origin: WEB,
      Referer: `${WEB}/`,
      "User-Agent": UA_CHROME
    };
  }
  async accountCall(path, body, extra) {
    const response = await request(`${this.accountBase}${path}`, {
      method: "POST",
      headers: { ...this.accountHeaders(), ...extra ?? {} },
      body: JSON.stringify(body ?? {})
    });
    return parseJson(response, "\u5149\u9E2D\u8D26\u53F7");
  }
  async initCaptcha(action, meta) {
    const json = await this.accountCall("/v1/shield/captcha/init", {
      client_id: CLIENT_ID2,
      action,
      device_id: this.deviceId,
      captcha_token: "",
      meta
    });
    const token = String(json?.captcha_token ?? json?.data?.captcha_token ?? "");
    const url = String(json?.url ?? json?.data?.url ?? "");
    if (url) {
      throw new PluginError(
        "CAPTCHA_REQUIRED",
        "\u5149\u9E2D\u8981\u6C42\u5B8C\u6210\u7F51\u9875\u4EBA\u673A\u9A8C\u8BC1\uFF0C\u63D2\u4EF6\u5185\u65E0\u6CD5\u901A\u8FC7\u3002\u8BF7\u6539\u7528\u7C98\u8D34 Cookie \u7684\u65B9\u5F0F\u767B\u5F55"
      );
    }
    return { token, url };
  }
  async sendSmsCode(phone) {
    const normalized = normalizePhone(phone);
    if (!/^\+\d+ \d+$/.test(normalized)) {
      throw new PluginError("PARAM_INVALID", "\u8BF7\u8F93\u5165\u6B63\u786E\u7684\u624B\u673A\u53F7");
    }
    const captcha = await this.initCaptcha("POST:/v1/auth/verification", {
      phone_number: normalized
    });
    const json = await this.accountCall(
      "/v1/auth/verification",
      { client_id: CLIENT_ID2, phone_number: normalized, target: "ANY" },
      { "X-Captcha-Token": captcha.token }
    );
    const verificationId = String(json?.verification_id ?? json?.data?.verification_id ?? "");
    if (!verificationId) {
      throw new PluginError("PAN_ERROR", `\u5149\u9E2D\u53D1\u9001\u9A8C\u8BC1\u7801\u5931\u8D25\uFF1A${json?.error ?? json?.message ?? "\u672A\u8FD4\u56DE\u51ED\u8BC1"}`);
    }
    return {
      platform: "guangya",
      phone: normalized,
      deviceId: this.deviceId,
      creditKey: verificationId,
      smsToken: captcha.token,
      message: json?.is_user === false ? "\u9A8C\u8BC1\u7801\u5DF2\u53D1\u9001\uFF08\u8BE5\u53F7\u7801\u5C1A\u672A\u6CE8\u518C\uFF0C\u5C06\u81EA\u52A8\u521B\u5EFA\u8D26\u53F7\uFF09" : "\u9A8C\u8BC1\u7801\u5DF2\u53D1\u9001",
      createdAt: Date.now()
    };
  }
  async loginWithSms(challenge, code) {
    const value = code.trim();
    if (!/^\d{4,8}$/.test(value)) {
      throw new PluginError("PARAM_INVALID", "\u8BF7\u8F93\u5165\u6536\u5230\u7684\u9A8C\u8BC1\u7801");
    }
    const verified = await this.accountCall("/v1/auth/verification/verify", {
      client_id: CLIENT_ID2,
      verification_id: challenge.creditKey,
      verification_code: value
    });
    const verificationToken = String(
      verified?.verification_token ?? verified?.data?.verification_token ?? ""
    );
    if (!verificationToken) {
      throw new PluginError("LOGIN_FAILED", `\u5149\u9E2D\u9A8C\u8BC1\u7801\u6821\u9A8C\u5931\u8D25\uFF1A${verified?.error ?? verified?.message ?? ""}`);
    }
    let captchaToken = "";
    try {
      const captcha = await this.initCaptcha("POST:/v1/auth/signin", {
        username: challenge.phone
      });
      captchaToken = captcha.token;
    } catch (error) {
      if (error instanceof PluginError && error.code === "CAPTCHA_REQUIRED") throw error;
    }
    const signin = await this.accountCall(
      "/v1/auth/signin",
      {
        client_id: CLIENT_ID2,
        username: challenge.phone,
        verification_code: value,
        verification_token: verificationToken
      },
      captchaToken ? { "X-Captcha-Token": captchaToken } : {}
    );
    const accessToken = String(
      signin?.access_token ?? signin?.accessToken ?? signin?.data?.access_token ?? signin?.data?.accessToken ?? ""
    );
    if (!accessToken) {
      throw new PluginError(
        "LOGIN_FAILED",
        `\u5149\u9E2D\u767B\u5F55\u5931\u8D25\uFF1A${signin?.error ?? signin?.message ?? "\u672A\u8FD4\u56DE\u8BBF\u95EE\u4EE4\u724C"}`
      );
    }
    this.credential = {
      accessToken,
      refreshToken: String(signin?.refresh_token ?? signin?.data?.refresh_token ?? ""),
      deviceId: this.deviceId,
      deviceSign: this.deviceSign
    };
    return { credential: this.updatedCredential, nickname: challenge.phone };
  }
};

// src/net/lanzou.ts
init_http();
init_errors();
var PC_HOST = "https://pc.woozooo.com";
var MYDISK_PATH = "/mydisk.php";
var MYDISK_FILES_PATH = "/mydisk.php?item=files&action=index";
var ROOT_FOLDER_ID = "-1";
var MAX_REDIRECTS = 8;
var RE_SHARE_HOST = /^(?:[a-z0-9-]+\.)*(?:lanzou[a-z0-9-]*|lan[zs]o[ux]|lanzn|woozooo)\.(?:com|net|org|cn)$/i;
var RE_TITLE = /<title>([^<]+)<\/title>/i;
var RE_IFRAME = /<iframe[^>]+src=["']([^"']+)["']/i;
var RE_ARG1 = /\barg1\s*=\s*'([0-9A-Fa-f]{40})'/;
var RE_SUBDIR = /(?:folderlink|mbxfolder).+?href="\/([^"]+)"[^>]*>\s*(.+?)</gi;
var ACW_POS = [
  15,
  35,
  29,
  24,
  33,
  16,
  1,
  38,
  10,
  9,
  19,
  31,
  40,
  27,
  22,
  23,
  25,
  13,
  6,
  11,
  39,
  18,
  20,
  8,
  14,
  21,
  32,
  26,
  2,
  30,
  7,
  4,
  17,
  5,
  3,
  28,
  34,
  37,
  12,
  36
];
var ACW_MASK = "3000176000856006061501533003690027800375";
function acwScV2(arg1) {
  const chars = arg1.split("");
  const arranged = new Array(chars.length);
  for (let index = 0; index < chars.length; index += 1) {
    const position = ACW_POS.indexOf(index + 1);
    if (position >= 0) arranged[position] = chars[index];
  }
  let out = "";
  const source = arranged.join("");
  for (let i = 0; i + 1 < source.length && i + 1 < ACW_MASK.length; i += 2) {
    const left = Number.parseInt(source.slice(i, i + 2), 16);
    const right = Number.parseInt(ACW_MASK.slice(i, i + 2), 16);
    out += (left ^ right).toString(16).padStart(2, "0");
  }
  return out;
}
var CookieJar = class {
  constructor() {
    this.hosts = /* @__PURE__ */ new Map();
  }
  absorb(host, setCookies) {
    if (!setCookies.length) return;
    const store = this.hosts.get(host) ?? /* @__PURE__ */ new Map();
    for (const raw of setCookies) {
      const pair = raw.split(";")[0].trim();
      const eq = pair.indexOf("=");
      if (eq <= 0) continue;
      store.set(pair.slice(0, eq), pair.slice(eq + 1));
    }
    this.hosts.set(host, store);
  }
  set(host, name, value) {
    const store = this.hosts.get(host) ?? /* @__PURE__ */ new Map();
    store.set(name, value);
    this.hosts.set(host, store);
  }
  header(host, extra) {
    const store = this.hosts.get(host);
    const parts = store ? [...store].map(([key, value]) => `${key}=${value}`) : [];
    if (extra) parts.push(extra);
    return parts.join("; ");
  }
};
function absolutize(base, location) {
  if (location.startsWith("//")) return `https:${location}`;
  if (/^https?:\/\//i.test(location)) return location;
  try {
    return new URL(location, base).toString();
  } catch {
    return location;
  }
}
function isLanzouHost(url) {
  try {
    return RE_SHARE_HOST.test(new URL(url).hostname);
  } catch {
    return false;
  }
}
function isLockedPage(html) {
  return html.includes("\u8BF7\u8F93\u5165\u5BC6\u7801") || html.includes('id="pwbox"') || html.includes("input_password") || html.includes("\u5BC6\u7801\u4E0D\u6B63\u786E");
}
function parseSize(text3) {
  const match = /([\d.]+)\s*([KMGT]?)/i.exec(text3);
  if (!match) return 0;
  const value = Number.parseFloat(match[1]);
  const unit = (match[2] || "").toUpperCase();
  const power = { "": 0, K: 1, M: 2, G: 3, T: 4 }[unit] ?? 0;
  return Math.round(value * 1024 ** power);
}
function jsParam(html, key) {
  const literal = new RegExp(`['"]${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}['"]\\s*:\\s*(?:'([^']*)'|"([^"]*)"|([^,}\\s]+))`, "g");
  let value = "";
  for (const match of html.matchAll(literal)) {
    const candidate = match[1] ?? match[2] ?? match[3] ?? "";
    if (candidate) value = candidate.trim();
  }
  if (value) return value;
  return jsVarValue(html, key);
}
function jsVarValue(html, name) {
  const pattern = new RegExp(
    `(?:(?:var|let|const)\\s+)?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*=\\s*(?:'([^']*)'|"([^"]*)"|([^;\\s]+))\\s*;?`,
    "g"
  );
  let value = "";
  for (const match of html.matchAll(pattern)) {
    const candidate = match[1] ?? match[2] ?? match[3] ?? "";
    if (candidate) value = candidate.trim();
  }
  return value;
}
function stripNotes(html) {
  let text3 = html.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
  let out = "";
  let quote = "";
  for (let i = 0; i < text3.length; i += 1) {
    const char = text3[i];
    if (quote) {
      out += char;
      if (char === quote && text3[i - 1] !== "\\") quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      out += char;
      continue;
    }
    if (char === "/" && text3[i + 1] === "/") {
      while (i < text3.length && text3[i] !== "\n") i += 1;
      out += "\n";
      continue;
    }
    out += char;
  }
  return out;
}
function parseFormObject(html) {
  let best = null;
  for (const match of html.matchAll(/data[:\s]+(\{[^}]+\})/g)) {
    if (!best || match[1].length > best.length) best = match[1];
  }
  if (!best) return null;
  const fields = {};
  for (const match of best.matchAll(/['"]([^'"]+)['"]\s*:\s*('?[^' },]*)/g)) {
    const key = match[1];
    let value = match[2].trim();
    if (value.startsWith("'") || value.startsWith('"')) value = value.slice(1, -1);
    if (!value) {
      fields[key] = "";
      continue;
    }
    if (/^\d+$/.test(value)) {
      fields[key] = value;
      continue;
    }
    const resolved = jsVarValue(html, value);
    fields[key] = resolved || value;
  }
  return Object.keys(fields).length ? fields : null;
}
var LanzouClient = class {
  constructor(credential) {
    this.jar = new CookieJar();
    /** 每个 host 只允许过一�� acw_sc__v2 挑战。 */
    this.challenged = /* @__PURE__ */ new Set();
    /** 仅测试用：把 PC 站点指向替身服务。 */
    this.pcHost = PC_HOST;
    this.cookie = credential;
  }
  /** @internal 仅测试使用。 */
  __setHost(host) {
    this.pcHost = host;
  }
  get mydiskUrl() {
    return `${this.pcHost}${MYDISK_PATH}`;
  }
  get mydiskFilesUrl() {
    return `${this.pcHost}${MYDISK_FILES_PATH}`;
  }
  get updatedCredential() {
    return this.cookie;
  }
  hasLogin() {
    return /phpdisk_info=\S{16,}/i.test(this.cookie);
  }
  ensureLogin() {
    if (!this.hasLogin()) {
      throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199\u84DD\u594F\u4E91 Cookie\uFF08\u9700\u542B ylogin \u4E0E phpdisk_info\uFF09");
    }
    for (const part of this.cookie.split(";")) {
      const trimmed = part.trim();
      const eq = trimmed.indexOf("=");
      if (eq > 0) this.jar.set("pc.woozooo.com", trimmed.slice(0, eq), trimmed.slice(eq + 1));
    }
  }
  /** 手动跟随重定向，逐跳收集 Set-Cookie；遇到 acw_sc__v2 挑战先算 Cookie 再重放。 */
  async fetchFollowing(startUrl, options = {}) {
    let current = startUrl;
    let method = options.method ?? "GET";
    let body = options.body;
    const max = options.max ?? MAX_REDIRECTS;
    for (let hop = 0; hop < max; hop += 1) {
      const url = new URL(current);
      if (!isLanzouHost(current)) {
        throw new PluginError("PAN_ERROR", `\u84DD\u594F\u5206\u4EAB\u94FE\u63A5\u65E0\u6548\uFF1A\u8DF3\u8F6C\u5230\u4E86\u975E\u84DD\u594F\u57DF\u540D ${url.hostname}`);
      }
      const cookie = this.jar.header(url.host);
      const response = await request(current, {
        method,
        headers: {
          "User-Agent": UA_CHROME,
          Referer: options.referer ?? current,
          Origin: url.origin,
          ...cookie ? { Cookie: cookie } : {},
          ...body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}
        },
        body,
        maxRedirects: 0
      });
      this.jar.absorb(url.host, response.setCookies);
      const location = String(response.headers.location ?? "");
      if (response.status >= 300 && response.status < 400 && location) {
        current = absolutize(current, location);
        method = "GET";
        body = void 0;
        continue;
      }
      const html = response.body.toString("utf8");
      const arg1 = RE_ARG1.exec(html)?.[1];
      if (arg1 && !this.challenged.has(url.host)) {
        this.challenged.add(url.host);
        this.jar.set(url.host, "acw_sc__v2", acwScV2(arg1));
        continue;
      }
      return { html, finalUrl: current, status: response.status, headers: response.headers };
    }
    throw new PluginError("PAN_ERROR", "\u84DD\u594F\u9875\u9762\u8DF3\u8F6C\u6B21\u6570\u8FC7\u591A");
  }
  async unlock(shareUrl, password) {
    return this.fetchFollowing(shareUrl, {
      method: "POST",
      body: buildQuery({ pwd: password }),
      referer: shareUrl,
      max: 4
    });
  }
  parseTitle(html, fallback) {
    const raw = RE_TITLE.exec(html)?.[1] ?? "";
    const title = raw.replace(/\s*-\s*蓝奏云\s*/g, "").replace(/蓝奏云/g, "").trim();
    if (!title || title.includes("\u5BC6\u7801")) return fallback;
    return title;
  }
  /** 校验登录态：mydisk 页面能抓到 uid/vei 即有效。 */
  async verify() {
    this.ensureLogin();
    const { uid } = await this.fetchUidVei();
    return { nickname: uid };
  }
  /** 分享解析：文件名与大小在分页接口里，子目录只在 HTML 上。 */
  async resolveShare(shareId, password, parentId = "0") {
    const folderKey = parentId && parentId !== "0" ? parentId.replace(/^d:/, "") : "";
    let shareUrl = folderKey ? `https://www.lanzoux.com/${folderKey}` : `https://www.lanzoux.com/${shareId}`;
    if (!/^https?:\/\//i.test(shareUrl)) shareUrl = `https://${shareUrl}`;
    let page = await this.fetchFollowing(shareUrl);
    if (isLockedPage(page.html)) {
      if (!password) {
        throw new PluginError("PAN_ERROR", "\u8FD9\u4E2A\u84DD\u594F\u5206\u4EAB\u9700\u8981\u63D0\u53D6\u7801");
      }
      page = await this.unlock(shareUrl, password);
      if (isLockedPage(page.html)) {
        throw new PluginError("PAN_ERROR", "\u84DD\u594F\u63D0\u53D6\u7801\u4E0D\u6B63\u786E");
      }
    }
    const finalUrl = new URL(page.finalUrl);
    const origin = finalUrl.origin;
    const shareKey = finalUrl.pathname.split("/").filter(Boolean).pop() ?? shareId;
    const title = this.parseTitle(page.html, shareId);
    const isFolder2 = page.html.includes("filemoreajax") || page.html.includes('class="filemore"') || page.html.includes("file_more") || shareKey.startsWith("b");
    if (!isFolder2) {
      const name = jsParam(page.html, "filename") || title;
      const sizeText = jsParam(page.html, "filesize");
      return {
        title,
        items: [
          {
            id: `f:${shareId}`,
            name,
            size: parseSize(sizeText),
            isDir: false,
            path: page.finalUrl,
            token: password,
            shareId,
            shareToken: password,
            parentId: "0"
          }
        ]
      };
    }
    const items = [];
    for (const match of page.html.matchAll(RE_SUBDIR)) {
      const key = match[1].replace(/^\//, "");
      const name = match[2].replace(/<[^>]+>/g, "").trim();
      if (key) {
        items.push({
          id: `d:${key}`,
          name: name || key,
          size: 0,
          isDir: true,
          path: `${origin}/${key}`,
          shareId,
          shareToken: password,
          parentId: "0"
        });
      }
    }
    const lx = jsParam(page.html, "lx") || "2";
    const fid = jsParam(page.html, "fid") || shareKey;
    const t = jsParam(page.html, "t");
    const k = jsParam(page.html, "k");
    if (!t || !k) {
      throw new PluginError("PAN_ERROR", "\u84DD\u594F\u5206\u4EAB\u9875\u7F3A\u5C11\u4E0B\u8F7D\u53C2\u6570\uFF0C\u53EF\u80FD\u662F\u9875\u9762\u7ED3\u6784\u53D8\u5316");
    }
    let withPwd = password;
    for (let pg = 1; pg <= 500; pg += 1) {
      const body = buildQuery({ lx, fid, t, k, pwd: withPwd, pg });
      const response = await request(`${origin}/filemoreajax.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": UA_CHROME,
          Referer: page.finalUrl,
          Origin: origin,
          "X-Requested-With": "XMLHttpRequest",
          Cookie: this.jar.header(finalUrl.host)
        },
        body
      });
      this.jar.absorb(finalUrl.host, response.setCookies);
      const json = JSON.parse(response.body.toString("utf8") || "{}");
      const zt = Number(json?.zt ?? 0);
      if (zt === 1) {
        const added = [];
        for (const entry of json?.text ?? []) {
          const name = String(entry.name_all ?? entry.name ?? "");
          const fileId = String(entry.id ?? "");
          if (!fileId) continue;
          added.push({
            id: `f:${fileId}`,
            name,
            size: parseSize(String(entry.size ?? "")),
            isDir: false,
            path: `${origin}/${fileId}`,
            token: withPwd,
            shareId,
            shareToken: withPwd,
            parentId: "0",
            modifyTime: entry.time ? String(entry.time) : void 0
          });
        }
        if (added.length === 0) break;
        items.push(...added);
        continue;
      }
      if (zt === 3 && withPwd) {
        withPwd = "";
        pg -= 1;
        continue;
      }
      if (zt === 4 && pg === 1) {
        await sleep(800);
        if (pg <= 2) {
          pg -= 1;
          continue;
        }
      }
      if (zt === 2 || pg > 1) break;
      throw new PluginError("PAN_ERROR", `\u84DD\u594F\u76EE\u5F55\u8BFB\u53D6\u5931\u8D25\uFF1A${json?.info ?? zt}`);
    }
    return { title, items };
  }
  /** 个人盘列目录：task=47 列文件夹、task=5 列文件。 */
  async listDir(parentId = "0", keyword = "") {
    this.ensureLogin();
    const { uid, vei } = await this.fetchUidVei();
    const folderId = parentId && parentId !== "0" ? parentId.replace(/^d:/, "") : ROOT_FOLDER_ID;
    const items = [];
    const folders = await this.doupload(uid, vei, { task: 47, folder_id: folderId }, true);
    for (const entry of folders?.text ?? []) {
      const id = String(entry.folder_id ?? entry.id ?? "");
      const name = String(entry.name ?? "");
      if (!id) continue;
      if (keyword && !name.toLowerCase().includes(keyword.toLowerCase())) continue;
      items.push({ id: `d:${id}`, name, size: 0, isDir: true, parentId });
    }
    for (let pg = 1; pg <= 1e3; pg += 1) {
      const page = await this.doupload(uid, vei, { task: 5, folder_id: folderId, pg }, true);
      const list = page?.text ?? [];
      if (!list.length) break;
      for (const entry of list) {
        const name = String(entry.name_all ?? entry.name ?? "");
        if (keyword && !name.toLowerCase().includes(keyword.toLowerCase())) continue;
        items.push({
          id: `f:${String(entry.id ?? "")}`,
          name,
          size: parseSize(String(entry.size ?? "")),
          isDir: false,
          parentId,
          modifyTime: entry.time ? String(entry.time) : void 0
        });
      }
      if (list.length < 20) break;
    }
    return items;
  }
  /** uid / vei 每次现抓，它们与会话绑定。 */
  async fetchUidVei() {
    const response = await request(this.mydiskFilesUrl, {
      headers: {
        Cookie: this.jar.header("pc.woozooo.com") || this.cookie,
        "User-Agent": UA_CHROME,
        Referer: this.mydiskUrl,
        Origin: this.pcHost
      }
    });
    this.jar.absorb("pc.woozooo.com", response.setCookies);
    const html = response.body.toString("utf8");
    const uid = /uid['"]?\s*[=:]\s*['"]?(\d{1,20})/.exec(html)?.[1] ?? "";
    const vei = /vei['"]?\s*[=:]\s*['"]?([A-Za-z0-9_\-+/=]{1,256})/.exec(html)?.[1] ?? "";
    if (!uid || !vei) {
      throw new PluginError("NEED_LOGIN", "\u84DD\u594F\u767B\u5F55\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u586B\u5199 Cookie");
    }
    return { uid, vei };
  }
  async doupload(uid, vei, form, allowEnd = false) {
    const response = await request(`${this.pcHost}/doupload.php?${buildQuery({ uid, vei })}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: this.jar.header("pc.woozooo.com") || this.cookie,
        "User-Agent": UA_CHROME,
        Referer: this.mydiskUrl,
        Origin: this.pcHost,
        "X-Requested-With": "XMLHttpRequest"
      },
      body: buildQuery(form)
    });
    this.jar.absorb("pc.woozooo.com", response.setCookies);
    const json = JSON.parse(response.body.toString("utf8") || "{}");
    const zt = Number(json?.zt ?? 0);
    if (zt === 1) return json;
    if (zt === 2 && allowEnd) return json;
    if (zt === 9) throw new PluginError("NEED_LOGIN", "\u84DD\u594F\u767B\u5F55\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u586B\u5199 Cookie");
    if (zt === 4) throw new PluginError("PAN_ERROR", "\u84DD\u594F\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    throw new PluginError("PAN_ERROR", `\u84DD\u594F\u63A5\u53E3\u5931\u8D25\uFF1A${String(json?.info ?? zt).replace(/<[^>]+>/g, "")}`);
  }
  /**
   * 取下载直链。
   *
   * 分享内文件走完整匿名链路；个人盘文件没有官方取链接口，
   * 蓝奏的做法是先建分享再走同一套链路。
   */
  async downloadUrl(item) {
    let shareUrl = item.path ?? "";
    let password = item.shareToken ?? item.token ?? "";
    if (!item.shareId) {
      const created = await this.createShareLink(item.id);
      shareUrl = created.url;
      password = created.password;
    }
    if (!shareUrl.startsWith("http")) {
      throw new PluginError("PAN_ERROR", "\u84DD\u594F\u6587\u4EF6\u7F3A\u5C11\u9875\u9762\u5730\u5740\uFF0C\u8BF7\u91CD\u65B0\u89E3\u6790\u5206\u4EAB");
    }
    let page = await this.fetchFollowing(shareUrl);
    if (isLockedPage(page.html) && password) {
      page = await this.unlock(shareUrl, password);
    }
    if (!RE_IFRAME.test(page.html)) {
      const fileKey = item.id.replace(/^f:/, "");
      if (page.html.includes("filemoreajax") && fileKey) {
        const origin2 = new URL(page.finalUrl).origin;
        page = await this.fetchFollowing(`${origin2}/${fileKey}`);
      }
    }
    const iframeSrc = RE_IFRAME.exec(page.html)?.[1] ?? "";
    let referer = page.finalUrl;
    let sourceHtml = page.html;
    let host = new URL(page.finalUrl).hostname;
    if (iframeSrc) {
      const iframeUrl = absolutize(page.finalUrl, iframeSrc);
      const iframeHost = new URL(iframeUrl).hostname;
      if (iframeHost !== host) {
        throw new PluginError("PAN_ERROR", "\u84DD\u594F\u4E0B\u8F7D\u9875\u9762\u5730\u5740\u5F02\u5E38");
      }
      const iframe = await this.fetchFollowing(iframeUrl);
      sourceHtml = iframe.html;
      referer = iframe.finalUrl;
      host = iframeHost;
    }
    const fileId = /(?:ajaxm|ajaxfile)\.php\?file=(\d+)/.exec(sourceHtml)?.[1] ?? /<input name="file" value="(\d+)"/.exec(sourceHtml)?.[1] ?? /\b(?:f_id|fid)\s*=\s*['"]?(\d+)['"]?/i.exec(sourceHtml)?.[1] ?? /file=(\d+)/.exec(sourceHtml)?.[1];
    if (!fileId) throw new PluginError("PAN_ERROR", "\u84DD\u594F\u6587\u4EF6\u9875\u7F3A\u5C11\u6587\u4EF6\u6807\u8BC6");
    const origin = new URL(page.finalUrl).origin;
    const domain1 = jsVarValue(sourceHtml, "domain1");
    const domain2 = jsVarValue(sourceHtml, "domain2");
    const ajaxUrl = (domain1.includes("/ajax") ? domain1 : "") || (domain2.includes("/ajax") ? domain2 : "") || /https?:\/\/[^'"\s]+\/(?:ajaxm|ajaxfiles?)\.php\?file=\d+/.exec(sourceHtml)?.[0] || `${origin}${/(\/ajax(?:m|files?)\.php(?:\?file=\d+\b)?)/i.exec(sourceHtml)?.[1] ?? `/ajaxm.php?file=${fileId}`}`;
    const cleaned = stripNotes(sourceHtml);
    const form = parseFormObject(cleaned) ?? parseFormObject(sourceHtml);
    const withPwd = Boolean(password) && !iframeSrc;
    let body;
    if (form) {
      const fields = { ...form };
      if (withPwd) {
        fields.p = password;
        fields.kd = "1";
      }
      body = buildQuery(fields);
    } else {
      const sign = jsParam(sourceHtml, "wp_sign") || jsParam(sourceHtml, "sign") || jsParam(sourceHtml, "ajaxdata");
      const signs = jsParam(sourceHtml, "signs") || jsParam(sourceHtml, "ajaxdata") || jsParam(sourceHtml, "websignkey");
      body = buildQuery({
        action: "downprocess",
        sign,
        signs,
        websignkey: jsParam(sourceHtml, "ajaxdata") || jsParam(sourceHtml, "websignkey"),
        websign: jsParam(sourceHtml, "websign"),
        kd: jsParam(sourceHtml, "kdns") || "1",
        ves: "1"
      });
    }
    const ajax = await this.postAjax(ajaxUrl, body, referer, origin);
    const dom = String(ajax?.dom ?? "");
    const relative = String(ajax?.url ?? "").replace(/^\//, "");
    if (Number(ajax?.zt ?? 0) !== 1 || !dom || !relative || relative.includes("://")) {
      throw new PluginError("PAN_ERROR", `\u84DD\u594F\u53D6\u94FE\u5931\u8D25\uFF1A${String(ajax?.inf ?? "\u672A\u77E5\u539F\u56E0").replace(/<[^>]+>/g, "")}`);
    }
    const jump = `${new URL(dom).origin}/file/${relative}`;
    const finalUrl = await this.probe(jump, origin, host);
    return {
      url: finalUrl,
      headers: { "User-Agent": UA_CHROME, Referer: `${origin}/` }
    };
  }
  /** 404/405/407 时换一个 ajax 接口重试一次。 */
  async postAjax(ajaxUrl, body, referer, origin) {
    const send2 = async (target) => {
      const host = new URL(target.startsWith("http") ? target : `${origin}${target}`).hostname;
      const response = await request(target.startsWith("http") ? target : `${origin}${target}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": UA_CHROME,
          Referer: referer,
          Origin: origin,
          "X-Requested-With": "XMLHttpRequest",
          Cookie: this.jar.header(host)
        },
        body
      });
      this.jar.absorb(host, response.setCookies);
      const text3 = response.body.toString("utf8");
      let json = {};
      try {
        json = JSON.parse(text3);
      } catch {
        json = {};
      }
      return { status: response.status, json };
    };
    const absolute = ajaxUrl.startsWith("http") ? ajaxUrl : `${origin}${ajaxUrl}`;
    const first = await send2(absolute);
    if ([404, 405, 407].includes(first.status)) {
      const fallback = /ajaxfiles?\.php/i.test(absolute) ? absolute.replace(/ajaxfiles?\.php/i, "ajaxm.php") : absolute.replace(/ajaxm\.php/i, "ajaxfile.php");
      if (fallback !== absolute) return (await send2(fallback)).json;
    }
    return first.json;
  }
  /** HEAD 逐跳探测，直到拿到非 HTML 的最终地址；遇到验证页按规则处理。 */
  async probe(startUrl, shareOrigin, startHost) {
    let current = startUrl;
    const seen = /* @__PURE__ */ new Set();
    for (let hop = 0; hop < MAX_REDIRECTS; hop += 1) {
      const url = new URL(current);
      const cookie = this.jar.header(url.hostname, "down_ip=1");
      const key = `${current}|${cookie}`;
      if (seen.has(key)) throw new PluginError("PAN_ERROR", "\u84DD\u594F\u4E0B\u8F7D\u5730\u5740\u51FA\u73B0\u5FAA\u73AF\u8DF3\u8F6C");
      seen.add(key);
      const response = await request(current, {
        method: "HEAD",
        headers: {
          "User-Agent": UA_CHROME,
          Referer: `${shareOrigin}/`,
          Cookie: cookie
        },
        maxRedirects: 0
      });
      this.jar.absorb(url.hostname, response.setCookies);
      const location = String(response.headers.location ?? "");
      if (response.status >= 300 && response.status < 400 && location) {
        current = absolutize(current, location);
        continue;
      }
      const contentType = String(response.headers["content-type"] ?? "");
      if (response.status === 403 || response.status === 404 || response.status === 410) {
        throw new PluginError("PAN_ERROR", "\u84DD\u594F\u76F4\u94FE\u5DF2\u5931\u6548");
      }
      if (response.status === 429) {
        throw new PluginError("PAN_ERROR", "\u84DD\u594F\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      }
      if (contentType.includes("text/html") && (response.status === 200 || response.status === 206)) {
        const page = await this.fetchFollowing(current, { max: 3 });
        const arg1 = RE_ARG1.exec(page.html)?.[1];
        if (arg1 && !this.challenged.has(url.hostname)) {
          this.challenged.add(url.hostname);
          this.jar.set(url.hostname, "acw_sc__v2", acwScV2(arg1));
          continue;
        }
        if (page.html.includes("\u9A8C\u8BC1\u5E76\u4E0B\u8F7D")) {
          const next = await this.submitVerify(page.html, page.finalUrl, shareOrigin);
          if (next) {
            current = next;
            continue;
          }
        }
        throw new PluginError("PAN_ERROR", "\u84DD\u594F\u4E0B\u8F7D\u9875\u9700\u8981\u4EBA\u5DE5\u9A8C\u8BC1\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      }
      void startHost;
      return current;
    }
    throw new PluginError("PAN_ERROR", "\u84DD\u594F\u4E0B\u8F7D\u5730\u5740\u8DF3\u8F6C\u6B21\u6570\u8FC7\u591A");
  }
  /** 「验证并下载」页：等 2 秒再提交，按钮出现后才有效。 */
  async submitVerify(html, pageUrl, shareOrigin) {
    const file = /['"]?file['"]?\s*:\s*['"]([^'"]+)['"]/.exec(html)?.[1] ?? "";
    const sign = /['"]?sign['"]?\s*:\s*['"]([^'"]+)['"]/.exec(html)?.[1] ?? /<input name="sign" value="([^"]+)"/.exec(html)?.[1] ?? jsVarValue(html, "sign");
    if (!file || !sign) return "";
    await sleep(2e3);
    const url = new URL(pageUrl);
    const response = await request(`${url.origin}/ajax.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": UA_CHROME,
        Referer: pageUrl,
        Origin: url.origin,
        "X-Requested-With": "XMLHttpRequest",
        Cookie: this.jar.header(url.hostname)
      },
      body: buildQuery({ file, el: "2", sign })
    });
    this.jar.absorb(url.hostname, response.setCookies);
    const json = JSON.parse(response.body.toString("utf8") || "{}");
    const next = String(json?.url ?? "");
    if (Number(json?.zt ?? 0) === 1 && next && !next.startsWith("?")) {
      return absolutize(`${shareOrigin}/`, next);
    }
    return "";
  }
  /** 个人盘取链的前置：task=22 建一个带密码的分享。 */
  async createShareLink(itemId) {
    const result = await this.createShare(
      [{ id: itemId, name: "", size: 0, isDir: false }],
      {}
    );
    return { url: result.url, password: result.passcode };
  }
  // ---------- 写操作 ----------
  /** @internal 仅测试使用。 */
  __shareFromInfo(info, pathKey) {
    return this.shareFromInfo(info, pathKey);
  }
  /** 从分享接口的 info 对象解出链接与提取码。onof 为 "0" 时提取码不可信。 */
  shareFromInfo(info, pathKey) {
    const path = String(info?.[pathKey] ?? "");
    if (!path) throw new PluginError("PAN_ERROR", "\u84DD\u594F\u672A\u8FD4\u56DE\u5206\u4EAB\u94FE\u63A5");
    const onof = String(info?.onof ?? "").trim();
    const pwdEnabled = !("onof" in (info ?? {})) || onof !== "0" && onof.toLowerCase() !== "false";
    const passcode = pwdEnabled ? String(info?.pwd ?? "") : "";
    const host = String(info?.is_newd ?? "");
    if (path.includes("://")) return { url: path, passcode };
    const base = host.includes("://") ? host : `https://${host || "pan.lanzoui.com"}`;
    const url = path.startsWith("/") ? `${base.replace(/\/+$/, "")}${path}` : `${base.replace(/\/+$/, "")}/${path}`;
    return { url, passcode };
  }
  /** 新建文件夹：task=2，新目录 id 在 text 字段且是纯数字。 */
  async mkdir(parentId, name) {
    this.ensureLogin();
    const { uid, vei } = await this.fetchUidVei();
    const json = await this.doupload(uid, vei, {
      task: 2,
      parent_id: parentId || "-1",
      folder_name: name,
      folder_description: ""
    });
    const id = String(json?.text ?? "").trim();
    if (!/^\d+$/.test(id)) {
      throw new PluginError("PAN_ERROR", "\u84DD\u594F\u672A\u8FD4\u56DE\u65B0\u6587\u4EF6\u5939\u4FE1\u606F");
    }
    return id;
  }
  /** 重命名：文件 task=46，文件夹 task=4。 */
  async rename(itemId, newName, isDir = false) {
    this.ensureLogin();
    const { uid, vei } = await this.fetchUidVei();
    if (isDir) {
      await this.doupload(uid, vei, {
        task: 4,
        folder_id: itemId,
        folder_name: newName,
        folder_description: ""
      });
      return;
    }
    await this.doupload(uid, vei, { task: 46, file_id: itemId, file_name: newName, type: 2 });
  }
  /** 移动：只有文件版本（task=20），文件夹平台不支持。 */
  async move(itemIds, destParentId) {
    this.ensureLogin();
    const { uid, vei } = await this.fetchUidVei();
    for (const itemId of itemIds) {
      await this.doupload(uid, vei, { task: 20, folder_id: destParentId || "-1", file_id: itemId });
    }
  }
  /** 删除：文件 task=6，文件夹 task=3，都只能逐个删。 */
  async remove(items) {
    this.ensureLogin();
    const { uid, vei } = await this.fetchUidVei();
    for (const item of items) {
      if (item.isDir) {
        await this.doupload(uid, vei, { task: 3, folder_id: item.id });
      } else {
        await this.doupload(uid, vei, { task: 6, file_id: item.id });
      }
    }
  }
  /**
   * 创建分享：文件 task=22，文件夹 task=18（字段名仍叫 file_id）。
   * 蓝奏的提取码与有效期全由服务端决定，传入的参数不生效。
   */
  async createShare(items, _options = {}) {
    this.ensureLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u5206\u4EAB\u7684\u6761\u76EE");
    const { uid, vei } = await this.fetchUidVei();
    const item = items[0];
    const isFolder2 = item.isDir || items.length > 1;
    const json = await this.doupload(uid, vei, {
      task: isFolder2 ? 18 : 22,
      file_id: item.id.replace(/^f:/, "")
    });
    const info = json?.info;
    if (!info) throw new PluginError("PAN_ERROR", "\u84DD\u594F\u672A\u8FD4\u56DE\u5206\u4EAB\u4FE1\u606F");
    const parsed = this.shareFromInfo(info, isFolder2 ? "new_url" : "f_id");
    return { shareId: parsed.url, url: parsed.url, passcode: parsed.passcode };
  }
  async upload(parentId, name, size, source, onProgress) {
    this.ensureLogin();
    if (size <= 0) throw new PluginError("EMPTY_FILE", "\u84DD\u594F\u4E91\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    const { uid, vei } = await this.fetchUidVei();
    const folderId = parentId && parentId !== "0" ? parentId.replace(/^d:/, "") : ROOT_FOLDER_ID;
    const { postFormFile: postFormFile2 } = await Promise.resolve().then(() => (init_exec(), exec_exports));
    const response = await postFormFile2(
      source,
      `${this.pcHost}/html5up.php?${buildQuery({ uid, vei })}`,
      [
        ["task", "1"],
        ["vie", "2"],
        ["ve", "2"],
        ["id", "WU_FILE_0"],
        ["name", name],
        ["folder_id_bb_n", folderId]
      ],
      name,
      size,
      void 0,
      // 蓝奏的上传字段名是 upload_file，不是 file。
      "upload_file"
    );
    onProgress?.(size);
    if (response.status === 401 || response.status === 403) {
      throw new PluginError("NEED_LOGIN", "\u84DD\u594F\u767B\u5F55\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u586B\u5199 Cookie");
    }
    if (response.body.trimStart().startsWith("<")) {
      throw new PluginError("UPLOAD_FAILED", "\u84DD\u594F\u8981\u6C42\u5148\u5728\u5B98\u7F51\u901A\u8FC7\u9A8C\u8BC1\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    let json = {};
    try {
      json = JSON.parse(response.body || "{}");
    } catch {
      json = {};
    }
    const zt = Number(json?.zt ?? 0);
    if (zt !== 1) {
      const info = String(json?.info ?? "").replace(/<[^>]+>/g, "");
      throw new PluginError("UPLOAD_FAILED", `\u84DD\u594F\u4E0A\u4F20\u5931\u8D25\uFF1A${info || zt}`);
    }
    const newId = String(json?.text?.[0]?.id ?? "");
    return { fileId: newId ? `f:${newId}` : void 0, instant: false };
  }
};

// src/net/ilanzou.ts
var import_node_crypto8 = require("node:crypto");
init_http();
init_files();
init_errors();
var APIS = "https://apis.ilanzou.com";
var APIX = "https://apix.ilanzou.com";
var WEB2 = "https://www.ilanzou.com";
var AES_KEY = "lanZouY-disk-app";
var PAGE_SIZE2 = 60;
function md5Hex4(value) {
  return (0, import_node_crypto8.createHash)("md5").update(value, "utf8").digest("hex");
}
function encryptTimestamp(plain) {
  const cipher = (0, import_node_crypto8.createCipheriv)("aes-128-ecb", Buffer.from(AES_KEY, "utf8"), null);
  return Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]).toString("hex");
}
function parseCredential3(raw) {
  const trimmed = raw.trim().replace(/^Bearer\s+/i, "");
  if (trimmed.startsWith("{")) {
    try {
      const json = JSON.parse(trimmed);
      const appToken = json.appToken ?? json.token ?? json.accessToken ?? "";
      if (appToken) {
        return { appToken, uuid: json.uuid || md5Hex4(appToken).slice(0, 16) };
      }
    } catch {
    }
  }
  return { appToken: trimmed, uuid: md5Hex4(trimmed).slice(0, 16) };
}
function commonHeaders() {
  return {
    "User-Agent": UA_CHROME,
    Origin: WEB2,
    Referer: `${WEB2}/`,
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    "sec-ch-ua": '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-site"
  };
}
var ILanzouClient = class {
  constructor(raw) {
    this.apis = APIS;
    this.apix = APIX;
    this.credential = parseCredential3(raw);
  }
  get updatedCredential() {
    if (!this.credential.appToken) return "";
    return JSON.stringify({ appToken: this.credential.appToken, uuid: this.credential.uuid });
  }
  /** @internal 仅测试使用。 */
  __setHost(apis, apix) {
    this.apis = apis;
    this.apix = apix;
  }
  ensureLogin() {
    if (!this.credential.appToken) {
      throw new PluginError("NO_ACCOUNT", "\u8BF7\u5148\u5728\u8BBE\u7F6E\u9875\u586B\u5199\u84DD\u594F\u4F18\u4EAB\u7248\u7684 appToken");
    }
  }
  /** 公共 query：uuid / devCode / devModel / timestamp 缺一不可。 */
  commonQuery(devModel, extra = {}) {
    return buildQuery({
      uuid: this.credential.uuid,
      devType: 6,
      devCode: this.credential.uuid,
      devModel,
      devVersion: 125,
      appVersion: "",
      timestamp: encryptTimestamp(String(Date.now())),
      extra: 2,
      ...extra
    });
  }
  checkCode(json, action) {
    const raw = json?.code;
    if (raw === void 0 || raw === null) {
      throw new PluginError("PAN_ERROR", `\u84DD\u594F\u4F18\u4EAB${action}\u8FD4\u56DE\u4E86\u610F\u5916\u54CD\u5E94`);
    }
    const code = Number(raw);
    if (code === 200 || code === 0) return json;
    throw new PluginError("PAN_ERROR", `\u84DD\u594F\u4F18\u4EAB${action}\u5931\u8D25\uFF08${code}\uFF09\uFF1A${json?.msg ?? ""}`);
  }
  /** 校验登录态：/proved/user/account/map。 */
  async verify() {
    this.ensureLogin();
    const query = buildQuery({
      uuid: this.credential.uuid,
      devType: 6,
      devCode: this.credential.uuid,
      devModel: "chrome",
      devVersion: 125,
      appVersion: "",
      timestamp: encryptTimestamp(String(Date.now())),
      appToken: this.credential.appToken.replace(/%3A/gi, ":"),
      extra: 2
    });
    const response = await request(`${this.apis}/proved/user/account/map?${query}`, {
      headers: commonHeaders()
    });
    if (response.status < 200 || response.status >= 300) {
      throw new PluginError("NEED_LOGIN", "\u84DD\u594F\u4F18\u4EAB\u767B\u5F55\u6001\u65E0\u6548\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6 appToken");
    }
    const json = parseJson(response, "\u84DD\u594F\u4F18\u4EAB");
    const nickname = String(json?.data?.nickName ?? json?.data?.nickname ?? json?.data?.account ?? "");
    return { nickname };
  }
  /** 分享解析：匿名，靠 shareId + timestamp。 */
  async resolveShare(shareId, password, parentId = "0") {
    const items = [];
    for (let offset = 1; offset < 1e3; offset += 1) {
      const extra = { shareId, offset, limit: PAGE_SIZE2 };
      if (parentId && parentId !== "0") extra.folderId = parentId.replace(/^d:/, "");
      const query = this.commonQuery("Chrome", extra);
      const response = await request(`${this.apix}/unproved/share/list?${query}`, {
        headers: {
          ...commonHeaders(),
          Referer: `${WEB2}/s/${shareId}`
        }
      });
      const json = this.checkCode(parseJson(response, "\u84DD\u594F\u4F18\u4EAB"), "\u5206\u4EAB\u89E3\u6790");
      const list = json?.list ?? [];
      for (const entry of list) {
        const isDir = Number(entry.fileType) === 2;
        const id = isDir ? `d:${entry.folderId}` : `f:${entry.fileId}`;
        const name = String(isDir ? entry.folderName : entry.fileName);
        const size = isDir ? 0 : Math.round(Number(entry.fileSize ?? 0) * 1024);
        if (!id || id.endsWith(":undefined")) continue;
        items.push({
          id,
          name,
          size,
          isDir,
          token: password,
          shareId,
          shareToken: this.credential.uuid,
          parentId: "0"
        });
      }
      const totalPage = Number(json?.totalPage ?? 0);
      if (list.length < PAGE_SIZE2 || totalPage > 0 && offset >= totalPage) break;
      offset += 1;
    }
    return { title: "", items };
  }
  /** 个人盘列目录：同一个接口按 folderId 进子目录。 */
  async listDir(parentId = "0", keyword = "") {
    this.ensureLogin();
    const folderId = parentId && parentId !== "0" ? parentId.replace(/^d:/, "") : "0";
    const items = [];
    for (let offset = 1; offset < 1e3; offset += 1) {
      const query = this.commonQuery("chrome", {
        appToken: this.credential.appToken,
        folderId,
        offset,
        limit: PAGE_SIZE2
      });
      const response = await request(`${this.apis}/proved/record/file/list?${query}`, {
        headers: commonHeaders()
      });
      const json = this.checkCode(parseJson(response, "\u84DD\u594F\u4F18\u4EAB"), "\u8BFB\u53D6\u76EE\u5F55");
      const list = json?.list ?? [];
      for (const entry of list) {
        const isDir = Number(entry.fileType) === 2;
        const name = String(isDir ? entry.folderName : entry.fileName);
        if (keyword && !name.toLowerCase().includes(keyword.toLowerCase())) continue;
        items.push({
          id: isDir ? `d:${entry.folderId}` : `f:${entry.fileId}`,
          name,
          size: isDir ? 0 : Math.round(Number(entry.fileSize ?? 0) * 1024),
          isDir,
          parentId
        });
      }
      const totalPage = Number(json?.totalPage ?? 0);
      if (list.length < PAGE_SIZE2 || totalPage > 0 && offset >= totalPage) break;
    }
    return items;
  }
  /** 取下载直链：downloadId / auth 都要 AES 加密，响应再跟一次跳转。 */
  async downloadUrl(item) {
    const rawId = item.id.replace(/^f:/, "").replace(/^d:/, "");
    const now = Date.now();
    const query = buildQuery({
      downloadId: encryptTimestamp(`${rawId}|`),
      enable: 1,
      devType: 6,
      uuid: item.shareToken ?? this.credential.uuid,
      timestamp: encryptTimestamp(String(now)),
      auth: encryptTimestamp(`${rawId}|${now}`),
      shareId: item.shareId ?? ""
    });
    const response = await request(`${this.apix}/unproved/file/redirect?${query}`, {
      headers: { "User-Agent": UA_CHROME, Referer: `${WEB2}/` },
      maxRedirects: 5
    });
    if (response.status < 300 || response.status >= 400) {
      const text3 = response.body.toString("utf8").trim();
      if (text3.startsWith("{")) {
        const json = parseJson(response, "\u84DD\u594F\u4F18\u4EAB");
        const url2 = String(
          json?.data?.downloadUrl ?? json?.data?.url ?? json?.downloadUrl ?? json?.url ?? ""
        );
        if (url2) {
          return { url: url2, headers: { "User-Agent": UA_CHROME, Referer: `${WEB2}/` } };
        }
      }
    }
    const location = String(response.headers.location ?? "");
    const url = location || response.body.toString("utf8").trim();
    if (!/^https?:\/\//i.test(url)) {
      throw new PluginError("PAN_ERROR", "\u84DD\u594F\u4F18\u4EAB\u672A\u8FD4\u56DE\u6709\u6548\u4E0B\u8F7D\u5730\u5740");
    }
    return { url, headers: { "User-Agent": UA_CHROME, Referer: `${WEB2}/` } };
  }
  /** 上传：取七牛上传凭证 → 一次性表单直传（token 为 `-1` 表示秒传）。 */
  async upload(parentId, name, size, source, onProgress, signal) {
    this.ensureLogin();
    if (size <= 0) throw new PluginError("EMPTY_FILE", "\u84DD\u594F\u4F18\u4EAB\u4E0D\u652F\u6301\u4E0A\u4F20\u7A7A\u6587\u4EF6");
    const folderId = parentId && parentId !== "0" ? parentId.replace(/^d:/, "") : "-1";
    const digests = await hashFile(source.path, source.local);
    const query = this.commonQuery("chrome", { appToken: this.credential.appToken });
    const response = await request(`${this.apis}/proved/7n/getUpToken?${query}`, {
      method: "POST",
      headers: { ...commonHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({
        fileId: "",
        fileName: name,
        fileSize: Math.max(1, Math.ceil(size / 1024)),
        folderId,
        md5: digests.md5,
        type: 1
      })
    });
    const json = this.checkCode(parseJson(response, "\u84DD\u594F\u4F18\u4EAB"), "\u83B7\u53D6\u4E0A\u4F20\u51ED\u8BC1");
    const upToken = String(json?.data?.upToken ?? json?.upToken ?? "");
    if (upToken === "-1") {
      onProgress?.(size);
      return { instant: true };
    }
    if (!upToken) throw new PluginError("UPLOAD_FAILED", "\u84DD\u594F\u4F18\u4EAB\u672A\u8FD4\u56DE\u4E0A\u4F20\u51ED\u8BC1");
    const { postFormFile: postFormFile2 } = await Promise.resolve().then(() => (init_exec(), exec_exports));
    const now = /* @__PURE__ */ new Date();
    const pad = (value) => String(value).padStart(2, "0");
    const key = `disk/${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())}/${this.credential.uuid}/${now.getTime()}.rar`;
    const uploaded = await postFormFile2(
      source,
      "https://upload.qiniup.com/",
      [
        ["token", upToken],
        ["key", key],
        ["fname", name]
      ],
      name,
      size,
      signal
    );
    if (uploaded.status >= 300) {
      throw new PluginError("UPLOAD_FAILED", `\u84DD\u594F\u4F18\u4EAB\u4E03\u725B\u4E0A\u4F20\u5931\u8D25\uFF08HTTP ${uploaded.status}\uFF09`);
    }
    onProgress?.(size);
    return { fileId: key || void 0, instant: false };
  }
  // ---------- 写操作 ----------
  /** 统一发一个带签名的 JSON 请求。 */
  async post(path, body, action) {
    const query = this.commonQuery("chrome", { appToken: this.credential.appToken });
    const response = await request(`${this.apis}${path}?${query}`, {
      method: "POST",
      headers: {
        ...commonHeaders(),
        "Content-Type": "application/json; charset=utf-8"
      },
      body: JSON.stringify(body)
    });
    if (response.status === 401) {
      throw new PluginError("NEED_LOGIN", "\u84DD\u594F\u4F18\u4EAB\u767B\u5F55\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6 appToken");
    }
    return this.checkCode(parseJson(response, "\u84DD\u594F\u4F18\u4EAB"), action);
  }
  /** 新建文件夹。新目录 id 在顶层 list 数组里，不在 data 下。 */
  async mkdir(parentId, name) {
    this.ensureLogin();
    const json = await this.post(
      "/proved/file/folder/save",
      { folderDesc: "", folderId: parentId || "0", folderName: name },
      "\u521B\u5EFA\u6587\u4EF6\u5939"
    );
    const entry = json?.list?.[0];
    const id = String(entry?.id ?? "");
    if (!id || id === "0") {
      throw new PluginError("PAN_ERROR", "\u84DD\u594F\u4F18\u4EAB\u672A\u8FD4\u56DE\u65B0\u6587\u4EF6\u5939\u4FE1\u606F\uFF0C\u8BF7\u5237\u65B0\u786E\u8BA4");
    }
    return id;
  }
  /** 重命名：文件夹与文件是两个端点。 */
  async rename(itemId, newName, isDir = false) {
    this.ensureLogin();
    if (isDir) {
      await this.post(
        "/proved/file/folder/edit",
        { folderDesc: "", folderId: itemId, folderName: newName },
        "\u91CD\u547D\u540D\u6587\u4EF6\u5939"
      );
      return;
    }
    await this.post(
      "/proved/file/edit",
      { fileDesc: "", fileId: itemId, fileName: newName },
      "\u91CD\u547D\u540D\u6587\u4EF6"
    );
  }
  /** 移动：文件夹与文件合并到同一端点，id 是逗号连接的字符串。 */
  async move(itemIds, destParentId, fileIds = []) {
    this.ensureLogin();
    await this.post(
      "/proved/file/folder/move",
      {
        folderIds: itemIds.join(","),
        fileIds: fileIds.join(","),
        targetId: destParentId || "0"
      },
      "\u79FB\u52A8"
    );
  }
  /** 删除：文件夹与文件合并，`status` 固定 0。 */
  async remove(items) {
    this.ensureLogin();
    const folderIds = items.filter((item) => item.isDir).map((item) => item.id);
    const fileIds = items.filter((item) => !item.isDir).map((item) => item.id);
    await this.post(
      "/proved/file/delete",
      { folderIds: folderIds.join(","), fileIds: fileIds.join(","), status: 0 },
      "\u5220\u9664"
    );
  }
  /**
   * 转存别人分享到自己盘。
   * 名字里带 `target*` 的字段是分享内的源，`folderId` 才是自己的目标目录。
   */
  async transfer(shareId, _password, items, targetParentId) {
    this.ensureLogin();
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u8F6C\u5B58\u7684\u6761\u76EE");
    const folderIds = items.filter((item) => item.isDir).map((item) => item.id);
    const fileIds = items.filter((item) => !item.isDir).map((item) => item.id);
    const json = await this.post(
      "/proved/file/transfer",
      {
        targetFileId: fileIds.join(","),
        targetFolderId: folderIds.join(","),
        folderId: targetParentId || "0",
        shareId
      },
      "\u8F6C\u5B58"
    );
    const transferKey = String(
      json?.data?.transferKey ?? json?.map?.transferKey ?? json?.transferKey ?? ""
    );
    if (!transferKey) return;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await sleep(500);
      const query = this.commonQuery("chrome", {
        appToken: this.credential.appToken,
        transferKey
      });
      const response = await request(`${this.apis}/proved/file/transfer/num?${query}`, {
        headers: commonHeaders()
      });
      const progress = this.checkCode(parseJson(response, "\u84DD\u594F\u4F18\u4EAB"), "\u67E5\u8BE2\u8F6C\u5B58\u8FDB\u5EA6");
      if (Number(progress?.map?.num ?? 0) === 1) return;
    }
    throw new PluginError("PAN_ERROR", "\u84DD\u594F\u4F18\u4EAB\u7B49\u5F85\u8F6C\u5B58\u5B8C\u6210\u8D85\u65F6");
  }
};

// src/net/index.ts
init_errors();

// src/net/capabilities.ts
var ALL = [
  "quark",
  "uc",
  "xunlei",
  "pan123",
  "pan115",
  "c139",
  "guangya",
  "lanzou",
  "ilanzou",
  "baidu"
];
var SHARE_PLATFORMS = [
  "quark",
  "uc",
  "xunlei",
  "pan123",
  "pan115",
  "c139",
  "guangya",
  "lanzou",
  "baidu"
];
var FILE_MOVE_ONLY = ["lanzou"];
var TRANSFER_PLATFORMS = [
  "quark",
  "uc",
  "xunlei",
  "pan123",
  "pan115",
  "c139",
  "guangya",
  "ilanzou",
  "baidu"
];
var COPY_PLATFORMS = [];
function opSupport(platform, op) {
  switch (op) {
    case "mkdir":
    case "rename":
    case "delete":
      return { supported: ALL.includes(platform) };
    case "move":
      if (!ALL.includes(platform)) return { supported: false };
      if (FILE_MOVE_ONLY.includes(platform)) {
        return { supported: true, fileOnly: true };
      }
      return { supported: true };
    case "share":
      if (!SHARE_PLATFORMS.includes(platform)) {
        return { supported: false, reason: "\u8BE5\u5E73\u53F0\u6CA1\u6709\u521B\u5EFA\u5206\u4EAB\u7684\u63A5\u53E3" };
      }
      return { supported: true };
    case "transfer":
      if (!TRANSFER_PLATFORMS.includes(platform)) {
        return { supported: false, reason: "\u8BE5\u5E73\u53F0\u6CA1\u6709\u628A\u522B\u4EBA\u5206\u4EAB\u53E6\u5B58\u5230\u81EA\u5DF1\u7F51\u76D8\u7684\u63A5\u53E3" };
      }
      return { supported: true };
    case "copy":
      if (!COPY_PLATFORMS.includes(platform)) {
        return { supported: false, reason: "\u8BE5\u5E73\u53F0\u6CA1\u6709\u7F51\u76D8\u5185\u590D\u5236\u7684\u63A5\u53E3" };
      }
      return { supported: true };
    default:
      return { supported: false, reason: "\u672A\u77E5\u64CD\u4F5C" };
  }
}

// src/net/index.ts
var SMS_PLATFORMS = ["xunlei", "guangya"];
function loginModes(platform) {
  return {
    // 所有平台都接受手工粘贴凭据，这是网页登录不可用时的兜底。
    cookie: true,
    password: platform === "pan123",
    sms: SMS_PLATFORMS.includes(platform)
  };
}
function createClient(platform, credential) {
  switch (platform) {
    case "quark":
    case "uc": {
      const client = new QuarkClient(platform, credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "xunlei": {
      const client = new XunleiClient(credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "pan123": {
      const client = new Pan123Client(credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "baidu": {
      const client = new BaiduClient(credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "pan115": {
      const client = new Pan115Client(credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "c139": {
      const client = new C139Client(credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "guangya": {
      const client = new GuangYaClient(credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "lanzou": {
      const client = new LanzouClient(credential);
      return { client, credential: () => client.updatedCredential };
    }
    case "ilanzou": {
      const client = new ILanzouClient(credential);
      return { client, credential: () => client.updatedCredential };
    }
    default:
      throw new PluginError("PLATFORM_UNKNOWN", `\u4E0D\u652F\u6301\u7684\u5E73\u53F0\uFF1A${String(platform)}`);
  }
}
function passwordLoginOf(platform, credential = "") {
  if (platform !== "pan123") return null;
  const client = new Pan123Client(credential);
  return {
    async loginWithPassword(account, password) {
      const result = await client.loginWithPassword(account, password);
      return { credential: result.token, nickname: result.nickname };
    }
  };
}
function smsLoginOf(platform, credential = "") {
  if (platform === "xunlei") {
    const client = new XunleiClient(credential);
    return {
      sendSmsCode: (phone) => client.sendSmsCode(phone),
      loginWithSms: (challenge, code) => client.loginWithSms(challenge, code)
    };
  }
  if (platform === "guangya") {
    const client = new GuangYaClient(credential);
    return {
      sendSmsCode: (phone) => client.sendSmsCode(phone),
      loginWithSms: (challenge, code) => client.loginWithSms(challenge, code)
    };
  }
  return null;
}
async function verifyCredential(platform, credential) {
  const { client } = createClient(platform, credential);
  if (client.verify) {
    return client.verify();
  }
  await client.listDir(rootParentIdFor(platform), "");
  return { nickname: "" };
}
function rootParentIdFor(platform) {
  return platform === "baidu" ? "/" : "0";
}
function displayName(platform) {
  return PLATFORM_LABEL[platform] ?? platform;
}
function requireAccount(accounts, platform) {
  const account = accounts.find((item) => item.platform === platform);
  if (!account) {
    throw new PluginError("NO_ACCOUNT", `\u8FD8\u6CA1\u6709\u767B\u5F55${displayName(platform)}\u8D26\u53F7\uFF0C\u8BF7\u5148\u5728\u7F51\u76D8\u8BBE\u7F6E\u9875\u6DFB\u52A0`);
  }
  return account;
}
function ensureOp(platform, op, client) {
  const support = opSupport(platform, op);
  if (!support.supported) {
    throw new PluginError(
      "UNSUPPORTED",
      `${displayName(platform)}${support.reason ? `\u4E0D\u652F\u6301\u8BE5\u64CD\u4F5C\uFF1A${support.reason}` : "\u4E0D\u652F\u6301\u8BE5\u64CD\u4F5C"}`
    );
  }
  if (typeof client[opOf(op)] !== "function") {
    throw new PluginError("UNSUPPORTED", `${displayName(platform)}\u7684${op}\u5B9E\u73B0\u7F3A\u5931`);
  }
}
function opOf(op) {
  return op === "delete" ? "remove" : op === "share" ? "createShare" : op;
}

// src/host/store.ts
var import_plugin_sdk4 = __toESM(require_dist());
var CONFIG_PATH = "data://config.json";
var SECRET_PREFIX = "account.";
var DEFAULT_SETTINGS = {
  downloadDir: "",
  notifyOnFinish: true,
  globalThreads: 16,
  threadsByPlatform: {},
  downloadEngine: "auto"
};
var config = { settings: { ...DEFAULT_SETTINGS }, accounts: [] };
var loaded = false;
async function loadConfig() {
  if (loaded) return config;
  try {
    const file = await (0, import_plugin_sdk4.hostCall)("host.fs.read", { path: CONFIG_PATH });
    const parsed = JSON.parse(file.content);
    config = {
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings ?? {} },
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : []
    };
    if (!config.settings.threadsByPlatform || typeof config.settings.threadsByPlatform !== "object") {
      config.settings.threadsByPlatform = {};
    }
  } catch {
    config = { settings: { ...DEFAULT_SETTINGS }, accounts: [] };
  }
  loaded = true;
  return config;
}
async function saveConfig() {
  await (0, import_plugin_sdk4.hostCall)("host.fs.write", {
    path: CONFIG_PATH,
    content: JSON.stringify(config, null, 2)
  });
}
async function getSettings() {
  const current = await loadConfig();
  return current.settings;
}
async function updateSettings(patch) {
  const current = await loadConfig();
  config.settings = { ...current.settings, ...patch };
  await saveConfig();
  return config.settings;
}
async function listAccounts() {
  const current = await loadConfig();
  const accounts = [];
  for (const stored of current.accounts) {
    const key = `${SECRET_PREFIX}${stored.platform}`;
    let credential = "";
    try {
      const secret = await (0, import_plugin_sdk4.hostCall)("host.secrets.get", { key });
      credential = secret?.value ?? "";
    } catch {
      credential = "";
    }
    accounts.push({ ...stored, credential });
  }
  return accounts;
}
async function saveAccount(platform, label, credential) {
  const current = await loadConfig();
  const key = `${SECRET_PREFIX}${platform}`;
  await (0, import_plugin_sdk4.hostCall)("host.secrets.set", { key, value: credential });
  const existing = current.accounts.find((item) => item.platform === platform);
  if (existing) {
    existing.label = label;
    existing.createdAt = existing.createdAt || Date.now();
  } else {
    current.accounts.push({ platform, label, createdAt: Date.now() });
  }
  await saveConfig();
  (0, import_plugin_sdk4.log)(`\u5DF2\u4FDD\u5B58 ${platform} \u8D26\u53F7\uFF08\u51ED\u636E\u957F\u5EA6 ${credential.length}\uFF09`);
}
async function refreshCredential(platform, credential) {
  if (!credential) return;
  try {
    await (0, import_plugin_sdk4.hostCall)("host.secrets.set", { key: `${SECRET_PREFIX}${platform}`, value: credential });
  } catch (error) {
    (0, import_plugin_sdk4.log)(`\u56DE\u5199 ${platform} \u51ED\u636E\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
  }
}
async function removeAccount(platform) {
  const current = await loadConfig();
  config.accounts = current.accounts.filter((item) => item.platform !== platform);
  await saveConfig();
  try {
    await (0, import_plugin_sdk4.hostCall)("host.secrets.delete", { key: `${SECRET_PREFIX}${platform}` });
  } catch {
  }
}

// src/jobs/download.ts
var import_plugin_sdk6 = __toESM(require_dist());
init_errors();

// src/jobs/engine.ts
var import_plugin_sdk5 = __toESM(require_dist());
init_errors();
var cached = null;
var CACHE_MS = 5 * 60 * 1e3;
async function shell2(command, timeout = 20) {
  const result = await (0, import_plugin_sdk5.hostCall)("host.bash", {
    command,
    timeout
  });
  return result.exitCode === 0 ? result.output.trim() : "";
}
async function detectAvailable() {
  const output = await shell2(
    'for c in aria2c gopeed curl; do command -v "$c" >/dev/null 2>&1 && echo "$c"; done',
    15
  ).catch(() => "");
  const found = output.split("\n").map((line) => line.trim());
  const available = [];
  if (found.includes("aria2c")) available.push("aria2");
  if (found.includes("gopeed")) available.push("gopeed");
  if (found.includes("curl")) available.push("curl");
  return available;
}
function pickEngine(choice, available) {
  if (available.length === 0) {
    throw new PluginError("NO_ENGINE", "\u6267\u884C\u73AF\u5883\u91CC\u6CA1\u6709 aria2c\u3001gopeed \u6216 curl\uFF0C\u65E0\u6CD5\u4E0B\u8F7D");
  }
  if (choice === "auto") {
    return available[0];
  }
  if (!available.includes(choice)) {
    throw new PluginError(
      "ENGINE_UNAVAILABLE",
      `\u6267\u884C\u73AF\u5883\u91CC\u6CA1\u6709 ${engineBinary(choice)}\uFF0C\u8BF7\u5148\u5B89\u88C5\u6216\u6539\u7528\u81EA\u52A8\u9009\u62E9`
    );
  }
  return choice;
}
function gopeedCanHandle(headers) {
  const meaningful = Object.keys(headers).filter(
    (key) => key.trim() !== "" && headers[key].trim() !== ""
  );
  return meaningful.length === 0;
}
function engineBinary(engine) {
  return engine === "aria2" ? "aria2c" : engine === "gopeed" ? "gopeed" : "curl";
}
function engineLabel(engine) {
  if (engine === "aria2") return "aria2c \u591A\u7EBF\u7A0B";
  if (engine === "gopeed") return "gopeed \u591A\u8FDE\u63A5";
  return "curl \u5355\u8FDE\u63A5";
}
async function resolveEngine(options = {}) {
  const choice = options.choice ?? "auto";
  const usableChoice = (available2) => choice === "auto" || available2.includes(choice) ? choice : "auto";
  if (!options.force && cached && Date.now() - cached.at < CACHE_MS) {
    const picked = pickEngine(usableChoice(cached.available), cached.available);
    const guarded2 = guardGopeed(picked, cached.available, options.headers);
    if (usableChoice(cached.available) !== choice) {
      guarded2.skipped = `\u5DF2\u8BBE\u7F6E\u7684 ${engineBinary(choice)} \u73B0\u5728\u4E0D\u53EF\u7528\uFF0C\u672C\u6B21\u6539\u7528 ${engineBinary(picked)}`;
    }
    return guarded2;
  }
  const available = await detectAvailable();
  const engine = pickEngine(usableChoice(available), available);
  cached = { engine, available, at: Date.now() };
  (0, import_plugin_sdk5.log)(`\u4E0B\u8F7D\u5F15\u64CE\u63A2\u6D4B\uFF1A\u53EF\u7528 ${available.join("/") || "\u65E0"}\uFF0C\u9009\u62E9 ${engine}`);
  const guarded = guardGopeed(engine, available, options.headers);
  if (usableChoice(available) !== choice) {
    guarded.skipped = `\u5DF2\u8BBE\u7F6E\u7684 ${engineBinary(choice)} \u73B0\u5728\u4E0D\u53EF\u7528\uFF0C\u672C\u6B21\u6539\u7528 ${engineBinary(engine)}`;
  }
  return guarded;
}
function guardGopeed(engine, available, headers) {
  if (engine !== "gopeed" || gopeedCanHandle(headers ?? {})) {
    return { engine, available, skipped: "" };
  }
  const fallback = available.find((item) => item !== "gopeed");
  if (!fallback) {
    throw new PluginError(
      "ENGINE_UNAVAILABLE",
      "\u8FD9\u5355\u9700\u8981\u81EA\u5B9A\u4E49\u8BF7\u6C42\u5934\uFF0C\u4F46\u73AF\u5883\u91CC\u53EA\u6709 gopeed\uFF08\u5B83\u4E0D\u652F\u6301\u8BF7\u6C42\u5934\uFF09\u3002\u8BF7\u5B89\u88C5 aria2c \u6216 curl"
    );
  }
  return {
    engine: fallback,
    available,
    skipped: `gopeed \u4E0D\u652F\u6301\u81EA\u5B9A\u4E49\u8BF7\u6C42\u5934\uFF0C\u672C\u5355\u6539\u7528 ${engineBinary(fallback)}`
  };
}
async function engineStatus(choice = "auto") {
  try {
    const available = await detectAvailable();
    const picked = pickEngine(choice, available);
    cached = { engine: picked, available, at: Date.now() };
    const items = [
      {
        engine: "aria2",
        label: engineLabel("aria2"),
        available: available.includes("aria2"),
        note: "\u652F\u6301\u81EA\u5B9A\u4E49\u8BF7\u6C42\u5934\u4E0E\u5E76\u53D1\u5206\u7247\uFF0C\u7F51\u76D8\u76F4\u94FE\u9996\u9009"
      },
      {
        engine: "gopeed",
        label: engineLabel("gopeed"),
        available: available.includes("gopeed"),
        note: "\u4E0D\u652F\u6301\u81EA\u5B9A\u4E49\u8BF7\u6C42\u5934\uFF0C\u53EA\u80FD\u4E0B\u8F7D\u65E0\u9700\u8BA4\u8BC1\u7684\u76F4\u94FE"
      },
      {
        engine: "curl",
        label: engineLabel("curl"),
        available: available.includes("curl"),
        note: "\u5355\u8FDE\u63A5\uFF0C\u4EFB\u4F55\u73AF\u5883\u57FA\u672C\u90FD\u6709\uFF0C\u4F5C\u4E3A\u515C\u5E95"
      }
    ];
    return {
      engine: picked,
      label: engineLabel(picked),
      choice,
      available,
      items,
      suggestAria2: !available.includes("aria2"),
      error: ""
    };
  } catch (error) {
    return {
      engine: "curl",
      label: "\u672A\u63A2\u6D4B\u5230\u4E0B\u8F7D\u5DE5\u5177",
      choice,
      available: [],
      items: [],
      suggestAria2: true,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

// src/jobs/threads.ts
var ARIA2_MAX_PER_SERVER = 16;
var GOPEED_MAX_CONNECTIONS = 35;
function maxConfigurableFor(engine) {
  if (engine === "aria2") return ARIA2_MAX_PER_SERVER;
  if (engine === "gopeed") return GOPEED_MAX_CONNECTIONS;
  return 1;
}
var MAX_CONFIGURABLE = ARIA2_MAX_PER_SERVER;
var DEFAULT_THREADS = 16;
var PLATFORM_SAFE_CAP = {
  baidu: 4,
  xunlei: 8,
  uc: 16,
  pan115: 16,
  quark: 32,
  pan123: 32,
  c139: 32,
  guangya: 32,
  lanzou: 32,
  ilanzou: 32
};
var STRICT_THROTTLE = ["baidu", "xunlei", "uc", "pan115"];
function isStrictThrottle(platform) {
  return STRICT_THROTTLE.includes(platform);
}
function safeCapOf(platform) {
  return PLATFORM_SAFE_CAP[platform] ?? ARIA2_MAX_PER_SERVER;
}
function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}
function pan115UrlCap(rawUrl) {
  if (!rawUrl) return 0;
  try {
    const value = new URL(rawUrl).searchParams.get("c");
    if (!value) return 0;
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}
function resolveThreads(input) {
  const { platform, settings, url, failures = 0 } = input;
  const override = settings.threadsByPlatform?.[platform];
  const hasOverride = typeof override === "number" && override > 0;
  const base = clamp(
    hasOverride ? override : settings.globalThreads || DEFAULT_THREADS,
    1,
    // 上限跟着引擎走：aria2 最多 16，gopeed 实测能到 35。
    maxConfigurableFor(input.engine ?? "aria2")
  );
  let resolved = base;
  let source = hasOverride ? "platform-override" : "global";
  let cappedFrom;
  const safeCap = safeCapOf(platform);
  if (safeCap < resolved) {
    cappedFrom = resolved;
    resolved = safeCap;
    source = "safe-cap";
  }
  if (platform === "pan115") {
    const urlCap = pan115UrlCap(url);
    if (urlCap > 0 && urlCap < resolved) {
      cappedFrom = resolved;
      resolved = urlCap;
      source = "url-cap";
    }
  }
  if (isStrictThrottle(platform) && failures > 0) {
    const shift = Math.min(failures, 3);
    const throttled = Math.max(1, resolved >> shift);
    if (throttled < resolved) {
      cappedFrom = resolved;
      resolved = throttled;
      source = "throttled";
    }
  }
  return { connections: resolved, source, cappedFrom };
}
function connectionCapFor(engine) {
  if (engine === "aria2") return ARIA2_MAX_PER_SERVER;
  if (engine === "gopeed") return GOPEED_MAX_CONNECTIONS;
  return 1;
}
function threadWarning(threads, engine = "aria2") {
  const cap = connectionCapFor(engine);
  if (engine === "curl") {
    return "curl \u4E0D\u5206\u7247\u5E76\u53D1\uFF0C\u65E0\u8BBA\u8BBE\u591A\u5C11\u90FD\u53EA\u7528 1 \u6761\u8FDE\u63A5\u3002";
  }
  if (engine === "aria2") {
    if (threads > ARIA2_MAX_PER_SERVER) {
      return `aria2 \u5BF9\u5355\u4E2A\u670D\u52A1\u5668\u6700\u591A\u53EA\u7528 ${ARIA2_MAX_PER_SERVER} \u6761\u8FDE\u63A5\uFF0C\u8D85\u51FA\u90E8\u5206\u4E0D\u4F1A\u751F\u6548\u3002`;
    }
    if (threads >= ARIA2_MAX_PER_SERVER) {
      return "\u5DF2\u5230 aria2 \u5355\u670D\u52A1\u5668\u4E0A\u9650\u3002\u5E76\u53D1\u8FC7\u9AD8\u65F6\u90E8\u5206\u5E73\u53F0\u4F1A\u9650\u901F\u6216\u76F4\u63A5\u62D2\u7EDD\uFF0C\u901F\u5EA6\u4E0D\u4E00\u5B9A\u66F4\u5FEB\u3002";
    }
    return "";
  }
  if (threads > cap) {
    return `gopeed \u5B9E\u6D4B\u6700\u591A\u7EA6 ${cap} \u6761\u8FDE\u63A5\uFF0C\u8D85\u51FA\u90E8\u5206\u4E0D\u4F1A\u751F\u6548\u3002`;
  }
  return "";
}

// src/jobs/backpressure.ts
function usedConnections(running, group) {
  return running.filter((task) => task.group === group).reduce((sum, task) => sum + task.connections, 0);
}
function admit(request2) {
  if (request2.desired <= 0) {
    return { granted: 0, reason: "\u5E76\u53D1\u6570\u4E3A 0\uFF0C\u4E0D\u542F\u52A8" };
  }
  const used = usedConnections(request2.running, request2.group);
  const available = request2.budget - used;
  if (available >= request2.desired) {
    return { granted: request2.desired, reason: "" };
  }
  return {
    granted: 0,
    reason: available <= 0 ? `\u8BE5\u8D26\u53F7\u5DF2\u7528\u6EE1 ${request2.budget} \u6761\u5E76\u53D1\uFF0C\u6392\u961F\u7B49\u5F85` : `\u8BE5\u8D26\u53F7\u53EA\u5269 ${available} \u6761\uFF0C\u4E0D\u591F\u672C\u6B21\u9700\u8981\u7684 ${request2.desired} \u6761\uFF0C\u6392\u961F\u7B49\u5F85`
  };
}
var MAX_TASKS_PER_GROUP = 3;
function canAddTask(running, group) {
  return running.filter((task) => task.group === group).length < MAX_TASKS_PER_GROUP;
}
function groupBudget(platformCap, engineCap) {
  return Math.max(1, Math.min(platformCap, engineCap));
}

// src/jobs/aria2-progress.ts
function parseAria2Received(text3) {
  let result = null;
  const pattern = /\[#[0-9a-fA-F]+\s+([\d.]+)([KMGT]?)i?B\//g;
  for (const match of text3.matchAll(pattern)) {
    const value = Number(match[1]);
    if (!Number.isFinite(value)) continue;
    const unit = match[2];
    const multiplier = unit === "K" ? 1024 : unit === "M" ? 1024 ** 2 : unit === "G" ? 1024 ** 3 : unit === "T" ? 1024 ** 4 : 1;
    result = Math.round(value * multiplier);
  }
  return result;
}

// src/jobs/download.ts
var jobs = /* @__PURE__ */ new Map();
var pending = /* @__PURE__ */ new Map();
async function resolveDownloadDir(configured) {
  const value = configured.trim();
  if (value) return value;
  for (const candidate of ["~/Downloads", "~/downloads"]) {
    try {
      const stat2 = await (0, import_plugin_sdk6.hostCall)("host.fs.stat", { path: candidate });
      if (stat2.exists && stat2.isDir) return candidate;
    } catch {
    }
  }
  return "~/Downloads";
}
var MAX_FINISHED = 40;
function shellQuote3(value) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}
function shellPath(value) {
  if (value === "~") return '"$HOME"';
  if (value.startsWith("~/")) {
    return '"$HOME"' + shellQuote3(value.slice(1).replace(/^\//, "/"));
  }
  return shellQuote3(value);
}
function jobId() {
  return `dl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
function publicJob(job) {
  const { headers, url, ...rest } = job;
  void headers;
  void url;
  return { ...rest, platformName: PLATFORM_LABEL[job.platform] ?? job.platform };
}
function listJobs() {
  return [...jobs.values()].sort((a, b) => b.createdAt - a.createdAt).map(publicJob);
}
function runningTasks() {
  return [...jobs.values()].filter((job) => job.state === "downloading" && job.group).map((job) => ({
    jobId: job.id,
    group: job.group,
    connections: job.connections ?? 1
  }));
}
function prune() {
  const finished = [...jobs.values()].filter((job) => job.state === "done" || job.state === "failed" || job.state === "cancelled").sort((a, b) => b.createdAt - a.createdAt);
  for (const job of finished.slice(MAX_FINISHED)) jobs.delete(job.id);
}
async function ensureDir(path) {
  const dir = path.slice(0, path.lastIndexOf("/")) || "/";
  try {
    await (0, import_plugin_sdk6.hostCall)("host.fs.mkdir", { path: dir });
  } catch (error) {
    (0, import_plugin_sdk6.log)(`\u521B\u5EFA\u76EE\u5F55 ${dir} \u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
  }
}
async function startDownload(platform, name, size, target, dir, threads = { globalThreads: DEFAULT_THREADS }, engineChoice = "auto", reuseJobId) {
  const targetDir = await resolveDownloadDir(dir);
  const id = reuseJobId ?? jobId();
  const safeName = name.replace(/[/\\]/g, "_") || `download_${Date.now()}`;
  const targetPath = `${targetDir.replace(/\/+$/, "")}/${safeName}`;
  const tempPath = `${targetPath}.part`;
  const existing = reuseJobId ? jobs.get(reuseJobId) : void 0;
  const job = {
    id,
    name: safeName,
    platform,
    url: target.url,
    targetPath,
    tempPath,
    state: "queued",
    total: size,
    received: 0,
    speed: 0,
    error: "",
    // 复用排队任务时保留原创建时间，否则排序会把它当成新任务插到最前。
    createdAt: existing?.createdAt ?? Date.now(),
    finishedAt: 0,
    tabId: "",
    headers: target.headers,
    // 同平台的下载共享一个并发预算，避免多任务叠加触发风控。
    group: platform
  };
  jobs.set(id, job);
  (0, import_plugin_sdk6.emit)("jobs.changed", { id, state: job.state });
  const resolved = await resolveEngine({ choice: engineChoice, headers: target.headers }).catch(
    () => null
  );
  if (!resolved) {
    throw new PluginError("NO_ENGINE", "\u6267\u884C\u73AF\u5883\u91CC\u6CA1\u6709\u53EF\u7528\u7684\u4E0B\u8F7D\u5DE5\u5177\uFF08aria2c / gopeed / curl\uFF09");
  }
  if (resolved.skipped) (0, import_plugin_sdk6.log)(resolved.skipped);
  const plan = resolveThreads({
    platform,
    settings: threads,
    url: target.url,
    engine: resolved.engine
  });
  const running = runningTasks().filter((task) => task.jobId !== id);
  if (!canAddTask(running, job.group)) {
    job.state = "queued";
    job.queuedReason = `${platform} \u540C\u65F6\u4E0B\u8F7D\u7684\u4EFB\u52A1\u5DF2\u8FBE\u4E0A\u9650\uFF0C\u6392\u961F\u7B49\u5F85`;
    pending.set(id, { platform, name, size, target, dir, threads, engineChoice });
    (0, import_plugin_sdk6.log)(`\u4EFB\u52A1 ${id} \u6392\u961F\uFF1A${job.queuedReason}`);
    return publicJob(job);
  }
  const budget = groupBudget(safeCapOf(platform), ARIA2_MAX_PER_SERVER);
  const admission = admit({ desired: plan.connections, budget, running, group: job.group });
  if (admission.granted === 0) {
    job.state = "queued";
    job.queuedReason = admission.reason;
    pending.set(id, { platform, name, size, target, dir, threads, engineChoice });
    (0, import_plugin_sdk6.log)(`\u4EFB\u52A1 ${id} \u6392\u961F\uFF1A${admission.reason}`);
    return publicJob(job);
  }
  const connections = admission.granted;
  await ensureDir(targetPath);
  const configPath = `${tempPath}.curl`;
  const headerLines = Object.entries(target.headers).filter(([key]) => !/^content-length$/i.test(key)).map(([key, value]) => `header = "${key}: ${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`).join("\n");
  await (0, import_plugin_sdk6.hostCall)("host.fs.write", { path: configPath, content: headerLines });
  const tempArg = shellPath(tempPath);
  const targetArg = shellPath(targetPath);
  const configArg = shellPath(configPath);
  const urlArg = shellQuote3(target.url);
  const scriptPath = `${targetDir.replace(/\/+$/, "")}/.yunget-${id}.sh`;
  if (resolved.engine === "aria2") {
    job.engine = engineLabel("aria2");
    job.connections = connections;
    job.connectionSource = plan.source;
    const ariaHeaders = Object.entries(target.headers).filter(([key]) => !/^content-length$/i.test(key)).map(([key, value]) => `--header ${shellQuote3(`${key}: ${value}`)}`).join(" ");
    const script2 = `set -e
T=${tempArg}
Y=${targetArg}
C=${configArg}
U=${urlArg}
# \u5355\u4EFB\u52A1 X \u8FDE\u63A5\u3001\u5206\u7247 X \u8DEF\uFF1B--continue=true \u590D\u7528\u5DF2\u6709 .part\u3002
# --dir \u5FC5\u987B\u8D70 shellPath\uFF1A\u5355\u5F15\u53F7\u91CC\u7684 ~ \u4E0D\u4F1A\u88AB\u5C55\u5F00\uFF0C\u6587\u4EF6\u4F1A\u843D\u5230\u540D\u4E3A ~ \u7684\u5B57\u9762\u76EE\u5F55\u3002
# --out \u76F4\u63A5\u7528 .part \u540D\uFF0Cmonitor \u624D\u80FD\u9760\u5B83\u7684\u4F53\u79EF\u63A8\u8FDB\u5EA6\u3002
# file-allocation \u5FC5\u987B\u662F none\uFF1A\u9ED8\u8BA4\u9884\u5206\u914D\u4F1A\u628A .part \u4E00\u5F00\u59CB\u5C31\u6491\u5230\u5168\u5C3A\u5BF8\uFF0C
# \u76D1\u63A7\u8BFB\u5230\u7684\u6C38\u8FDC\u662F 100%\uFF0C\u754C\u9762\u770B\u8D77\u6765\u50CF\u79D2\u4E0B\u3002
# --summary-interval=1 \u8BA9 aria2 \u6BCF\u79D2\u5410\u4E00\u884C\u8FDB\u5EA6\uFF0Cmonitor \u4ECE\u91CC\u9762\u53D6\u771F\u5B9E\u5DF2\u4E0B\u8F7D\u5B57\u8282\u3002
aria2c --allow-overwrite=true --auto-file-renaming=false --continue=true --file-allocation=none --summary-interval=1 --max-connection-per-server=${connections} --split=${connections} --min-split-size=1M ${ariaHeaders} --dir=${shellPath(targetDir)} --out=${shellQuote3(`${safeName}.part`)} "$U" || {
  # aria2 \u5931\u8D25\u65F6\u9000\u56DE curl\uFF1B\u5B83\u5199\u5230 .part\uFF0C\u56DE\u9000\u5206\u652F\u8981\u81EA\u5DF1 mv \u5230\u76EE\u6807\u540D\uFF0C
  # \u5426\u5219\u540E\u9762\u7684\u68C0\u67E5\u4F1A\u627E\u4E0D\u5230\u76EE\u6807\u6587\u4EF6\u3001\u628A\u6210\u529F\u7684\u4E0B\u8F7D\u5224\u6210\u5931\u8D25\u3002
  rm -f "$T" "$T.aria2"
  curl -L --fail --retry 2 --retry-delay 1 -K "$C" -o "$T" "$U"
  [ -s "$T" ] || { rm -f "$T" "$C"; exit 1; }
  mv -f "$T" "$Y"
}
# aria2 \u6210\u529F\u65F6 .part \u5DF2\u5B8C\u6574\uFF0C\u53EA\u662F\u8FD8\u6CA1\u6362\u6210\u76EE\u6807\u540D\uFF1B\u5931\u8D25\u5206\u652F\u5DF2\u7ECF mv \u8FC7\u3002
rm -f "$T.aria2"
[ -s "$Y" ] || mv -f "$T" "$Y"
[ -s "$Y" ] || { rm -f "$C"; echo "\u4E0B\u8F7D\u7ED3\u679C\u4E3A\u7A7A"; exit 1; }
rm -f "$C" "$0"
`;
    await runScript(job, scriptPath, script2);
    void monitor(job);
    prune();
    return publicJob(job);
  }
  if (resolved.engine === "gopeed") {
    job.engine = engineLabel("gopeed");
    job.connections = connections;
    job.connectionSource = plan.source;
    const stageDir = `${targetDir.replace(/\/+$/, "")}/.yunget-gopeed-${id}`;
    const script2 = `set -e
T=${tempArg}
Y=${targetArg}
S=${shellPath(stageDir)}
U=${urlArg}
mkdir -p "$S"
# \u91CD\u8981\uFF1Agopeed \u5373\u4F7F\u5728 404/\u8FDE\u63A5\u62D2\u7EDD/500 \u65F6\u9000\u51FA\u7801\u4E5F\u662F 0\uFF0C
# \u53EA\u770B\u9000\u51FA\u7801\u4F1A\u628A\u5931\u8D25\u5F53\u6210\u529F\u3002\u5FC5\u987B\u4EE5\u4E0B\u5B8C\u7684\u6587\u4EF6\u4E3A\u51C6\u3002
gopeed -C ${connections} -D "$S" "$U" >/dev/null 2>&1 || true
F=$(find "$S" -type f -size +0c | head -n 1)
if [ -n "$F" ]; then
  mv -f "$F" "$Y"
else
  # \u6CA1\u62FF\u5230\u4EFB\u4F55\u5B57\u8282\uFF1A\u6362 curl \u518D\u8BD5\u4E00\u6B21\uFF08\u4EC5\u5F53\u8FD9\u5355\u4E0D\u9700\u8981\u8BF7\u6C42\u5934\uFF09\u3002
  rm -rf "$S"
  curl -L --fail --retry 2 --retry-delay 1 -o "$T" "$U"
  [ -s "$T" ] || { rm -rf "$T" "$C"; echo "\u4E0B\u8F7D\u7ED3\u679C\u4E3A\u7A7A"; exit 1; }
  mv -f "$T" "$Y"
fi
rm -rf "$S"
[ -s "$Y" ] || { rm -f "$C"; echo "\u4E0B\u8F7D\u7ED3\u679C\u4E3A\u7A7A"; exit 1; }
rm -f "$C" "$0"
`;
    await runScript(job, scriptPath, script2);
    void monitor(job);
    prune();
    return publicJob(job);
  }
  job.engine = engineLabel("curl");
  job.connections = 1;
  job.connectionSource = "curl-single";
  const script = `set -e
T=${tempArg}
Y=${targetArg}
C=${configArg}
U=${urlArg}
curl -L --fail --retry 2 --retry-delay 1 -C - -K "$C" -o "$T" "$U" || {
  code=$?
  if [ "$code" -eq 33 ] || [ "$code" -eq 36 ]; then
    rm -f "$T"
    curl -L --fail --retry 2 --retry-delay 1 -K "$C" -o "$T" "$U"
  else
    rm -f "$T" "$C"; exit "$code"
  fi
}
[ -s "$T" ] || { rm -f "$T" "$C"; echo "\u4E0B\u8F7D\u7ED3\u679C\u4E3A\u7A7A"; exit 1; }
mv -f "$T" "$Y"
rm -f "$C" "$0"
`;
  await runScript(job, scriptPath, script);
  void monitor(job);
  prune();
  return publicJob(job);
}
async function runScript(job, scriptPath, script) {
  await (0, import_plugin_sdk6.hostCall)("host.fs.write", { path: scriptPath, content: script });
  const started = await (0, import_plugin_sdk6.hostCall)("host.terminal.run", {
    command: `sh ${shellPath(scriptPath)}`,
    title: `\u4E0B\u8F7D ${job.name}`
  });
  job.tabId = started.tabId;
  job.state = "downloading";
}
async function pumpQueue(group) {
  if (!group) return;
  const waiting = [...jobs.values()].filter((job) => job.state === "queued" && job.group === group && pending.has(job.id)).sort((a, b) => a.createdAt - b.createdAt);
  if (waiting.length === 0) return;
  const next = waiting[0];
  const saved = pending.get(next.id);
  if (!saved) return;
  pending.delete(next.id);
  try {
    await startDownload(
      saved.platform,
      saved.name,
      saved.size,
      saved.target,
      saved.dir,
      saved.threads,
      saved.engineChoice,
      next.id
    );
  } catch (error) {
    (0, import_plugin_sdk6.log)(`\u6392\u961F\u4EFB\u52A1\u91CD\u65B0\u542F\u52A8\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
  }
}
async function monitor(job) {
  let offset = 0;
  let lastSize = 0;
  let lastAt = Date.now();
  let pendingOutput = "";
  let aria2Seen = null;
  for (; ; ) {
    await sleep(1e3);
    if (job.state === "cancelled") return;
    const parsed = parseAria2Received(pendingOutput);
    if (parsed !== null) aria2Seen = parsed;
    try {
      const stat2 = await (0, import_plugin_sdk6.hostCall)("host.fs.stat", {
        path: job.tempPath
      });
      if (stat2.exists) {
        job.received = aria2Seen ?? stat2.size;
        const now = Date.now();
        const delta = job.received - lastSize;
        const elapsed = (now - lastAt) / 1e3;
        if (elapsed > 0.5) {
          const instant = delta / elapsed;
          job.speed = job.speed ? job.speed * 0.6 + instant * 0.4 : instant;
          lastSize = job.received;
          lastAt = now;
        }
        if (job.total <= 0) job.total = stat2.size;
      }
    } catch {
    }
    const poll = await (0, import_plugin_sdk6.hostCall)("host.terminal.poll", { tabId: job.tabId, offset });
    offset = poll.offset;
    if (poll.state === "running") {
      pendingOutput = poll.output;
      (0, import_plugin_sdk6.emit)("jobs.changed", { id: job.id, state: job.state, received: job.received });
      continue;
    }
    pendingOutput = poll.output;
    if (poll.state === "cancelled") {
      job.state = "cancelled";
      job.finishedAt = Date.now();
      job.speed = 0;
      (0, import_plugin_sdk6.emit)("jobs.changed", { id: job.id, state: job.state });
      void pumpQueue(job.group);
      return;
    }
    if (poll.exitCode === 0) {
      const stat2 = await (0, import_plugin_sdk6.hostCall)("host.fs.stat", {
        path: job.targetPath
      }).catch(() => ({ exists: false, size: 0 }));
      if (stat2.exists && stat2.size > 0) {
        job.state = "done";
        job.received = stat2.size;
        job.total = stat2.size;
        job.speed = 0;
      } else {
        job.state = "failed";
        job.error = "\u4E0B\u8F7D\u547D\u4EE4\u5DF2\u7ED3\u675F\uFF0C\u4F46\u76EE\u6807\u6587\u4EF6\u4E0D\u5B58\u5728\u6216\u4E3A\u7A7A";
        job.speed = 0;
      }
      job.finishedAt = Date.now();
    } else {
      job.state = "failed";
      job.error = poll.output.trim().split("\n").slice(-3).join(" ").slice(0, 400) || "\u4E0B\u8F7D\u5931\u8D25";
      job.speed = 0;
      job.finishedAt = Date.now();
    }
    (0, import_plugin_sdk6.emit)("jobs.changed", { id: job.id, state: job.state });
    void pumpQueue(job.group);
    return;
  }
}
async function cancelJob(id) {
  const job = jobs.get(id);
  if (!job) throw new PluginError("JOB_NOT_FOUND", `\u6CA1\u6709\u8FD9\u4E2A\u4E0B\u8F7D\u4EFB\u52A1\uFF1A${id}`);
  if (job.state !== "downloading" && job.state !== "queued") return publicJob(job);
  job.state = "cancelled";
  job.finishedAt = Date.now();
  try {
    if (job.tabId) await (0, import_plugin_sdk6.hostCall)("host.terminal.stop", { tabId: job.tabId });
  } catch {
  }
  (0, import_plugin_sdk6.emit)("jobs.changed", { id, state: job.state });
  void pumpQueue(job.group);
  return publicJob(job);
}
async function clearFinished() {
  let removed = 0;
  for (const [id, job] of jobs) {
    if (job.state === "done" || job.state === "failed" || job.state === "cancelled") {
      jobs.delete(id);
      removed += 1;
    }
  }
  (0, import_plugin_sdk6.emit)("jobs.changed", { id: "", state: "cleared" });
  return removed;
}
function jobSummary() {
  const summary = { total: 0, downloading: 0, queued: 0, done: 0, failed: 0 };
  for (const job of jobs.values()) {
    summary.total += 1;
    if (job.state === "downloading") summary.downloading += 1;
    else if (job.state === "queued") summary.queued += 1;
    else if (job.state === "done") summary.done += 1;
    else if (job.state === "failed" || job.state === "cancelled") summary.failed += 1;
  }
  return summary;
}
function groupUsage() {
  const map = /* @__PURE__ */ new Map();
  for (const job of jobs.values()) {
    if (job.state !== "downloading" || !job.group) continue;
    const entry = map.get(job.group) ?? { connections: 0, tasks: 0 };
    entry.connections += job.connections ?? 1;
    entry.tasks += 1;
    map.set(job.group, entry);
  }
  return [...map.entries()].map(([group, value]) => ({ group, ...value }));
}

// src/handlers/tools.ts
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}
function platformArg(args) {
  const value = text(args.platform).toLowerCase();
  if (ALL_PLATFORMS.includes(value)) return value;
  throw new PluginError("PARAM_INVALID", `platform \u9700\u4E3A ${ALL_PLATFORMS.join(" / ")}`);
}
async function clientFor(platform) {
  const accounts = await listAccounts();
  const account = requireAccount(accounts, platform);
  const resolved = createClient(platform, account.credential);
  return { account, ...resolved };
}
async function clientForShare(platform) {
  const accounts = await listAccounts();
  const account = accounts.find((item) => item.platform === platform);
  return createClient(platform, account?.credential ?? "");
}
function defaultParent(platform) {
  return rootParentId(platform);
}
function summarize(items) {
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    size: item.size,
    sizeText: formatSize(item.size),
    isDir: item.isDir,
    path: item.path
  }));
}
function itemArg(raw) {
  const value = raw ?? {};
  return {
    id: text(value.id),
    name: text(value.name),
    size: Number(value.size ?? 0),
    isDir: Boolean(value.isDir),
    path: text(value.path) || void 0,
    token: text(value.token) || void 0,
    shareId: text(value.shareId) || void 0,
    shareToken: text(value.shareToken) || void 0,
    userId: text(value.userId) || void 0,
    parentId: text(value.parentId) || void 0
  };
}
function itemsArg(args) {
  const raw = args.items;
  if (Array.isArray(raw)) return raw.map(itemArg).filter((item) => item.id);
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(",").map((id2) => id2.trim()).filter(Boolean).map((id2) => ({ id: id2, name: "", size: 0, isDir: false }));
  }
  const id = text(args.id) || text(args.itemId);
  if (id) {
    return [
      {
        id,
        name: text(args.name),
        size: Number(args.size ?? 0),
        isDir: Boolean(args.isDir),
        path: text(args.path) || void 0,
        token: text(args.token) || void 0,
        shareId: text(args.shareId) || void 0,
        shareToken: text(args.shareToken) || void 0,
        userId: text(args.userId) || void 0
      }
    ];
  }
  return [];
}
async function flush(platform, credential) {
  const refreshed = credential();
  if (refreshed) await refreshCredential(platform, refreshed);
}
var tools = {
  /** 列出已登录账号与下载目录等基础状态，让 AI 先看有什么可用。 */
  "tools.status": async () => {
    const settings = await getSettings();
    const accounts = await listAccounts();
    const jobs2 = listJobs();
    return {
      accounts: accounts.map((item) => ({
        platform: item.platform,
        name: PLATFORM_LABEL[item.platform],
        label: item.label,
        loggedIn: Boolean(item.credential)
      })),
      // 返回实际会用的目录，避免 AI 以为没配置。
      downloadDir: await resolveDownloadDir(settings.downloadDir),
      // 并发设置：AI 不该自己猜为什么下载慢。
      threads: {
        global: settings.globalThreads,
        maxPerServer: ARIA2_MAX_PER_SERVER,
        byPlatform: settings.threadsByPlatform
      },
      // 引擎与可用性：AI 需要知道能不能切到 gopeed。
      engine: await engineStatus(settings.downloadEngine).then((info) => ({
        choice: info.choice,
        active: info.engine,
        label: info.label,
        available: info.available,
        error: info.error
      })),
      jobs: {
        active: jobs2.filter((job) => job.state === "downloading").length,
        queued: jobs2.filter((job) => job.state === "queued").length,
        total: jobs2.length,
        // 同账号并发预算被占了多少，用于解释排队。
        groups: groupUsage()
      }
    };
  },
  /** 解析分享链接并列出文件。 */
  "tools.resolve": async (args) => {
    const link = text(args.link);
    if (!link) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 link \u53C2\u6570");
    const parsed = parseShareLink(link, text(args.password));
    if (!parsed) {
      throw new PluginError(
        "LINK_UNSUPPORTED",
        "\u65E0\u6CD5\u8BC6\u522B\u8BE5\u94FE\u63A5\u3002\u76EE\u524D\u652F\u6301\u5938\u514B\u3001UC\u3001\u8FC5\u96F7\u3001123\u3001115\u3001139\u3001\u5149\u9E2D\u3001\u84DD\u594F\u4E91\u3001\u84DD\u594F\u4F18\u4EAB\u4E0E\u767E\u5EA6\u7F51\u76D8\u7684\u5206\u4EAB\u94FE\u63A5"
      );
    }
    const { client, credential } = await clientForShare(parsed.platform);
    if (!client.resolveShare) {
      throw new PluginError("PLATFORM_UNSUPPORTED", `${displayName(parsed.platform)}\u6682\u4E0D\u652F\u6301\u5206\u4EAB\u89E3\u6790`);
    }
    const result = await client.resolveShare(parsed.shareId, parsed.password, text(args.parentId) || "0");
    const refreshed = credential();
    if (refreshed) await refreshCredential(parsed.platform, refreshed);
    return {
      platform: parsed.platform,
      platformName: PLATFORM_LABEL[parsed.platform],
      shareId: parsed.shareId,
      title: result.title,
      count: result.items.length,
      files: summarize(result.items)
    };
  },
  /** 列出个人网盘目录或搜索。 */
  "tools.list": async (args) => {
    const platform = platformArg(args);
    const { client, credential } = await clientFor(platform);
    const items = await client.listDir(text(args.parentId) || defaultParent(platform), text(args.keyword));
    const refreshed = credential();
    if (refreshed) await refreshCredential(platform, refreshed);
    return {
      platform,
      parentId: text(args.parentId) || defaultParent(platform),
      count: items.length,
      files: summarize(items)
    };
  },
  /** 取直链并交给执行环境下载，返回任务 id。 */
  "tools.download": async (args) => {
    const platform = platformArg(args);
    const name = text(args.name);
    const itemId = text(args.id);
    if (!name || !itemId) throw new PluginError("PARAM_INVALID", "\u9700\u8981\u63D0\u4F9B id \u4E0E name\uFF08\u6765\u81EA resolving \u6216 list \u7ED3\u679C\uFF09");
    const { client, credential } = await clientFor(platform);
    const item = {
      id: itemId,
      name,
      size: Number(args.size ?? 0),
      isDir: false,
      path: text(args.path) || void 0,
      token: text(args.token) || void 0,
      shareId: text(args.shareId) || void 0,
      shareToken: text(args.shareToken) || void 0,
      userId: text(args.userId) || void 0
    };
    const target = await client.downloadUrl(item);
    const refreshed = credential();
    if (refreshed) await refreshCredential(platform, refreshed);
    const settings = await getSettings();
    const dir = text(args.dir) || settings.downloadDir;
    const job = await startDownload(platform, name, item.size, target, dir, {
      globalThreads: settings.globalThreads,
      threadsByPlatform: settings.threadsByPlatform
    }, settings.downloadEngine);
    (0, import_plugin_sdk7.log)(`\u5DF2\u521B\u5EFA\u4E0B\u8F7D\u4EFB\u52A1 ${job.id}\uFF1A${name}`);
    return {
      jobId: job.id,
      name: job.name,
      targetPath: job.targetPath,
      state: job.state,
      engine: job.engine,
      connections: job.connections
    };
  },
  /** 上传本地文件到网盘指定目录。 */
  "tools.upload": async (args) => {
    const platform = platformArg(args);
    const localPath = text(args.path);
    if (!localPath) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 path \u53C2\u6570\uFF08\u8981\u4E0A\u4F20\u7684\u6587\u4EF6\u8DEF\u5F84\uFF09");
    const stat2 = await statFile(localPath);
    const name = text(args.name) || localPath.split("/").pop() || "upload.bin";
    const { client, credential } = await clientFor(platform);
    const parentId = text(args.parentId) || defaultParent(platform);
    await (0, import_plugin_sdk7.hostCall)("host.notify", {
      title: `\u5F00\u59CB\u4E0A\u4F20\u5230${displayName(platform)}`,
      body: `${name}\uFF08${formatSize(stat2.size)}\uFF09`
    }).catch(() => {
    });
    let lastReport = 0;
    const result = await client.upload(parentId, name, stat2.size, {
      path: localPath,
      local: stat2.local
    }, (sent) => {
      if (Date.now() - lastReport > 5e3) {
        lastReport = Date.now();
        (0, import_plugin_sdk7.log)(`\u4E0A\u4F20 ${name}\uFF1A${formatSize(sent)} / ${formatSize(stat2.size)}`);
      }
    });
    const refreshed = credential();
    if (refreshed) await refreshCredential(platform, refreshed);
    const settings = await getSettings();
    if (settings.notifyOnFinish) {
      await (0, import_plugin_sdk7.hostCall)("host.notify", {
        title: "\u4E0A\u4F20\u5B8C\u6210",
        body: `${name} \u5DF2\u4E0A\u4F20\u5230${displayName(platform)}${result.instant ? "\uFF08\u79D2\u4F20\uFF09" : ""}`
      }).catch(() => {
      });
    }
    return {
      platform,
      name,
      size: stat2.size,
      sizeText: formatSize(stat2.size),
      instant: result.instant,
      fileId: result.fileId ?? result.fsId ?? ""
    };
  },
  /** 保存账号凭据（AI 也可以帮用户写入 Cookie）。 */
  "tools.login": async (args) => {
    const platform = platformArg(args);
    const credential = text(args.credential);
    if (!credential) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 credential \u53C2\u6570");
    if (platform === "baidu" && !/bduss=/i.test(credential)) {
      throw new PluginError("PARAM_INVALID", "\u767E\u5EA6\u8D26\u53F7\u9700\u8981\u63D0\u4F9B\u5305\u542B BDUSS \u7684 Cookie \u4E32");
    }
    const resolved = createClient(platform, credential);
    let nickname = "";
    try {
      nickname = (await verifyCredential(platform, credential)).nickname;
    } catch (error) {
      throw new PluginError("LOGIN_FAILED", `\u51ED\u636E\u6821\u9A8C\u5931\u8D25\uFF1A${errorMessage(error)}`);
    }
    await saveAccount(platform, text(args.label) || nickname || PLATFORM_LABEL[platform], resolved.credential());
    return {
      platform,
      platformName: PLATFORM_LABEL[platform],
      saved: true
    };
  },
  /** 设置下载引擎与并发。AI 可以替用户调，但参数越界会直接报错。 */
  "tools.configure": async (args) => {
    const patch = {};
    const engineRaw = text(args.engine).toLowerCase();
    if (engineRaw) {
      if (!["auto", "aria2", "gopeed", "curl"].includes(engineRaw)) {
        throw new PluginError("PARAM_INVALID", "engine \u9700\u4E3A auto / aria2 / gopeed / curl");
      }
      if (engineRaw !== "auto") {
        const available = await detectAvailable();
        if (!available.includes(engineRaw)) {
          throw new PluginError(
            "ENGINE_UNAVAILABLE",
            `\u6267\u884C\u73AF\u5883\u91CC\u6CA1\u6709 ${engineRaw}\uFF0C\u5DF2\u5B89\u88C5\u7684\u53EA\u6709\uFF1A${available.join(" / ") || "\u65E0"}`
          );
        }
      }
      patch.downloadEngine = engineRaw;
    }
    if (args.threads !== void 0) {
      const value = Number(args.threads);
      if (!Number.isFinite(value) || value < 1 || value > MAX_CONFIGURABLE) {
        throw new PluginError("PARAM_INVALID", `threads \u9700\u5728 1..${MAX_CONFIGURABLE} \u4E4B\u95F4`);
      }
      patch.globalThreads = Math.trunc(value);
    }
    if (Object.keys(patch).length === 0) {
      throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u4FEE\u6539\u7684\u9879\uFF0C\u8BF7\u63D0\u4F9B engine \u6216 threads");
    }
    const settings = await updateSettings(patch);
    const engine = await engineStatus(settings.downloadEngine);
    return {
      saved: true,
      engine: { choice: engine.choice, active: engine.engine, label: engine.label },
      threads: {
        global: settings.globalThreads,
        maxPerServer: ARIA2_MAX_PER_SERVER,
        note: engine.suggestAria2 ? "\u672A\u5B89\u88C5 aria2c\uFF0C\u591A\u7EBF\u7A0B\u4E0E\u81EA\u5B9A\u4E49\u8BF7\u6C42\u5934\u53D7\u9650" : ""
      }
    };
  },
  /** 查看下载任务。 */
  "tools.jobs": async (args) => {
    const jobs2 = listJobs();
    const id = text(args.id);
    if (id) {
      const job = jobs2.find((item) => item.id === id);
      if (!job) throw new PluginError("JOB_NOT_FOUND", `\u6CA1\u6709\u8FD9\u4E2A\u4EFB\u52A1\uFF1A${id}`);
      return { job };
    }
    return {
      count: jobs2.length,
      jobs: jobs2.map((job) => ({
        id: job.id,
        name: job.name,
        state: job.state,
        targetPath: job.targetPath,
        received: job.received,
        total: job.total,
        progress: job.total > 0 ? Math.round(job.received / job.total * 100) : null,
        error: job.error
      }))
    };
  },
  /** 新建文件夹。 */
  "tools.mkdir": async (args) => {
    const platform = platformArg(args);
    const name = text(args.name);
    if (!name) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 name \u53C2\u6570\uFF08\u6587\u4EF6\u5939\u540D\uFF09");
    const parentId = text(args.parentId) || defaultParent(platform);
    const { client, credential } = await clientFor(platform);
    ensureOp(platform, "mkdir", client);
    const id = await client.mkdir(parentId, name);
    await flush(platform, credential);
    return { platform, parentId, name, id };
  },
  /** 重命名单个文件或文件夹。 */
  "tools.rename": async (args) => {
    const platform = platformArg(args);
    const newName = text(args.newName) || text(args.name);
    if (!newName) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 newName \u53C2\u6570\uFF08\u65B0\u540D\u5B57\uFF09");
    const items = itemsArg(args);
    if (items.length !== 1) {
      throw new PluginError("PARAM_INVALID", "\u91CD\u547D\u540D\u4E00\u6B21\u53EA\u80FD\u4F20\u4E00\u4E2A\u6761\u76EE");
    }
    const item = items[0];
    const target = platform === "baidu" ? item.path ?? item.id : item.id;
    if (!target) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 id\uFF08\u6216\u767E\u5EA6\u9700\u8981\u7684 path\uFF09\u53C2\u6570");
    const { client, credential } = await clientFor(platform);
    ensureOp(platform, "rename", client);
    if (platform === "lanzou" || platform === "ilanzou") {
      const extended = client;
      await extended.rename(target, newName, item.isDir);
    } else {
      await client.rename(target, newName);
    }
    await flush(platform, credential);
    return { platform, id: target, newName };
  },
  /** 移动到指定目录。 */
  "tools.move": async (args) => {
    const platform = platformArg(args);
    const destParentId = text(args.parentId) || text(args.destParentId) || defaultParent(platform);
    const items = itemsArg(args);
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 items \u6216 id \u53C2\u6570");
    const support = opSupport(platform, "move");
    if (support.fileOnly && items.some((item) => item.isDir)) {
      throw new PluginError("UNSUPPORTED", `${displayName(platform)}\u4E0D\u652F\u6301\u79FB\u52A8\u6587\u4EF6\u5939`);
    }
    const { client, credential } = await clientFor(platform);
    ensureOp(platform, "move", client);
    const ids = platform === "baidu" ? items.map((item) => item.path ?? item.id) : items.map((item) => item.id);
    if (platform === "ilanzou") {
      const folderIds = ids.filter((_, index) => items[index].isDir);
      const fileIds = ids.filter((_, index) => !items[index].isDir);
      const extended = client;
      await extended.move(folderIds, destParentId, fileIds);
    } else {
      await client.move(ids, destParentId);
    }
    await flush(platform, credential);
    return { platform, count: items.length, parentId: destParentId };
  },
  /**
   * 删除文件或文件夹。
   *
   * 这是破坏性操作：调用前必须向用户复述要删的条目名与数量并得到确认。
   * 各平台实际执行的都是进回收站，但不应依赖回收站可恢复。
   */
  "tools.delete": async (args) => {
    const platform = platformArg(args);
    const items = itemsArg(args);
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 items \u6216 id \u53C2\u6570");
    const { client, credential } = await clientFor(platform);
    ensureOp(platform, "delete", client);
    const prepared = platform === "baidu" ? items.map((item) => ({ ...item, path: item.path ?? item.id })) : items;
    await client.remove(prepared);
    await flush(platform, credential);
    return { platform, deleted: items.length, names: items.map((item) => item.name).filter(Boolean) };
  },
  /** 创建分享链接。 */
  "tools.share": async (args) => {
    const platform = platformArg(args);
    const items = itemsArg(args);
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 items \u6216 id \u53C2\u6570");
    const options = {
      title: text(args.title) || void 0,
      passcode: text(args.passcode) || void 0,
      expireDays: args.expireDays === void 0 ? 0 : Number(args.expireDays) || 0
    };
    const { client, credential } = await clientFor(platform);
    ensureOp(platform, "share", client);
    const result = await client.createShare(items, options);
    await flush(platform, credential);
    return {
      platform,
      url: result.url,
      shareId: result.shareId,
      passcode: result.passcode
    };
  },
  /**
   * 转存别人分享到自己网盘。
   *
   * 需要先 resolve 拿到条目的 id 与 token（各家叫法不同），再传进来。
   */
  "tools.transfer": async (args) => {
    const platform = platformArg(args);
    const shareId = text(args.shareId);
    if (!shareId) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 shareId \u53C2\u6570\uFF08\u6765\u81EA resolve \u7ED3\u679C\uFF09");
    const items = itemsArg(args);
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 items \u53C2\u6570\uFF08\u6765\u81EA resolve \u7ED3\u679C\uFF09");
    const parentId = text(args.parentId) || defaultParent(platform);
    const { client, credential } = await clientFor(platform);
    ensureOp(platform, "transfer", client);
    await client.transfer(shareId, text(args.password), items, parentId);
    await flush(platform, credential);
    return { platform, count: items.length, parentId };
  },
  /**
   * 网盘内复制。
   *
   * 参考实现的 10 家里都没有网盘内复制的端点，所以这个工具只会返回不支持说明。
   * 保留它是因为调用方会自然地想到「复制」，明确报不支持比让 AI 臆测要好。
   */
  "tools.copy": async (args) => {
    const platform = platformArg(args);
    const support = opSupport(platform, "copy");
    throw new PluginError(
      "UNSUPPORTED",
      `${displayName(platform)}\u4E0D\u652F\u6301\u590D\u5236\uFF1A${support.reason ?? "\u8BE5\u5E73\u53F0\u6CA1\u6709\u7F51\u76D8\u5185\u590D\u5236\u7684\u63A5\u53E3"}`
    );
  }
};

// src/handlers/pages.ts
var import_plugin_sdk8 = __toESM(require_dist());
init_errors();
var smsChallenges = /* @__PURE__ */ new Map();
function text2(value) {
  return typeof value === "string" ? value.trim() : "";
}
var PLATFORMS = ALL_PLATFORMS;
function platformOf(args) {
  const value = text2(args.platform).toLowerCase();
  if (!PLATFORMS.includes(value)) {
    throw new PluginError("PARAM_INVALID", `platform \u9700\u4E3A ${PLATFORMS.join(" / ")}`);
  }
  return value;
}
function defaultParent2(platform) {
  return rootParentId(platform);
}
function viewItem(item) {
  return {
    id: item.id,
    name: item.name,
    size: item.size,
    sizeText: formatSize(item.size),
    isDir: item.isDir,
    path: item.path ?? "",
    token: item.token ?? "",
    shareId: item.shareId ?? "",
    shareToken: item.shareToken ?? "",
    userId: item.userId ?? ""
  };
}
async function clientOf(platform) {
  const accounts = await listAccounts();
  const account = accounts.find((item) => item.platform === platform);
  if (!account?.credential) {
    throw new PluginError("NO_ACCOUNT", `\u8FD8\u672A\u767B\u5F55${displayName(platform)}`);
  }
  return createClient(platform, account.credential);
}
function itemOf(args) {
  return {
    id: text2(args.id),
    name: text2(args.name),
    size: Number(args.size ?? 0),
    isDir: Boolean(args.isDir),
    path: text2(args.path) || void 0,
    token: text2(args.token) || void 0,
    shareId: text2(args.shareId) || void 0,
    shareToken: text2(args.shareToken) || void 0,
    userId: text2(args.userId) || void 0
  };
}
var pages = {
  /** 页面首屏：账号、设置、任务概览。 */
  "ui.status": async () => {
    const accounts = await listAccounts();
    const settings = await getSettings();
    return {
      platforms: PLATFORMS.map((platform) => {
        const account = accounts.find((item) => item.platform === platform);
        return {
          platform,
          name: PLATFORM_LABEL[platform],
          loggedIn: Boolean(account?.credential),
          label: account?.label ?? "",
          modes: loginModes(platform)
        };
      }),
      settings: { ...settings, effectiveDownloadDir: await resolveDownloadDir(settings.downloadDir) },
      jobs: jobSummary(),
      engine: await engineStatus(settings.downloadEngine),
      // 并发的上限与提示文案交给背端算，页面不再重复一份数值。
      threads: {
        global: settings.globalThreads,
        byPlatform: settings.threadsByPlatform,
        maxConfigurable: MAX_CONFIGURABLE,
        maxPerServer: ARIA2_MAX_PER_SERVER,
        maxGopeed: GOPEED_MAX_CONNECTIONS,
        // 当前引擎实际能用多少，页面据此提示与校验。
        maxForEngine: maxConfigurableFor(settings.downloadEngine === "auto" ? "aria2" : settings.downloadEngine),
        warning: threadWarning(
          settings.globalThreads,
          settings.downloadEngine === "auto" ? "aria2" : settings.downloadEngine
        ),
        safeCaps: Object.fromEntries(PLATFORMS.map((platform) => [platform, safeCapOf(platform)]))
      }
    };
  },
  "ui.saveSettings": async (args) => {
    const patch = {};
    if (args.downloadDir !== void 0) patch.downloadDir = text2(args.downloadDir);
    if (args.notifyOnFinish !== void 0) patch.notifyOnFinish = Boolean(args.notifyOnFinish);
    if (args.globalThreads !== void 0) {
      const value = Number(args.globalThreads);
      if (!Number.isFinite(value) || value < 1 || value > MAX_CONFIGURABLE) {
        throw new PluginError("PARAM_INVALID", `\u7EBF\u7A0B\u6570\u9700\u5728 1..${MAX_CONFIGURABLE} \u4E4B\u95F4`);
      }
      patch.globalThreads = Math.trunc(value);
    }
    if (args.threadsByPlatform !== void 0) {
      const raw = args.threadsByPlatform;
      if (typeof raw !== "object" || raw === null) {
        throw new PluginError("PARAM_INVALID", "threadsByPlatform \u9700\u8981\u662F\u5BF9\u8C61");
      }
      const next = {};
      for (const [key, value] of Object.entries(raw)) {
        const platform = key;
        if (!PLATFORMS.includes(platform)) continue;
        const num = Number(value);
        if (num === 0) continue;
        if (!Number.isFinite(num) || num < 1 || num > MAX_CONFIGURABLE) {
          throw new PluginError("PARAM_INVALID", `${key} \u7684\u7EBF\u7A0B\u6570\u9700\u5728 1..${MAX_CONFIGURABLE} \u4E4B\u95F4`);
        }
        next[platform] = Math.trunc(num);
      }
      patch.threadsByPlatform = next;
    }
    if (args.downloadEngine !== void 0) {
      const value = text2(args.downloadEngine);
      if (!["auto", "aria2", "gopeed", "curl"].includes(value)) {
        throw new PluginError("PARAM_INVALID", "downloadEngine \u9700\u4E3A auto / aria2 / gopeed / curl");
      }
      patch.downloadEngine = value;
    }
    const settings = await updateSettings(patch);
    return { settings };
  },
  /** 保存账号前先真的请求一次目录，校验凭据可用。 */
  "ui.saveAccount": async (args) => {
    const platform = platformOf(args);
    const credential = text2(args.credential);
    if (!credential) throw new PluginError("PARAM_INVALID", "\u8BF7\u586B\u5199 Cookie \u6216\u4EE4\u724C");
    const resolved = createClient(platform, credential);
    let nickname = "";
    try {
      nickname = (await verifyCredential(platform, credential)).nickname;
    } catch (error) {
      throw new PluginError("LOGIN_FAILED", errorMessage(error));
    }
    await saveAccount(platform, text2(args.label) || nickname || PLATFORM_LABEL[platform], resolved.credential());
    return { ok: true, nickname };
  },
  /** 账号密码登录（目前只有 123 网盘支持），成功后直接存 token。 */
  "ui.passwordLogin": async (args) => {
    const platform = platformOf(args);
    const impl = passwordLoginOf(platform);
    if (!impl) throw new PluginError("UNSUPPORTED", `${displayName(platform)}\u4E0D\u652F\u6301\u8D26\u53F7\u5BC6\u7801\u767B\u5F55`);
    const account = text2(args.account);
    const password = typeof args.password === "string" ? args.password : "";
    if (!account || !password) throw new PluginError("PARAM_INVALID", "\u8BF7\u586B\u5199\u8D26\u53F7\u548C\u5BC6\u7801");
    const result = await impl.loginWithPassword(account, password);
    await saveAccount(platform, text2(args.label) || result.nickname || PLATFORM_LABEL[platform], result.credential);
    return { ok: true, nickname: result.nickname };
  },
  /** 发短信验证码：返回中间态提示，令牌留在进程里。 */
  "ui.sendSmsCode": async (args) => {
    const platform = platformOf(args);
    const impl = smsLoginOf(platform);
    if (!impl) throw new PluginError("UNSUPPORTED", `${displayName(platform)}\u4E0D\u652F\u6301\u77ED\u4FE1\u9A8C\u8BC1\u7801\u767B\u5F55`);
    const challenge = await impl.sendSmsCode(text2(args.phone));
    smsChallenges.set(platform, challenge);
    return { message: challenge.message, phone: challenge.phone };
  },
  /** 校验短信验证码并保存凭据。 */
  "ui.verifySmsCode": async (args) => {
    const platform = platformOf(args);
    const impl = smsLoginOf(platform);
    if (!impl) throw new PluginError("UNSUPPORTED", `${displayName(platform)}\u4E0D\u652F\u6301\u77ED\u4FE1\u9A8C\u8BC1\u7801\u767B\u5F55`);
    const challenge = smsChallenges.get(platform);
    if (!challenge) throw new PluginError("NO_CHALLENGE", "\u8BF7\u5148\u53D1\u9001\u9A8C\u8BC1\u7801");
    if (Date.now() - challenge.createdAt > 10 * 60 * 1e3) {
      smsChallenges.delete(platform);
      throw new PluginError("CHALLENGE_EXPIRED", "\u9A8C\u8BC1\u7801\u5DF2\u8D85\u65F6\uFF0C\u8BF7\u91CD\u65B0\u53D1\u9001");
    }
    const result = await impl.loginWithSms(challenge, text2(args.code));
    smsChallenges.delete(platform);
    await saveAccount(platform, text2(args.label) || result.nickname || PLATFORM_LABEL[platform], result.credential);
    return { ok: true, nickname: result.nickname };
  },
  "ui.removeAccount": async (args) => {
    const platform = platformOf(args);
    await removeAccount(platform);
    return { ok: true };
  },
  /** 文件浏览：个人网盘目录。 */
  "ui.list": async (args) => {
    const platform = platformOf(args);
    const parentId = text2(args.parentId) || defaultParent2(platform);
    const resolved = await clientOf(platform);
    const items = await resolved.client.listDir(parentId, text2(args.keyword));
    return {
      platform,
      parentId,
      files: items.map(viewItem)
    };
  },
  /** 分享链接浏览：解析后返回列表，供页面点选下载。 */
  "ui.resolve": async (args) => {
    const link = text2(args.link);
    const parsed = parseShareLink(link, text2(args.password));
    if (!parsed) throw new PluginError("LINK_UNSUPPORTED", "\u65E0\u6CD5\u8BC6\u522B\u8BE5\u94FE\u63A5");
    const accounts = await listAccounts();
    const account = accounts.find((item) => item.platform === parsed.platform);
    const resolved = createClient(parsed.platform, account?.credential ?? "");
    if (!resolved.client.resolveShare) {
      throw new PluginError("PLATFORM_UNSUPPORTED", `${displayName(parsed.platform)}\u6682\u4E0D\u652F\u6301\u5206\u4EAB\u89E3\u6790`);
    }
    const result = await resolved.client.resolveShare(
      parsed.shareId,
      parsed.password,
      text2(args.parentId) || "0"
    );
    return {
      platform: parsed.platform,
      platformName: PLATFORM_LABEL[parsed.platform],
      shareId: parsed.shareId,
      password: parsed.password,
      title: result.title,
      files: result.items.map(viewItem)
    };
  },
  "ui.download": async (args) => {
    const platform = platformOf(args);
    const itemId = text2(args.id);
    const name = text2(args.name);
    if (!itemId || !name) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11 id \u6216 name");
    const resolved = await clientOf(platform);
    const item = {
      id: itemId,
      name,
      size: Number(args.size ?? 0),
      isDir: false,
      path: text2(args.path) || void 0,
      token: text2(args.token) || void 0,
      shareId: text2(args.shareId) || void 0,
      shareToken: text2(args.shareToken) || void 0,
      userId: text2(args.userId) || void 0
    };
    const target = await resolved.client.downloadUrl(item);
    const settings = await getSettings();
    const dir = text2(args.dir) || settings.downloadDir;
    const job = await startDownload(platform, name, item.size, target, dir, {
      globalThreads: settings.globalThreads,
      threadsByPlatform: settings.threadsByPlatform
    }, settings.downloadEngine);
    return { job };
  },
  "ui.upload": async (args) => {
    const platform = platformOf(args);
    const localPath = text2(args.path);
    if (!localPath) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11\u6587\u4EF6\u8DEF\u5F84");
    const { statFile: statFile2 } = await Promise.resolve().then(() => (init_files(), files_exports));
    const stat2 = await statFile2(localPath);
    const name = text2(args.name) || localPath.split("/").pop() || "upload.bin";
    const resolved = await clientOf(platform);
    const result = await resolved.client.upload(
      text2(args.parentId) || defaultParent2(platform),
      name,
      stat2.size,
      { path: localPath, local: stat2.local }
    );
    (0, import_plugin_sdk8.log)(`\u9875\u9762\u4E0A\u4F20\u5B8C\u6210\uFF1A${name}`);
    return { name, size: stat2.size, sizeText: formatSize(stat2.size), instant: result.instant };
  },
  "ui.jobs": async () => ({ jobs: listJobs() }),
  /** 页面：新建文件夹。与 AI 工具走同一套客户端方法。 */
  "ui.mkdir": async (args) => {
    const platform = platformOf(args);
    const name = text2(args.name);
    if (!name) throw new PluginError("PARAM_INVALID", "\u8BF7\u586B\u5199\u6587\u4EF6\u5939\u540D");
    const parentId = text2(args.parentId) || defaultParent2(platform);
    const resolved = await clientOf(platform);
    ensureOp(platform, "mkdir", resolved.client);
    const id = await resolved.client.mkdir(parentId, name);
    return { id, name, parentId };
  },
  /** 页面：重命名单个条目。 */
  "ui.rename": async (args) => {
    const platform = platformOf(args);
    const newName = text2(args.newName);
    if (!newName) throw new PluginError("PARAM_INVALID", "\u8BF7\u586B\u5199\u65B0\u540D\u5B57");
    const item = itemOf(args);
    const target = platform === "baidu" ? item.path ?? item.id : item.id;
    if (!target) throw new PluginError("PARAM_INVALID", "\u7F3A\u5C11\u6761\u76EE id");
    const resolved = await clientOf(platform);
    ensureOp(platform, "rename", resolved.client);
    if (platform === "lanzou" || platform === "ilanzou") {
      const extended = resolved.client;
      await extended.rename(target, newName, item.isDir);
    } else {
      await resolved.client.rename(target, newName);
    }
    return { id: target, newName };
  },
  /**
   * 页面：删除。
   *
   * 破坏性操作：页面上必须已经让用户确认过（弹框），这里不再重复确认。
   */
  "ui.delete": async (args) => {
    const platform = platformOf(args);
    const raw = Array.isArray(args.items) ? args.items : [args];
    const items = raw.map((entry) => itemOf(entry ?? {})).filter((item) => item.id || item.path);
    if (items.length === 0) throw new PluginError("PARAM_INVALID", "\u6CA1\u6709\u8981\u5220\u9664\u7684\u6761\u76EE");
    const resolved = await clientOf(platform);
    ensureOp(platform, "delete", resolved.client);
    const prepared = platform === "baidu" ? items.map((item) => ({ ...item, path: item.path ?? item.id })) : items;
    await resolved.client.remove(prepared);
    return { deleted: items.length, names: items.map((item) => item.name).filter(Boolean) };
  },
  /**
   * 页面：当前平台能用手动写操作。
   *
   * 页面靠它决定按钮显不显示，避免点了才报「不支持」。
   */
  "ui.ops": async (args) => {
    const platform = platformOf(args);
    return {
      mkdir: opSupport(platform, "mkdir").supported,
      rename: opSupport(platform, "rename").supported,
      delete: opSupport(platform, "delete").supported,
      move: opSupport(platform, "move").supported,
      share: opSupport(platform, "share").supported,
      transfer: opSupport(platform, "transfer").supported
    };
  },
  /**
   * 判断一段文本里有没有受支持的分享链接，供页面剪贴板提示使用。
   *
   * 只做本地匹配，不发任何请求：用户可能只是复制了一段含链接的文字，
   * 自动解析会白跑一次平台请求。
   */
  "ui.detectLink": async (args) => {
    const text3 = typeof args.text === "string" ? args.text : "";
    if (!text3.trim()) return { matched: false };
    const parsed = parseShareLink(text3);
    if (!parsed) return { matched: false };
    return {
      matched: true,
      platform: parsed.platform,
      platformName: PLATFORM_LABEL[parsed.platform],
      shareId: parsed.shareId,
      password: parsed.password,
      url: parsed.raw
    };
  },
  "ui.cancelJob": async (args) => {
    const job = await cancelJob(text2(args.id));
    return { job };
  },
  "ui.clearJobs": async () => ({ removed: await clearFinished() }),
  /** 让用户从容器/服务器上直接挑文件时用：列出目录。 */
  "ui.browse": async (args) => {
    const path = text2(args.path) || ".";
    try {
      const listing = await (0, import_plugin_sdk8.hostCall)(
        "host.fs.list",
        { path }
      );
      return {
        path,
        entries: listing.entries.map((entry) => ({
          name: entry.name,
          isDir: entry.isDir,
          size: entry.size,
          sizeText: formatSize(entry.size)
        }))
      };
    } catch (error) {
      throw new PluginError("LIST_FAILED", errorMessage(error));
    }
  }
};

// src/index.ts
(0, import_plugin_sdk9.definePlugin)({
  handlers: {
    ...tools,
    ...pages
  }
});
