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
    exports2.emit = emit;
    exports2.log = log10;
    exports2.definePlugin = definePlugin2;
    var readline_1 = require("readline");
    var SUPPORTED_METHODS = /* @__PURE__ */ new Set(["tool.invoke", "hook.invoke", "ui.invoke"]);
    var pending = /* @__PURE__ */ new Map();
    var hostSeq = 0;
    var started = false;
    function send(message) {
      process.stdout.write(JSON.stringify(message) + "\n");
    }
    function errorMessage2(error) {
      return String((error === null || error === void 0 ? void 0 : error.message) || error);
    }
    function errorCode2(error) {
      const code = error === null || error === void 0 ? void 0 : error.code;
      return typeof code === "string" && code ? code : "PLUGIN_ERROR";
    }
    function hostCall8(method, params) {
      const id = "host-" + ++hostSeq;
      return new Promise((resolve, reject) => {
        pending.set(id, {
          resolve: (value) => resolve(value),
          reject
        });
        send({ jsonrpc: "2.0", id, method, params: params !== null && params !== void 0 ? params : {} });
      });
    }
    function emit(name, payload = null) {
      send({ jsonrpc: "2.0", method: "plugin.event", params: { name, payload } });
    }
    function log10(message) {
      process.stderr.write("[plugin] " + message + "\n");
    }
    function handleRequest(id, method, params, handlers2) {
      if (!SUPPORTED_METHODS.has(method)) {
        send({ jsonrpc: "2.0", id, error: { code: "METHOD_UNKNOWN", message: method } });
        return;
      }
      const name = typeof params.handler === "string" ? params.handler : "";
      const handler = handlers2[name];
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
        error: { code: errorCode2(error), message: errorMessage2(error) }
      }));
    }
    function handleResponse(message) {
      const id = String(message.id);
      const waiter = pending.get(id);
      if (!waiter)
        return;
      pending.delete(id);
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
      const handlers2 = definition.handlers;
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
          handleRequest(message.id, message.method, (_a = message.params) !== null && _a !== void 0 ? _a : {}, handlers2);
        } else if (message.method) {
          return;
        } else if (message.id !== void 0) {
          handleResponse(message);
        }
      });
    }
  }
});

// src/catalog-data.ts
var CATALOG_JSON;
var init_catalog_data = __esm({
  "src/catalog-data.ts"() {
    "use strict";
    CATALOG_JSON = { "version": 1, "source": { "canvas": [640, 360], "credit": "PC2005-cloud/dsh-pet", "license": "MIT" }, "items": [{ "name": "\u70B9\u51FB\u56DE\u5E94-\u50B2\u5A07\u751F\u6C14", "file": "click/\u70B9\u51FB\u56DE\u5E94-\u50B2\u5A07\u751F\u6C14.webm", "cat": "click", "core": true, "noMirror": false, "box": [192, 52, 248, 288], "char": [304, 332, 268], "ms": 10042, "bytes": 392336, "asset": "click-001.webm" }, { "name": "\u70B9\u51FB\u56DE\u5E94-\u5143\u6C14\u6325\u624B", "file": "click/\u70B9\u51FB\u56DE\u5E94-\u5143\u6C14\u6325\u624B.webm", "cat": "click", "core": true, "noMirror": false, "box": [196, 28, 244, 312], "char": [326, 332, 272], "ms": 10042, "bytes": 421669, "asset": "click-002.webm" }, { "name": "\u70B9\u51FB\u56DE\u5E94-\u5BB3\u7F9E\u60CA\u8BB6", "file": "click/\u70B9\u51FB\u56DE\u5E94-\u5BB3\u7F9E\u60CA\u8BB6.webm", "cat": "click", "core": true, "noMirror": false, "box": [200, 52, 248, 288], "char": [324, 332, 260], "ms": 10042, "bytes": 538281, "asset": "click-003.webm" }, { "name": "\u70B9\u51FB\u56DE\u5E94-\u5F00\u5FC3\u8DC3\u52A8", "file": "click/\u70B9\u51FB\u56DE\u5E94-\u5F00\u5FC3\u8DC3\u52A8.webm", "cat": "click", "core": true, "noMirror": false, "box": [172, 8, 296, 332], "char": [326, 332, 268], "ms": 10042, "bytes": 538110, "asset": "click-004.webm" }, { "name": "\u70B9\u51FB\u56DE\u5E94-\u6320\u75D2\u54AF\u54AF\u7B11", "file": "click/\u70B9\u51FB\u56DE\u5E94-\u6320\u75D2\u54AF\u54AF\u7B11.webm", "cat": "click", "core": false, "noMirror": false, "box": [196, 48, 252, 292], "char": [306, 332, 272], "ms": 10042, "bytes": 425393, "asset": "click-005.webm" }, { "name": "\u88AB\u9F20\u6807\u62D6\u62FD\u60AC\u7A7A\u53CD\u9988", "file": "drag/\u88AB\u9F20\u6807\u62D6\u62FD\u60AC\u7A7A\u53CD\u9988.webm", "cat": "drag", "core": true, "noMirror": false, "box": [196, 16, 264, 324], "char": [326, 304, 272], "ms": 10042, "bytes": 464764, "asset": "drag-001.webm" }, { "name": "\u5F85\u673A\u547C\u5438\u4F11\u95F2", "file": "idle/\u5F85\u673A\u547C\u5438\u4F11\u95F2.webm", "cat": "idle", "core": true, "noMirror": false, "box": [184, 48, 264, 292], "char": [322, 332, 272], "ms": 10042, "bytes": 441437, "asset": "idle-001.webm" }, { "name": "\u539F\u5730\u5DE6\u8F6C\u5954\u8DD1", "file": "move/\u539F\u5730\u5DE6\u8F6C\u5954\u8DD1.webm", "cat": "move", "core": false, "noMirror": false, "box": [112, 48, 364, 296], "char": [334, 332, 268], "ms": 10042, "bytes": 614526, "asset": "move-001.webm" }, { "name": "\u539F\u5730\u6F02\u6D6E\u8E0F\u6B65", "file": "move/\u539F\u5730\u6F02\u6D6E\u8E0F\u6B65.webm", "cat": "move", "core": false, "noMirror": false, "box": [204, 48, 240, 296], "char": [328, 332, 272], "ms": 10042, "bytes": 591446, "asset": "move-002.webm" }, { "name": "\u8783\u87F9\u8D70\u8DEF", "file": "move/\u8783\u87F9\u8D70\u8DEF.webm", "cat": "move", "core": false, "noMirror": false, "box": [176, 52, 284, 292], "char": [320, 332, 252], "ms": 10042, "bytes": 596902, "asset": "move-003.webm" }, { "name": "\u4E09\u7403\u629B\u63A5", "file": "random/\u4E09\u7403\u629B\u63A5.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 28, 244, 312], "char": [332, 332, 272], "ms": 10042, "bytes": 549316, "asset": "random-001.webm" }, { "name": "\u4E0B\u4E94\u5B50\u68CB", "file": "random/\u4E0B\u4E94\u5B50\u68CB.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 40, 260, 316], "char": [328, 332, 268], "ms": 10042, "bytes": 514704, "asset": "random-002.webm" }, { "name": "\u4E2D\u79CB\u8D4F\u6708\u5403\u6708\u997C", "file": "random/\u4E2D\u79CB\u8D4F\u6708\u5403\u6708\u997C.webm", "cat": "random", "core": false, "noMirror": false, "box": [188, 40, 404, 300], "char": [316, 332, 268], "ms": 10042, "bytes": 512341, "asset": "random-003.webm" }, { "name": "\u4F18\u96C5\u5973\u4EC6\u821E", "file": "random/\u4F18\u96C5\u5973\u4EC6\u821E.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 44, 280, 300], "char": [320, 332, 268], "ms": 10042, "bytes": 578915, "asset": "random-004.webm" }, { "name": "\u4F59\u989D-\u5206\u6587\u4E0D\u5269", "file": "random/\u4F59\u989D-\u5206\u6587\u4E0D\u5269.webm", "cat": "random", "core": false, "noMirror": false, "box": [136, 44, 420, 308], "char": [324, 332, 268], "ms": 10042, "bytes": 490318, "asset": "random-005.webm" }, { "name": "\u4F59\u989D-\u6570\u91D1\u76B1\u7709", "file": "random/\u4F59\u989D-\u6570\u91D1\u76B1\u7709.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 244, 288], "char": [328, 332, 268], "ms": 10042, "bytes": 319065, "asset": "random-006.webm" }, { "name": "\u4F59\u989D-\u888B\u7A7A\u5982\u6D17", "file": "random/\u4F59\u989D-\u888B\u7A7A\u5982\u6D17.webm", "cat": "random", "core": false, "noMirror": false, "box": [64, 28, 492, 332], "char": [328, 332, 272], "ms": 10042, "bytes": 383104, "asset": "random-007.webm" }, { "name": "\u4F59\u989D-\u91D1\u888B\u53EE\u5F53", "file": "random/\u4F59\u989D-\u91D1\u888B\u53EE\u5F53.webm", "cat": "random", "core": false, "noMirror": false, "box": [104, 24, 488, 336], "char": [328, 328, 264], "ms": 10042, "bytes": 530955, "asset": "random-008.webm" }, { "name": "\u4F59\u989D-\u94B1\u888B\u5982\u5E38", "file": "random/\u4F59\u989D-\u94B1\u888B\u5982\u5E38.webm", "cat": "random", "core": false, "noMirror": false, "box": [64, 36, 484, 324], "char": [330, 332, 268], "ms": 10042, "bytes": 387407, "asset": "random-009.webm" }, { "name": "\u4F59\u989D-\u94B1\u888B\u6EE1\u6EA2", "file": "random/\u4F59\u989D-\u94B1\u888B\u6EE1\u6EA2.webm", "cat": "random", "core": false, "noMirror": false, "box": [72, 24, 512, 336], "char": [330, 320, 260], "ms": 10042, "bytes": 622258, "asset": "random-010.webm" }, { "name": "\u5077\u5403\u96F6\u98DF\u88AB\u6293\u4F4F", "file": "random/\u5077\u5403\u96F6\u98DF\u88AB\u6293\u4F4F.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 24, 248, 316], "char": [330, 332, 268], "ms": 10042, "bytes": 432201, "asset": "random-011.webm" }, { "name": "\u5199\u4EE3\u7801", "file": "random/\u5199\u4EE3\u7801.webm", "cat": "random", "core": false, "noMirror": true, "box": [200, 52, 240, 288], "char": [334, 332, 268], "ms": 10042, "bytes": 383960, "asset": "random-012.webm" }, { "name": "\u5199\u798F\u5B57", "file": "random/\u5199\u798F\u5B57.webm", "cat": "random", "core": false, "noMirror": true, "box": [160, 52, 284, 288], "char": [328, 332, 268], "ms": 10042, "bytes": 500314, "asset": "random-013.webm" }, { "name": "\u51ED\u7A7A\u751F\u82B1", "file": "random/\u51ED\u7A7A\u751F\u82B1.webm", "cat": "random", "core": false, "noMirror": false, "box": [112, 16, 444, 332], "char": [330, 324, 260], "ms": 10042, "bytes": 620252, "asset": "random-014.webm" }, { "name": "\u52A8\u7269\u73AF\u7ED5", "file": "random/\u52A8\u7269\u73AF\u7ED5.webm", "cat": "random", "core": false, "noMirror": false, "box": [68, 20, 488, 332], "char": [300, 332, 268], "ms": 10042, "bytes": 981435, "asset": "random-015.webm" }, { "name": "\u539F\u5730\u4E13\u5FC3\u73A9\u9B54\u65B9", "file": "random/\u539F\u5730\u4E13\u5FC3\u73A9\u9B54\u65B9.webm", "cat": "random", "core": false, "noMirror": false, "box": [168, 52, 280, 296], "char": [330, 332, 268], "ms": 10042, "bytes": 442948, "asset": "random-016.webm" }, { "name": "\u539F\u5730\u5C0F\u61A9\u6C89\u7720", "file": "random/\u539F\u5730\u5C0F\u61A9\u6C89\u7720.webm", "cat": "random", "core": true, "noMirror": false, "box": [196, 20, 244, 320], "char": [320, 328, 264], "ms": 10042, "bytes": 433769, "asset": "random-017.webm" }, { "name": "\u539F\u5730\u6572\u51FB\u684C\u9762\u4E92\u52A8", "file": "random/\u539F\u5730\u6572\u51FB\u684C\u9762\u4E92\u52A8.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 244, 288], "char": [306, 332, 248], "ms": 10042, "bytes": 403033, "asset": "random-018.webm" }, { "name": "\u539F\u5730\u8DF3\u8DC3\u6293\u788E\u5934\u9876\u7269\u54C1", "file": "random/\u539F\u5730\u8DF3\u8DC3\u6293\u788E\u5934\u9876\u7269\u54C1.webm", "cat": "random", "core": false, "noMirror": false, "box": [104, 0, 432, 344], "char": [324, 332, 256], "ms": 10042, "bytes": 619282, "asset": "random-019.webm" }, { "name": "\u539F\u5730\u8E72\u4E0B\u73A9\u73A9\u5177\u6C7D\u8F66", "file": "random/\u539F\u5730\u8E72\u4E0B\u73A9\u73A9\u5177\u6C7D\u8F66.webm", "cat": "random", "core": false, "noMirror": false, "box": [156, 52, 400, 304], "char": [322, 336, 228], "ms": 10042, "bytes": 505114, "asset": "random-020.webm" }, { "name": "\u539F\u5730\u91CD\u529B\u4E0B\u8E72\u538B\u7F29", "file": "random/\u539F\u5730\u91CD\u529B\u4E0B\u8E72\u538B\u7F29.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 36, 268, 312], "char": [328, 336, 184], "ms": 10042, "bytes": 215047, "asset": "random-021.webm" }, { "name": "\u53D8\u9E3D\u5B50", "file": "random/\u53D8\u9E3D\u5B50.webm", "cat": "random", "core": false, "noMirror": false, "box": [108, 12, 424, 328], "char": [320, 332, 268], "ms": 10042, "bytes": 509462, "asset": "random-022.webm" }, { "name": "\u53EF\u7231\u5B85\u821E", "file": "random/\u53EF\u7231\u5B85\u821E.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 48, 256, 292], "char": [328, 332, 268], "ms": 10042, "bytes": 576307, "asset": "random-023.webm" }, { "name": "\u5403Token", "file": "random/\u5403Token.webm", "cat": "random", "core": false, "noMirror": true, "box": [132, 48, 376, 296], "char": [322, 332, 268], "ms": 10042, "bytes": 574754, "asset": "random-024.webm" }, { "name": "\u5403\u51B0\u6DC7\u6DCB\u878D\u5316", "file": "random/\u5403\u51B0\u6DC7\u6DCB\u878D\u5316.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 240, 292], "char": [330, 332, 268], "ms": 10042, "bytes": 509816, "asset": "random-025.webm" }, { "name": "\u5403\u5348\u9910", "file": "random/\u5403\u5348\u9910.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 48, 244, 296], "char": [324, 328, 264], "ms": 10042, "bytes": 495122, "asset": "random-026.webm" }, { "name": "\u5403\u5927\u95F8\u87F9", "file": "random/\u5403\u5927\u95F8\u87F9.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 268, 300], "char": [318, 340, 276], "ms": 10042, "bytes": 545299, "asset": "random-027.webm" }, { "name": "\u5403\u5E74\u7CD5", "file": "random/\u5403\u5E74\u7CD5.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 252, 288], "char": [306, 332, 268], "ms": 10042, "bytes": 451257, "asset": "random-028.webm" }, { "name": "\u5403\u65E9\u9910", "file": "random/\u5403\u65E9\u9910.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 240, 288], "char": [330, 332, 268], "ms": 10042, "bytes": 441484, "asset": "random-029.webm" }, { "name": "\u5403\u665A\u9910", "file": "random/\u5403\u665A\u9910.webm", "cat": "random", "core": false, "noMirror": false, "box": [88, 52, 468, 296], "char": [314, 332, 268], "ms": 10042, "bytes": 741965, "asset": "random-030.webm" }, { "name": "\u5403\u6C64\u5706", "file": "random/\u5403\u6C64\u5706.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 244, 288], "char": [324, 332, 268], "ms": 10042, "bytes": 437152, "asset": "random-031.webm" }, { "name": "\u5403\u767D\u996D", "file": "random/\u5403\u767D\u996D.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 252, 296], "char": [326, 324, 260], "ms": 10042, "bytes": 459590, "asset": "random-032.webm" }, { "name": "\u5403\u7CBD\u5B50", "file": "random/\u5403\u7CBD\u5B50.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 248, 292], "char": [312, 332, 268], "ms": 10042, "bytes": 446268, "asset": "random-033.webm" }, { "name": "\u5403\u7CD6\u846B\u82A6", "file": "random/\u5403\u7CD6\u846B\u82A6.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 256, 288], "char": [334, 332, 268], "ms": 10042, "bytes": 469809, "asset": "random-034.webm" }, { "name": "\u5403\u814A\u516B\u7CA5", "file": "random/\u5403\u814A\u516B\u7CA5.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 248, 288], "char": [326, 332, 268], "ms": 10042, "bytes": 460665, "asset": "random-035.webm" }, { "name": "\u5403\u897F\u74DC", "file": "random/\u5403\u897F\u74DC.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 52, 252, 288], "char": [332, 332, 268], "ms": 10042, "bytes": 482918, "asset": "random-036.webm" }, { "name": "\u5403\u91CD\u9633\u7CD5", "file": "random/\u5403\u91CD\u9633\u7CD5.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 244, 288], "char": [328, 332, 268], "ms": 10042, "bytes": 468951, "asset": "random-037.webm" }, { "name": "\u5403\u957F\u5BFF\u9762", "file": "random/\u5403\u957F\u5BFF\u9762.webm", "cat": "random", "core": false, "noMirror": false, "box": [116, 52, 332, 288], "char": [330, 332, 268], "ms": 10042, "bytes": 489038, "asset": "random-038.webm" }, { "name": "\u5403\u9752\u56E2", "file": "random/\u5403\u9752\u56E2.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 52, 248, 288], "char": [332, 332, 268], "ms": 10042, "bytes": 377524, "asset": "random-039.webm" }, { "name": "\u5403\u997A\u5B50", "file": "random/\u5403\u997A\u5B50.webm", "cat": "random", "core": false, "noMirror": false, "box": [184, 24, 276, 328], "char": [300, 344, 280], "ms": 10042, "bytes": 554828, "asset": "random-040.webm" }, { "name": "\u5439\u6C14\u7403", "file": "random/\u5439\u6C14\u7403.webm", "cat": "random", "core": false, "noMirror": false, "box": [12, 24, 604, 336], "char": [332, 332, 260], "ms": 10042, "bytes": 751040, "asset": "random-041.webm" }, { "name": "\u5439\u7B1B\u5B50", "file": "random/\u5439\u7B1B\u5B50.webm", "cat": "random", "core": false, "noMirror": false, "box": [68, 16, 488, 328], "char": [318, 332, 268], "ms": 10042, "bytes": 768350, "asset": "random-042.webm" }, { "name": "\u54C8\u6B20\u8FDE\u5929", "file": "random/\u54C8\u6B20\u8FDE\u5929.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 48, 248, 292], "char": [324, 332, 268], "ms": 10042, "bytes": 424352, "asset": "random-043.webm" }, { "name": "\u5806\u96EA\u4EBA", "file": "random/\u5806\u96EA\u4EBA.webm", "cat": "random", "core": false, "noMirror": false, "box": [188, 52, 308, 300], "char": [336, 344, 268], "ms": 10042, "bytes": 519196, "asset": "random-044.webm" }, { "name": "\u5927\u53E3\u5403\u96F6\u98DF", "file": "random/\u5927\u53E3\u5403\u96F6\u98DF.webm", "cat": "random", "core": false, "noMirror": false, "box": [24, 32, 576, 328], "char": [326, 324, 260], "ms": 10042, "bytes": 806998, "asset": "random-045.webm" }, { "name": "\u5973\u4EC6\u5C48\u819D\u793C\u4EEA", "file": "random/\u5973\u4EC6\u5C48\u819D\u793C\u4EEA.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 240, 292], "char": [326, 332, 264], "ms": 10042, "bytes": 365712, "asset": "random-046.webm" }, { "name": "\u5C0F\u5E45\u5EA6\u539F\u5730360\u5EA6\u65CB\u8F6C\u5C55\u793A", "file": "random/\u5C0F\u5E45\u5EA6\u539F\u5730360\u5EA6\u65CB\u8F6C\u5C55\u793A.webm", "cat": "random", "core": false, "noMirror": false, "box": [180, 36, 296, 304], "char": [324, 332, 268], "ms": 10042, "bytes": 585715, "asset": "random-047.webm" }, { "name": "\u5C0F\u63D0\u7434\u6F14\u594F", "file": "random/\u5C0F\u63D0\u7434\u6F14\u594F.webm", "cat": "random", "core": false, "noMirror": false, "box": [128, 52, 352, 296], "char": [302, 332, 268], "ms": 10042, "bytes": 605350, "asset": "random-048.webm" }, { "name": "\u5DE5\u4F5C\u72B6\u6001-\u539F\u5730\u8E31\u6B65\u5F20\u671B", "file": "random/\u5DE5\u4F5C\u72B6\u6001-\u539F\u5730\u8E31\u6B65\u5F20\u671B.webm", "cat": "random", "core": true, "noMirror": false, "box": [176, 32, 272, 308], "char": [326, 332, 268], "ms": 10042, "bytes": 471725, "asset": "random-049.webm" }, { "name": "\u5DE5\u4F5C\u72B6\u6001-\u5782\u5934\u53F9\u6C14\u5192\u6C57", "file": "random/\u5DE5\u4F5C\u72B6\u6001-\u5782\u5934\u53F9\u6C14\u5192\u6C57.webm", "cat": "random", "core": true, "noMirror": false, "box": [148, 40, 288, 300], "char": [326, 332, 260], "ms": 10042, "bytes": 198937, "asset": "random-050.webm" }, { "name": "\u5DE5\u4F5C\u72B6\u6001-\u5FD9\u788C\u70B9\u6309", "file": "random/\u5DE5\u4F5C\u72B6\u6001-\u5FD9\u788C\u70B9\u6309.webm", "cat": "random", "core": true, "noMirror": false, "box": [168, 0, 288, 340], "char": [316, 332, 260], "ms": 10042, "bytes": 475613, "asset": "random-051.webm" }, { "name": "\u5DE5\u4F5C\u72B6\u6001-\u601D\u8003\u5192\u6CE1", "file": "random/\u5DE5\u4F5C\u72B6\u6001-\u601D\u8003\u5192\u6CE1.webm", "cat": "random", "core": true, "noMirror": false, "box": [176, 44, 268, 296], "char": [314, 332, 260], "ms": 10042, "bytes": 408849, "asset": "random-052.webm" }, { "name": "\u5DE5\u4F5C\u72B6\u6001-\u6E05\u70B9\u5F52\u6863", "file": "random/\u5DE5\u4F5C\u72B6\u6001-\u6E05\u70B9\u5F52\u6863.webm", "cat": "random", "core": true, "noMirror": false, "box": [204, 52, 236, 288], "char": [326, 332, 268], "ms": 10042, "bytes": 362510, "asset": "random-053.webm" }, { "name": "\u5DE5\u4F5C\u72B6\u6001-\u96C0\u8DC3\u5E86\u795D", "file": "random/\u5DE5\u4F5C\u72B6\u6001-\u96C0\u8DC3\u5E86\u795D.webm", "cat": "random", "core": true, "noMirror": false, "box": [164, 8, 316, 332], "char": [328, 332, 272], "ms": 10042, "bytes": 488024, "asset": "random-054.webm" }, { "name": "\u60A0\u95F2\u54FC\u6B4C", "file": "random/\u60A0\u95F2\u54FC\u6B4C.webm", "cat": "random", "core": false, "noMirror": false, "box": [132, 0, 368, 340], "char": [324, 332, 268], "ms": 10042, "bytes": 584008, "asset": "random-055.webm" }, { "name": "\u6251\u514B\u9B54\u672F", "file": "random/\u6251\u514B\u9B54\u672F.webm", "cat": "random", "core": false, "noMirror": false, "box": [172, 52, 272, 288], "char": [320, 332, 268], "ms": 10042, "bytes": 461997, "asset": "random-056.webm" }, { "name": "\u6253\u778C\u7761\u88AB\u60CA\u9192", "file": "random/\u6253\u778C\u7761\u88AB\u60CA\u9192.webm", "cat": "random", "core": true, "noMirror": false, "box": [188, 12, 268, 328], "char": [326, 332, 268], "ms": 10042, "bytes": 454028, "asset": "random-057.webm" }, { "name": "\u62BD\u9640\u87BA", "file": "random/\u62BD\u9640\u87BA.webm", "cat": "random", "core": false, "noMirror": false, "box": [156, 52, 292, 300], "char": [320, 344, 264], "ms": 10042, "bytes": 521068, "asset": "random-058.webm" }, { "name": "\u62C6\u793C\u7269", "file": "random/\u62C6\u793C\u7269.webm", "cat": "random", "core": false, "noMirror": false, "box": [148, 36, 332, 312], "char": [330, 332, 268], "ms": 10042, "bytes": 517803, "asset": "random-059.webm" }, { "name": "\u63D2\u8331\u8438\u8D4F\u83CA", "file": "random/\u63D2\u8331\u8438\u8D4F\u83CA.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 52, 252, 288], "char": [322, 332, 268], "ms": 10042, "bytes": 486358, "asset": "random-060.webm" }, { "name": "\u6447\u6247\u7EB3\u51C9", "file": "random/\u6447\u6247\u7EB3\u51C9.webm", "cat": "random", "core": false, "noMirror": false, "box": [148, 44, 332, 300], "char": [330, 332, 268], "ms": 10042, "bytes": 510022, "asset": "random-061.webm" }, { "name": "\u64B8\u732B", "file": "random/\u64B8\u732B.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 244, 288], "char": [328, 332, 268], "ms": 10042, "bytes": 348432, "asset": "random-062.webm" }, { "name": "\u6536\u7EA2\u5305", "file": "random/\u6536\u7EA2\u5305.webm", "cat": "random", "core": false, "noMirror": true, "box": [196, 52, 252, 288], "char": [320, 332, 268], "ms": 10042, "bytes": 472277, "asset": "random-063.webm" }, { "name": "\u653E\u5B54\u660E\u706F", "file": "random/\u653E\u5B54\u660E\u706F.webm", "cat": "random", "core": false, "noMirror": false, "box": [152, 0, 292, 360], "char": [330, 336, 276], "ms": 10042, "bytes": 594144, "asset": "random-064.webm" }, { "name": "\u653E\u6CB3\u706F", "file": "random/\u653E\u6CB3\u706F.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 244, 288], "char": [310, 332, 264], "ms": 10042, "bytes": 379124, "asset": "random-065.webm" }, { "name": "\u653E\u70DF\u82B1", "file": "random/\u653E\u70DF\u82B1.webm", "cat": "random", "core": false, "noMirror": false, "box": [12, 0, 616, 360], "char": [336, 332, 300], "ms": 10042, "bytes": 1330462, "asset": "random-066.webm" }, { "name": "\u653E\u98CE\u7B5D", "file": "random/\u653E\u98CE\u7B5D.webm", "cat": "random", "core": false, "noMirror": false, "box": [96, 0, 424, 344], "char": [332, 332, 268], "ms": 10042, "bytes": 770134, "asset": "random-067.webm" }, { "name": "\u6574\u4F53\u6362\u88C5\u8BD5\u8272", "file": "random/\u6574\u4F53\u6362\u88C5\u8BD5\u8272.webm", "cat": "random", "core": false, "noMirror": false, "box": [180, 44, 304, 296], "char": [328, 332, 268], "ms": 10042, "bytes": 524724, "asset": "random-068.webm" }, { "name": "\u662F\u554A\uFF0C\u5403\u4EC0\u4E48", "file": "random/\u662F\u554A\uFF0C\u5403\u4EC0\u4E48.webm", "cat": "random", "core": false, "noMirror": true, "box": [44, 36, 572, 304], "char": [338, 332, 272], "ms": 10042, "bytes": 588163, "asset": "random-069.webm" }, { "name": "\u6668\u95F4\u5237\u7259", "file": "random/\u6668\u95F4\u5237\u7259.webm", "cat": "random", "core": false, "noMirror": false, "box": [188, 52, 260, 304], "char": [322, 332, 268], "ms": 10042, "bytes": 425460, "asset": "random-070.webm" }, { "name": "\u6DAE\u706B\u9505", "file": "random/\u6DAE\u706B\u9505.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 256, 304], "char": [302, 348, 280], "ms": 10042, "bytes": 466547, "asset": "random-071.webm" }, { "name": "\u6DF1\u5EA6\u601D\u8003\u788E\u788E\u5FF5", "file": "random/\u6DF1\u5EA6\u601D\u8003\u788E\u788E\u5FF5.webm", "cat": "random", "core": false, "noMirror": true, "box": [84, 44, 476, 300], "char": [320, 332, 264], "ms": 10042, "bytes": 458027, "asset": "random-072.webm" }, { "name": "\u7167\u955C\u5B50", "file": "random/\u7167\u955C\u5B50.webm", "cat": "random", "core": false, "noMirror": false, "box": [188, 44, 280, 296], "char": [332, 332, 268], "ms": 10042, "bytes": 504127, "asset": "random-073.webm" }, { "name": "\u73A9\u6C34\u67AA", "file": "random/\u73A9\u6C34\u67AA.webm", "cat": "random", "core": false, "noMirror": false, "box": [24, 52, 580, 308], "char": [328, 332, 268], "ms": 10042, "bytes": 523346, "asset": "random-074.webm" }, { "name": "\u73A9\u6E38\u620F\u6C14\u6025\u8D25\u574F", "file": "random/\u73A9\u6E38\u620F\u6C14\u6025\u8D25\u574F.webm", "cat": "random", "core": false, "noMirror": false, "box": [156, 48, 304, 304], "char": [334, 332, 268], "ms": 10042, "bytes": 525022, "asset": "random-075.webm" }, { "name": "\u7528\u9CB8\u9C7C\u5C3E\u5DF4\u62CD\u6253\u5730\u9762", "file": "random/\u7528\u9CB8\u9C7C\u5C3E\u5DF4\u62CD\u6253\u5730\u9762.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 52, 280, 288], "char": [338, 332, 268], "ms": 10042, "bytes": 352213, "asset": "random-076.webm" }, { "name": "\u788E\u788E\u5FF5-\u53D1\u5446\u788E\u788E\u5FF5", "file": "random/\u788E\u788E\u5FF5-\u53D1\u5446\u788E\u788E\u5FF5.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 40, 244, 300], "char": [326, 332, 256], "ms": 10042, "bytes": 326752, "asset": "random-077.webm" }, { "name": "\u788E\u788E\u5FF5-\u5BF9\u5C4F\u788E\u788E\u5FF5", "file": "random/\u788E\u788E\u5FF5-\u5BF9\u5C4F\u788E\u788E\u5FF5.webm", "cat": "random", "core": false, "noMirror": false, "box": [204, 52, 232, 288], "char": [328, 332, 268], "ms": 10042, "bytes": 364946, "asset": "random-078.webm" }, { "name": "\u788E\u788E\u5FF5-\u64E6\u684C\u788E\u788E\u5FF5", "file": "random/\u788E\u788E\u5FF5-\u64E6\u684C\u788E\u788E\u5FF5.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 252, 288], "char": [312, 332, 264], "ms": 10042, "bytes": 350436, "asset": "random-079.webm" }, { "name": "\u7A7F\u9488\u4E5E\u5DE7", "file": "random/\u7A7F\u9488\u4E5E\u5DE7.webm", "cat": "random", "core": false, "noMirror": false, "box": [172, 36, 372, 304], "char": [298, 332, 268], "ms": 10042, "bytes": 480887, "asset": "random-080.webm" }, { "name": "\u821E\u72EE\u5934", "file": "random/\u821E\u72EE\u5934.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 24, 260, 316], "char": [322, 332, 268], "ms": 10042, "bytes": 632110, "asset": "random-081.webm" }, { "name": "\u8361\u79CB\u5343", "file": "random/\u8361\u79CB\u5343.webm", "cat": "random", "core": false, "noMirror": false, "box": [180, 8, 308, 332], "char": [330, 332, 304], "ms": 10042, "bytes": 644126, "asset": "random-082.webm" }, { "name": "\u840C\u5316\u5C0F\u5E7D\u7075", "file": "random/\u840C\u5316\u5C0F\u5E7D\u7075.webm", "cat": "random", "core": false, "noMirror": false, "box": [152, 40, 348, 308], "char": [318, 332, 268], "ms": 10042, "bytes": 421990, "asset": "random-083.webm" }, { "name": "\u84DD\u9CB8\u73B0\u4E16", "file": "random/\u84DD\u9CB8\u73B0\u4E16.webm", "cat": "random", "core": false, "noMirror": false, "box": [120, 28, 372, 312], "char": [332, 332, 268], "ms": 10042, "bytes": 482896, "asset": "random-084.webm" }, { "name": "\u8774\u8776\u871C\u8702\u73AF\u7ED5\u5934\u9876\u5F00\u82B1", "file": "random/\u8774\u8776\u871C\u8702\u73AF\u7ED5\u5934\u9876\u5F00\u82B1.webm", "cat": "random", "core": false, "noMirror": false, "box": [0, 0, 640, 348], "char": [318, 332, 296], "ms": 10042, "bytes": 852828, "asset": "random-085.webm" }, { "name": "\u88AB\u5413\u4E00\u8DF3", "file": "random/\u88AB\u5413\u4E00\u8DF3.webm", "cat": "random", "core": false, "noMirror": false, "box": [196, 20, 248, 320], "char": [328, 332, 268], "ms": 10042, "bytes": 282771, "asset": "random-086.webm" }, { "name": "\u88AB\u843D\u53F6\u6DF9\u6CA1", "file": "random/\u88AB\u843D\u53F6\u6DF9\u6CA1.webm", "cat": "random", "core": false, "noMirror": false, "box": [24, 24, 596, 336], "char": [328, 328, 240], "ms": 10042, "bytes": 766832, "asset": "random-087.webm" }, { "name": "\u88C5\u70B9\u5723\u8BDE\u6811", "file": "random/\u88C5\u70B9\u5723\u8BDE\u6811.webm", "cat": "random", "core": false, "noMirror": false, "box": [72, 32, 484, 328], "char": [290, 336, 276], "ms": 10042, "bytes": 818456, "asset": "random-088.webm" }, { "name": "\u8BA8\u7CD6\u5357\u74DC\u706F", "file": "random/\u8BA8\u7CD6\u5357\u74DC\u706F.webm", "cat": "random", "core": false, "noMirror": false, "box": [192, 52, 264, 292], "char": [320, 332, 268], "ms": 10042, "bytes": 483293, "asset": "random-089.webm" }, { "name": "\u8D85\u5927\u4F38\u61D2\u8170", "file": "random/\u8D85\u5927\u4F38\u61D2\u8170.webm", "cat": "random", "core": false, "noMirror": false, "box": [200, 48, 240, 292], "char": [330, 332, 272], "ms": 10042, "bytes": 396987, "asset": "random-090.webm" }, { "name": "\u8E22\u6BFD\u5B50", "file": "random/\u8E22\u6BFD\u5B50.webm", "cat": "random", "core": false, "noMirror": false, "box": [184, 20, 276, 324], "char": [332, 332, 268], "ms": 10042, "bytes": 531015, "asset": "random-091.webm" }, { "name": "\u8F7B\u5FEB\u6447\u6446\u821E", "file": "random/\u8F7B\u5FEB\u6447\u6446\u821E.webm", "cat": "random", "core": false, "noMirror": false, "box": [184, 48, 300, 292], "char": [332, 332, 268], "ms": 10042, "bytes": 542928, "asset": "random-092.webm" }, { "name": "\u8F7B\u5FEB\u8BB0\u5F55", "file": "random/\u8F7B\u5FEB\u8BB0\u5F55.webm", "cat": "random", "core": false, "noMirror": false, "box": [184, 48, 260, 292], "char": [330, 332, 268], "ms": 10042, "bytes": 447726, "asset": "random-093.webm" }, { "name": "\u9A91\u6728\u9A6C", "file": "random/\u9A91\u6728\u9A6C.webm", "cat": "random", "core": false, "noMirror": false, "box": [144, 4, 360, 356], "char": [316, 360, 320], "ms": 10042, "bytes": 697580, "asset": "random-094.webm" }, { "name": "\u9CB8\u9C7C\u5410\u6CE1\u6CE1\u7279\u6548", "file": "random/\u9CB8\u9C7C\u5410\u6CE1\u6CE1\u7279\u6548.webm", "cat": "random", "core": false, "noMirror": false, "box": [104, 24, 336, 316], "char": [330, 332, 268], "ms": 10042, "bytes": 452096, "asset": "random-095.webm" }, { "name": "\u4E1C\u5F20\u897F\u671B", "file": "turn/\u4E1C\u5F20\u897F\u671B.webm", "cat": "turn", "core": true, "noMirror": false, "box": [200, 52, 252, 288], "char": [332, 332, 268], "ms": 10042, "bytes": 427005, "asset": "turn-001.webm" }] };
  }
});

// src/core/catalog.ts
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function readRect(value, fallback) {
  if (!Array.isArray(value) || value.length !== 4 || !value.every(isFiniteNumber)) return fallback;
  return [value[0], value[1], value[2], value[3]];
}
function readTriple(value, fallback) {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(isFiniteNumber)) return fallback;
  return [value[0], value[1], value[2]];
}
function normalizeCatalog(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  const list = Array.isArray(input.items) ? input.items : [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const value of list) {
    if (!value || typeof value !== "object") continue;
    const item = value;
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const file = typeof item.file === "string" ? item.file.trim() : "";
    if (!name || !file || seen.has(name)) continue;
    if (file.includes("..") || file.startsWith("/")) continue;
    seen.add(name);
    const cat = CATEGORIES.includes(item.cat) ? item.cat : "random";
    const asset = typeof item.asset === "string" && /^[a-z]+-\d{3}\.webm$/.test(item.asset) ? item.asset : name + ".webm";
    out.push({
      name,
      file,
      asset,
      cat,
      core: item.core === true,
      noMirror: item.noMirror === true,
      box: readRect(item.box, [0, 0, 640, 360]),
      char: readTriple(item.char, [320, 340, 284]),
      ms: isFiniteNumber(item.ms) && item.ms > 0 ? item.ms : 1e4,
      bytes: isFiniteNumber(item.bytes) ? item.bytes : 0
    });
  }
  return out;
}
function findEntry(items, name) {
  return items.find((item) => item.name === name);
}
var BODY_RATIO, BOTTOM_GAP_DP, CATEGORIES;
var init_catalog = __esm({
  "src/core/catalog.ts"() {
    "use strict";
    BODY_RATIO = 0.92;
    BOTTOM_GAP_DP = 32;
    CATEGORIES = ["idle", "turn", "drag", "click", "move", "random"];
  }
});

// src/core/geometry.ts
function clamp(value, lo, hi) {
  return Math.min(hi, Math.max(lo, value));
}
function computeGeometry(options) {
  const size = clamp(Math.round(options.size), 32, 720);
  const bodyHeight = Math.round(size * BODY_RATIO);
  const scale = bodyHeight / 272;
  const widest = 340;
  const tallest = 348;
  const stageWidth = Math.max(40, Math.round(widest * scale));
  const stageHeight = Math.max(40, Math.round(tallest * scale));
  const width = clamp(stageWidth + 6, 48, 720);
  const height = clamp(stageHeight + 8, 48, 1200);
  return {
    width,
    height,
    stageWidth,
    stageHeight,
    // 角色本体的目标高度（dp）：绘制时按它反推缩放，保证与设置一致。
    bodyHeight,
    scale: bodyHeight / 272
  };
}
function maxActionSize(items, options) {
  const size = Math.max(32, Math.round(options.size));
  const pct = Math.max(0, Math.min(100, options.areaPercent));
  const ratio = pct / 100;
  const inset = options.areaInset;
  let maxW = 0;
  let maxH = 0;
  let baseW = 0;
  let baseH = 0;
  for (const entry of items) {
    const charH = entry.char[2] > 8 ? entry.char[2] : 272;
    const sc = size / charH;
    const box = entry.box;
    const bodyW = charH * sc * 0.62;
    baseW = Math.max(baseW, bodyW);
    baseH = Math.max(baseH, size);
    const dw = box[2] * sc;
    const shift = (box[0] + box[2] / 2 - entry.char[0]) * sc;
    maxW = Math.max(maxW, dw + Math.abs(shift) * 2);
    const footOffset = (entry.char[1] - box[1]) * sc;
    const dh = box[3] * sc;
    maxH = Math.max(maxH, Math.max(footOffset + BOTTOM_GAP_DP, dh + BOTTOM_GAP_DP));
  }
  if (maxW === 0) {
    const fallback = computeGeometry({ size });
    maxW = fallback.width;
    maxH = fallback.height;
  }
  baseW = Math.max(baseW, 40) + 4;
  baseH = Math.max(baseH, 40) + 4;
  let w;
  let h;
  if (options.areaFineTune) {
    const bodyW = Math.max(32, size * 0.62);
    const insetL = Math.max(0, inset.left);
    const insetR = Math.max(0, inset.right);
    const insetT = Math.max(0, inset.top);
    const insetB = Math.max(0, inset.bottom);
    w = Math.round(bodyW * 1.4 + insetL + insetR);
    h = Math.round(size + insetT + insetB);
  } else {
    w = Math.round(baseW + (Math.ceil(maxW) + 16 - baseW) * ratio);
    h = Math.round(baseH + (Math.ceil(maxH) + 16 - baseH) * ratio);
  }
  return { width: Math.max(48, w), height: Math.max(48, h) };
}
var init_geometry = __esm({
  "src/core/geometry.ts"() {
    "use strict";
    init_catalog();
  }
});

// src/core/physics.ts
var init_physics = __esm({
  "src/core/physics.ts"() {
    "use strict";
  }
});

// src/core/settings.ts
function readInset(raw) {
  const d = DEFAULT_SETTINGS.pet.areaInset;
  if (!raw || typeof raw !== "object") return { ...d };
  const o = raw;
  const pick = (k) => clamp2(Math.round(readNumber(o[k], d[k])), INSET_MIN, INSET_MAX);
  return { top: pick("top"), bottom: pick("bottom"), left: pick("left"), right: pick("right") };
}
function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function readNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function readBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}
function readText(value, fallback) {
  return typeof value === "string" && value.trim() ? value : fallback;
}
function clamp2(value, lo, hi) {
  return Math.min(hi, Math.max(lo, value));
}
function readTtsProvider(value, fallback) {
  return value === "openai" || value === "gemini" || value === "none" ? value : fallback;
}
function normalizeTts(raw) {
  const input = isRecord(raw) ? raw : {};
  return {
    provider: readTtsProvider(input.provider, DEFAULT_SETTINGS.voice.tts.provider),
    providerId: typeof input.providerId === "string" ? input.providerId : "",
    baseUrl: typeof input.baseUrl === "string" ? input.baseUrl.trim() : "",
    model: typeof input.model === "string" ? input.model.trim() : "",
    voice: typeof input.voice === "string" ? input.voice.trim() : "",
    hasKey: readBoolean(input.hasKey, false),
    speed: clamp2(readNumber(input.speed, 1), 0.5, 2)
  };
}
function migrateSize(rawSize, alreadyNewFormat) {
  const value = readNumber(rawSize, DEFAULT_SETTINGS.pet.size);
  const mapped = alreadyNewFormat ? value : value * 0.78;
  return Math.round(clamp2(mapped, SIZE_MIN, SIZE_MAX));
}
function readStringArray(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const item of value) {
    if (typeof item === "string" && item.trim() && !out.includes(item.trim())) out.push(item.trim());
  }
  return out.slice(0, 400);
}
function normalizeSettings(raw) {
  const input = isRecord(raw) ? raw : {};
  const petRaw = isRecord(input.pet) ? input.pet : {};
  const voiceRaw = isRecord(input.voice) ? input.voice : {};
  const behaviorRaw = isRecord(input.behavior) ? input.behavior : {};
  const assetRaw = isRecord(input.assetSource) ? input.assetSource : {};
  const legacyWhisper = readBoolean(input.idleWhisper, DEFAULT_SETTINGS.behavior.idleWhisper);
  const legacyWhisperMinutes = readNumber(
    input.whisperIntervalMinutes,
    DEFAULT_SETTINGS.behavior.whisperIntervalMinutes
  );
  const idleMin = clamp2(
    readNumber(behaviorRaw.idleMinMs, DEFAULT_SETTINGS.behavior.idleMinMs),
    2e3,
    6e5
  );
  const idleMax = clamp2(
    readNumber(behaviorRaw.idleMaxMs, DEFAULT_SETTINGS.behavior.idleMaxMs),
    idleMin,
    9e5
  );
  return {
    pet: {
      enabled: readBoolean(petRaw.enabled, DEFAULT_SETTINGS.pet.enabled),
      autoStart: readBoolean(petRaw.autoStart, DEFAULT_SETTINGS.pet.autoStart),
      size: migrateSize(petRaw.size, Object.prototype.hasOwnProperty.call(petRaw, "snap")),
      areaPercent: clamp2(Math.round(readNumber(petRaw.areaPercent, DEFAULT_SETTINGS.pet.areaPercent)), AREA_MIN, 100),
      areaFineTune: readBoolean(petRaw.areaFineTune, DEFAULT_SETTINGS.pet.areaFineTune),
      areaInset: readInset(petRaw.areaInset),
      showAreaOutline: readBoolean(petRaw.showAreaOutline, DEFAULT_SETTINGS.pet.showAreaOutline),
      alwaysOnTop: readBoolean(petRaw.alwaysOnTop, DEFAULT_SETTINGS.pet.alwaysOnTop),
      clickSound: readBoolean(petRaw.clickSound, DEFAULT_SETTINGS.pet.clickSound),
      snap: readBoolean(petRaw.snap, DEFAULT_SETTINGS.pet.snap)
    },
    petName: readText(input.petName, DEFAULT_SETTINGS.petName),
    persona: readText(input.persona, DEFAULT_SETTINGS.persona),
    voice: {
      mode: voiceRaw.mode === "canned" ? "canned" : "auto",
      providerId: typeof voiceRaw.providerId === "string" ? voiceRaw.providerId : "",
      model: typeof voiceRaw.model === "string" ? voiceRaw.model : "",
      speakAloud: readBoolean(voiceRaw.speakAloud, DEFAULT_SETTINGS.voice.speakAloud),
      tts: normalizeTts(voiceRaw.tts)
    },
    behavior: {
      idleMinMs: idleMin,
      idleMaxMs: idleMax,
      randomActions: readBoolean(behaviorRaw.randomActions, DEFAULT_SETTINGS.behavior.randomActions),
      disabledAnimations: readStringArray(behaviorRaw.disabledAnimations),
      idleWhisper: readBoolean(behaviorRaw.idleWhisper, legacyWhisper),
      whisperIntervalMinutes: clamp2(
        readNumber(behaviorRaw.whisperIntervalMinutes, legacyWhisperMinutes),
        1,
        720
      ),
      autoSleepMinutes: clamp2(
        readNumber(behaviorRaw.autoSleepMinutes, DEFAULT_SETTINGS.behavior.autoSleepMinutes),
        0,
        600
      ),
      tapQuietMs: clamp2(
        readNumber(behaviorRaw.tapQuietMs, DEFAULT_SETTINGS.behavior.tapQuietMs),
        0,
        6e4
      )
    },
    workStatusEnabled: readBoolean(input.workStatusEnabled, DEFAULT_SETTINGS.workStatusEnabled),
    notifyOnRunFinished: readBoolean(input.notifyOnRunFinished, DEFAULT_SETTINGS.notifyOnRunFinished),
    notifyOnToolError: readBoolean(input.notifyOnToolError, DEFAULT_SETTINGS.notifyOnToolError),
    assetSource: {
      provider: assetRaw.provider === "custom" ? "custom" : "auto",
      baseUrl: typeof assetRaw.baseUrl === "string" ? assetRaw.baseUrl.trim() : "",
      // 缺省开启：这是体感差异最大的一项，用户可手动关掉。
      mirror: readBoolean(assetRaw.mirror, true)
    }
  };
}
function clampMood(value) {
  return Math.min(MOOD_MAX, Math.max(MOOD_MIN, Math.round(value)));
}
var MOOD_MIN, MOOD_MAX, MOOD_DEFAULT, INSET_MIN, INSET_MAX, SIZE_MIN, SIZE_MAX, AREA_MIN, DEFAULT_SETTINGS;
var init_settings = __esm({
  "src/core/settings.ts"() {
    "use strict";
    MOOD_MIN = 0;
    MOOD_MAX = 100;
    MOOD_DEFAULT = 70;
    INSET_MIN = -16;
    INSET_MAX = 48;
    SIZE_MIN = 20;
    SIZE_MAX = 100;
    AREA_MIN = 0;
    DEFAULT_SETTINGS = {
      pet: {
        enabled: true,
        autoStart: true,
        size: 200,
        areaPercent: 100,
        areaFineTune: false,
        areaInset: { top: 8, bottom: 8, left: 8, right: 8 },
        showAreaOutline: false,
        alwaysOnTop: true,
        clickSound: false,
        snap: true
      },
      petName: "\u84DD\u6BDB\u5C0F\u5973\u4EC6",
      persona: "\u4F60\u662F\u4E3B\u4EBA\u624B\u673A\u4E0A\u7684 Q \u7248\u84DD\u53D1\u5C0F\u5973\u4EC6\u684C\u5BA0\u3002\u8BF4\u8BDD\u6E29\u67D4\u3001\u4FCF\u76AE\u3001\u7B80\u77ED\uFF0C\u4E0D\u63D0\u81EA\u5DF1\u662F AI\u3002",
      voice: {
        mode: "auto",
        providerId: "",
        model: "",
        speakAloud: false,
        tts: {
          provider: "none",
          providerId: "",
          baseUrl: "",
          model: "",
          voice: "",
          hasKey: false,
          speed: 1
        }
      },
      behavior: {
        idleMinMs: 18e3,
        idleMaxMs: 45e3,
        randomActions: true,
        disabledAnimations: [],
        idleWhisper: false,
        whisperIntervalMinutes: 30,
        autoSleepMinutes: 0,
        tapQuietMs: 8e3
      },
      workStatusEnabled: true,
      notifyOnRunFinished: true,
      notifyOnToolError: true,
      assetSource: {
        provider: "auto",
        baseUrl: "",
        mirror: true
      }
    };
  }
});

// src/core/state-machine.ts
var init_state_machine = __esm({
  "src/core/state-machine.ts"() {
    "use strict";
  }
});

// src/core/index.ts
var init_core = __esm({
  "src/core/index.ts"() {
    "use strict";
    init_catalog();
    init_geometry();
    init_physics();
    init_settings();
    init_state_machine();
  }
});

// src/host/store.ts
function getSettings() {
  return settings;
}
async function updateSettings(next) {
  settings = normalizeSettings(next);
  await (0, import_plugin_sdk.hostCall)("host.fs.write", {
    path: CONFIG_PATH,
    content: JSON.stringify(settings, null, 2)
  });
  return settings;
}
function errorCode(error) {
  if (typeof error !== "object" || error === null) return void 0;
  const code = error.code;
  return typeof code === "string" && code ? code : void 0;
}
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function readString(args, key, fallback = "") {
  const value = args[key];
  if (value === void 0 || value === null) return fallback;
  const text = String(value).trim();
  return text || fallback;
}
function readNumber2(args, key, fallback) {
  const value = Number(args[key]);
  return Number.isFinite(value) ? value : fallback;
}
async function loadSettings() {
  try {
    const file = await (0, import_plugin_sdk.hostCall)("host.fs.read", { path: CONFIG_PATH });
    const content = typeof (file == null ? void 0 : file.content) === "string" ? file.content : "";
    if (!content.trim()) {
      settings = normalizeSettings(null);
      return { settings, ok: true };
    }
    settings = normalizeSettings(JSON.parse(content));
    (0, import_plugin_sdk.log)(`[config] \u8BFB\u53D6\u6210\u529F size=${settings.pet.size} area=${settings.pet.areaPercent}`);
    return { settings, ok: true };
  } catch (error) {
    const code = errorCode(error);
    if (code === "FILE_NOT_FOUND" || code === "NOT_FOUND") {
      settings = normalizeSettings(null);
      (0, import_plugin_sdk.log)(`[config] \u65E0\u914D\u7F6E\u6587\u4EF6\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u503C size=${settings.pet.size}`);
      return { settings, ok: true };
    }
    (0, import_plugin_sdk.log)(`[config] \u8BFB\u53D6\u5931\u8D25\uFF08code=${code != null ? code : "\u65E0"}\uFF09\uFF0C\u5F53\u524D\u4ECD\u4E3A\u9ED8\u8BA4 size=${settings.pet.size}\uFF1A` + errorMessage(error));
    return { settings, ok: false };
  }
}
async function loadState() {
  try {
    const file = await (0, import_plugin_sdk.hostCall)("host.fs.read", { path: STATE_PATH });
    const raw = typeof (file == null ? void 0 : file.content) === "string" ? JSON.parse(file.content) : null;
    if (!raw || typeof raw !== "object") return;
    const saved = raw;
    state.sleeping = saved.sleeping === true;
    state.runActive = false;
    state.toolsActive = 0;
    state.mood = typeof saved.mood === "number" ? clampMood(saved.mood) : MOOD_DEFAULT;
    state.lastAnimation = typeof saved.lastAnimation === "string" ? saved.lastAnimation : null;
    state.updatedAt = typeof saved.updatedAt === "number" ? saved.updatedAt : Date.now();
  } catch {
  }
}
function persistState() {
  state.updatedAt = Date.now();
  void (0, import_plugin_sdk.hostCall)("host.fs.write", { path: STATE_PATH, content: JSON.stringify(state) }).catch(() => {
  });
}
function statePayload() {
  return {
    sleeping: state.sleeping,
    runActive: state.runActive,
    toolsActive: state.toolsActive,
    mood: state.mood,
    lastAnimation: state.lastAnimation,
    updatedAt: state.updatedAt
  };
}
function registerLoader(loader) {
  extraLoaders.push(loader);
}
function load() {
  if (!loadPromise) {
    loadPromise = (async () => {
      if (loaded) return;
      const result = await loadSettings();
      if (!result.ok) {
        return;
      }
      await loadState();
      for (const loader of extraLoaders) {
        try {
          await loader();
        } catch (error) {
          (0, import_plugin_sdk.log)("\u52A0\u8F7D\u6A21\u5757\u6570\u636E\u5931\u8D25\uFF1A" + errorMessage(error));
        }
      }
      loaded = true;
    })().finally(() => {
      loadPromise = null;
    });
  }
  return loadPromise;
}
function isLoaded() {
  return loaded;
}
var import_plugin_sdk, CONFIG_PATH, STATE_PATH, PET_SURFACE, state, settings, loaded, loadPromise, extraLoaders;
var init_store = __esm({
  "src/host/store.ts"() {
    "use strict";
    import_plugin_sdk = __toESM(require_dist());
    init_settings();
    CONFIG_PATH = "data://config.json";
    STATE_PATH = "data://state.json";
    PET_SURFACE = "pet";
    state = {
      sleeping: false,
      runActive: false,
      toolsActive: 0,
      mood: MOOD_DEFAULT,
      lastAnimation: null,
      updatedAt: Date.now()
    };
    settings = DEFAULT_SETTINGS;
    loaded = false;
    loadPromise = null;
    extraLoaders = [];
  }
});

// src/host/overlay.ts
function currentOverlayId() {
  return overlayId;
}
function lastLaunchError() {
  return launchError;
}
function notifyPong() {
  const waiter = pongWaiter;
  pongWaiter = null;
  waiter == null ? void 0 : waiter();
}
async function aliveOverlayId(timeoutMs = 600) {
  if (!overlayId) return null;
  const id = overlayId;
  const alive = await new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (pongWaiter === onPong) pongWaiter = null;
      resolve(false);
    }, timeoutMs);
    const onPong = () => {
      clearTimeout(timer);
      resolve(true);
    };
    pongWaiter = onPong;
    void (0, import_plugin_sdk2.hostCall)("host.overlay.postMessage", { overlayId: id, payload: { type: "pet.ping" } }).catch(() => {
      clearTimeout(timer);
      if (pongWaiter === onPong) pongWaiter = null;
      resolve(false);
    });
  });
  if (alive) return id;
  if (overlayId === id) overlayId = null;
  return null;
}
function createSizeFor() {
  try {
    const settings2 = getSettings();
    const items = normalizeCatalog(CATALOG_JSON);
    return maxActionSize(items, {
      size: settings2.pet.size,
      areaPercent: settings2.pet.areaPercent,
      areaFineTune: settings2.pet.areaFineTune,
      areaInset: settings2.pet.areaInset
    });
  } catch {
    return { width: CREATE_WIDTH, height: CREATE_HEIGHT };
  }
}
async function ensureOverlay(width, height) {
  const target = width && height ? { width, height } : createSizeFor();
  width = target.width;
  height = target.height;
  const alive = await aliveOverlayId();
  if (alive) return alive;
  if (!overlayPromise) {
    overlayPromise = (0, import_plugin_sdk2.hostCall)("host.overlay.create", {
      surface: PET_SURFACE,
      width,
      height,
      visibilityPolicy: getSettings().pet.alwaysOnTop ? "always" : "foreground"
    }).then((info) => {
      const id = (info == null ? void 0 : info.overlayId) ? String(info.overlayId) : "";
      if (!id) throw new Error("\u684C\u5BA0\u6D6E\u5C42\u672A\u8FD4\u56DE overlayId");
      overlayId = id;
      return id;
    }).finally(() => {
      overlayPromise = null;
    });
  }
  return overlayPromise;
}
async function postOverlay(payload) {
  if (!overlayId) return;
  try {
    await (0, import_plugin_sdk2.hostCall)("host.overlay.postMessage", { overlayId, payload });
  } catch (error) {
    if (errorCode(error) !== "OVERLAY_NOT_FOUND") throw error;
    overlayId = null;
    await ensureOverlay();
    await (0, import_plugin_sdk2.hostCall)("host.overlay.postMessage", { overlayId, payload });
  }
}
async function publishSettings() {
  await postOverlay({ type: "pet.settings", settings: getSettings() });
}
async function publishState(animation) {
  state.updatedAt = Date.now();
  if (animation) state.lastAnimation = animation;
  await postOverlay({
    type: "pet.state",
    state: statePayload(),
    animation: animation != null ? animation : null
  });
}
async function closeOverlay() {
  const current = overlayId;
  overlayId = null;
  if (!current) return;
  await (0, import_plugin_sdk2.hostCall)("host.overlay.close", { overlayId: current }).catch(() => {
  });
}
async function openPet() {
  var _a;
  try {
    await ensureOverlay();
    launchError = "";
    await publishSettings();
    await publishState(state.lastAnimation);
    return { ok: true, overlayId: overlayId != null ? overlayId : void 0 };
  } catch (error) {
    launchError = (_a = errorCode(error)) != null ? _a : "OVERLAY_FAILED";
    (0, import_plugin_sdk2.log)("\u6253\u5F00\u684C\u5BA0\u6D6E\u5C42\u5931\u8D25\uFF1A" + errorMessageOf(error));
    return { ok: false, code: launchError, message: errorMessageOf(error) };
  }
}
function errorMessageOf(error) {
  return error instanceof Error ? error.message : String(error);
}
function toBase64(bytes) {
  let binary = "";
  const step = 32768;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return Buffer.from(binary, "binary").toString("base64");
}
async function pushAsset(name) {
  var _a;
  if (!name || name.includes("..") || name.includes("/")) {
    return { ok: false, message: "\u975E\u6CD5\u7D20\u6750\u540D" };
  }
  const path = "data://assets/" + name + ".webm";
  try {
    const file = await (0, import_plugin_sdk2.hostCall)("host.fs.readBinary", { path });
    const base64 = typeof (file == null ? void 0 : file.base64) === "string" ? file.base64 : "";
    if (!base64) return { ok: false, message: "\u7D20\u6750\u4E0D\u5B58\u5728\u6216\u4E3A\u7A7A" };
    const raw = Buffer.from(base64, "base64");
    const chunks = [];
    for (let offset = 0; offset < raw.length; offset += ASSET_CHUNK_BYTES) {
      chunks.push(toBase64(raw.subarray(offset, offset + ASSET_CHUNK_BYTES)));
    }
    assetCache.set(name, { chunks, mimeType: "video/webm", bytes: raw.length });
    await postOverlay({
      type: "pet.assetChunk",
      name,
      base64: (_a = chunks[0]) != null ? _a : "",
      index: 0,
      total: chunks.length
    });
    return { ok: true };
  } catch (error) {
    await postOverlay({ type: "pet.assetChunk", name, error: errorMessageOf(error) }).catch(() => {
    });
    return { ok: false, message: errorMessageOf(error) };
  }
}
async function pushAssetChunk(name, index) {
  const entry = assetCache.get(name);
  if (!entry) {
    await postOverlay({ type: "pet.assetChunk", name, index, error: "\u7D20\u6750\u5DF2\u5931\u6548" }).catch(() => {
    });
    return;
  }
  const chunk = entry.chunks[index];
  if (chunk === void 0) {
    await postOverlay({ type: "pet.assetChunk", name, index, error: "\u5206\u7247\u8D8A\u754C" }).catch(() => {
    });
    return;
  }
  await postOverlay({
    type: "pet.assetChunk",
    name,
    index,
    base64: chunk,
    total: entry.chunks.length,
    mimeType: entry.mimeType
  }).catch(() => {
  });
}
var import_plugin_sdk2, CREATE_WIDTH, CREATE_HEIGHT, ASSET_CHUNK_BYTES, overlayId, overlayPromise, launchError, pongWaiter, assetCache;
var init_overlay = __esm({
  "src/host/overlay.ts"() {
    "use strict";
    import_plugin_sdk2 = __toESM(require_dist());
    init_core();
    init_catalog_data();
    init_store();
    CREATE_WIDTH = 240;
    CREATE_HEIGHT = 300;
    ASSET_CHUNK_BYTES = 480 * 1024;
    overlayId = null;
    overlayPromise = null;
    launchError = "";
    pongWaiter = null;
    assetCache = /* @__PURE__ */ new Map();
  }
});

// src/speech/lines-data.ts
function cannedLine(kind, petName) {
  const pool = CANNED_LINES[kind];
  const line = pool[Math.floor(Math.random() * pool.length)];
  return line.replace("{petName}", petName);
}
function instructionFor(kind, petName, mood) {
  const style = "\u53EA\u8BF4\u4E00\u5230\u4E24\u53E5\u4E2D\u6587\u53E3\u8BED\uFF0C\u4E0D\u8D85\u8FC7 40 \u5B57\uFF0C\u4E0D\u8981\u5F15\u53F7\u3001\u4E0D\u8981 emoji\u3001\u4E0D\u8981\u89E3\u91CA\u3001\u4E0D\u8981\u63D0\u81EA\u5DF1\u662F AI\u3002";
  const moodHint = mood >= 80 ? "\u4F60\u73B0\u5728\u5FC3\u60C5\u5F88\u597D\u3002" : mood <= 30 ? "\u4F60\u73B0\u5728\u6709\u70B9\u4F4E\u6C14\u538B\uFF0C\u4F46\u4ECD\u5728\u6492\u5A07\u3002" : "";
  switch (kind) {
    case "greet":
      return `\u4E3B\u4EBA\u521A\u6253\u5F00\u4E86 App\uFF0C\u7528\u4E00\u53E5\u81EA\u6211\u4ECB\u7ECD\u6216\u95EE\u5019\u8FCE\u63A5\u4ED6\u3002\u4F60\u7684\u540D\u5B57\u662F${petName}\u3002${moodHint}${style}`;
    case "headpat":
      return `\u4E3B\u4EBA\u6478\u4E86\u6478\u4F60\u7684\u5934\uFF0C\u7528\u4E00\u53E5\u6492\u5A07\u7684\u56DE\u5E94\u4ED6\u3002\u4F60\u7684\u540D\u5B57\u662F${petName}\u3002${moodHint}${style}`;
    case "feed":
      return `\u4E3B\u4EBA\u5582\u4E86\u4F60\u4E00\u53E3\u70B9\u5FC3\uFF0C\u7528\u4E00\u53E5\u5F00\u5FC3\u7684\u56DE\u5E94\u4ED6\u3002\u4F60\u7684\u540D\u5B57\u662F${petName}\u3002${moodHint}${style}`;
    case "cheer":
      return `\u4E3B\u4EBA\u6B63\u5BF9\u7740\u4EE3\u7801\u53D1\u6101\uFF0C\u8BF4\u4E00\u53E5\u9F13\u52B1\u4ED6\u7684\u8BDD\u3002\u4F60\u7684\u540D\u5B57\u662F${petName}\u3002${moodHint}${style}`;
    case "click":
      return `\u4E3B\u4EBA\u70B9\u4E86\u4F60\u4E00\u4E0B\uFF0C\u7528\u4E00\u53E5\u7B80\u77ED\u7684\u56DE\u5E94\u4ED6\u3002\u4F60\u7684\u540D\u5B57\u662F${petName}\u3002${moodHint}${style}`;
    case "wake":
      return `\u4F60\u521A\u88AB\u4E3B\u4EBA\u53EB\u9192\uFF0C\u7528\u4E00\u53E5\u8FF7\u8FF7\u7CCA\u7CCA\u7684\u8BDD\u56DE\u5E94\u4ED6\u3002${moodHint}${style}`;
    case "sleep":
      return `\u4E3B\u4EBA\u8BA9\u4F60\u53BB\u7761\u89C9\uFF0C\u7528\u4E00\u53E5\u9053\u665A\u5B89\u7684\u8BDD\u56DE\u5E94\u4ED6\u3002${moodHint}${style}`;
    case "work":
      return `\u4E3B\u4EBA\u5F00\u59CB\u8BA9 AI \u5E72\u6D3B\u4E86\uFF0C\u8BF4\u4E00\u53E5\u8BA9\u4ED6\u5B89\u5FC3\u7684\u8BDD\u3002${style}`;
    case "success":
      return `\u4E3B\u4EBA\u4EA4\u7ED9 AI \u7684\u4EFB\u52A1\u521A\u521A\u6210\u529F\u4E86\uFF0C\u5938\u4ED6\u4E00\u53E5\u3002${moodHint}${style}`;
    case "error":
      return `\u4E3B\u4EBA\u4EA4\u7ED9 AI \u7684\u4EFB\u52A1\u5931\u8D25\u4E86\uFF0C\u5B89\u6170\u4ED6\u4E00\u53E5\u3002${moodHint}${style}`;
    case "idle":
      return `\u4E3B\u4EBA\u5F88\u4E45\u6CA1\u7406\u4F60\u4E86\uFF0C\u7528\u4E00\u53E5\u81EA\u8A00\u81EA\u8BED\u5F0F\u7684\u788E\u788E\u5FF5\u5438\u5F15\u4ED6\u3002\u4F60\u7684\u540D\u5B57\u662F${petName}\u3002${moodHint}${style}`;
  }
}
var CANNED_LINES, INTERACTIONS;
var init_lines_data = __esm({
  "src/speech/lines-data.ts"() {
    "use strict";
    CANNED_LINES = {
      idle: [
        "\u4E3B\u4EBA\u4ECA\u5929\u4E5F\u8981\u597D\u597D\u4F11\u606F\u54E6\u3002",
        "\u6709\u70B9\u65E0\u804A\uFF0C\u966A\u6211\u73A9\u4E00\u4F1A\u513F\u561B\u3002",
        "\u5199\u4EE3\u7801\u522B\u5FD8\u4E86\u559D\u6C34\u5440\u3002",
        "\u6211\u5728\u8FD9\u513F\u770B\u7740\u4F60\u5462\u3002",
        "\u8981\u4E0D\u8981\u6478\u6478\u6211\u7684\u5934\uFF1F"
      ],
      greet: ["\u6211\u662F{petName}\uFF0C\u8BF7\u591A\u5173\u7167\u3002", "\u4E3B\u4EBA\u56DE\u6765\u5566\uFF0C{petName}\u4E00\u76F4\u5728\u7B49\u4F60\u3002"],
      headpat: ["\u5514\u2026\u2026\u88AB\u6478\u5934\u4E86\uFF0C\u597D\u8212\u670D\u3002", "\u518D\u6478\u4E00\u4E0B\u4E0B\u561B\u3002", "\u8FD9\u6837\u4F1A\u628A\u6211\u6478\u6655\u7684\u5566\u3002"],
      feed: ["\u8C22\u8C22\u4E3B\u4EBA\uFF0C\u771F\u597D\u5403\uFF01", "\u545C\u54C7\uFF0C\u662F\u6211\u6700\u559C\u6B22\u7684\u70B9\u5FC3\u3002"],
      cheer: ["\u4E3B\u4EBA\u52A0\u6CB9\uFF0C\u6211\u5728\u8FD9\u91CC\u966A\u7740\u4F60\uFF01", "\u522B\u6025\u522B\u6025\uFF0C\u6162\u6162\u6765\u5C31\u597D\u3002"],
      click: ["\u55EF\uFF1F\u53EB\u6211\u5417\uFF1F", "\u6211\u5728\u6211\u5728\u3002", "\u600E\u4E48\u5566\uFF0C\u4E3B\u4EBA\uFF1F"],
      wake: ["\u6211\u9192\u5566\uFF01", "\u5514\u2026\u2026\u624D\u7761\u4E00\u4F1A\u513F\u561B\u3002"],
      sleep: ["\u665A\u5B89\u2026\u2026", "\u90A3\u6211\u5148\u7761\u4E00\u5C0F\u4F1A\u513F\u3002"],
      work: ["\u4E3B\u4EBA\u6B63\u5728\u5FD9\uFF0C\u6211\u5B89\u9759\u4E00\u70B9\u3002", "\u6211\u5728\u65C1\u8FB9\u770B\u7740\u4F60\u5E72\u6D3B\u3002"],
      success: ["\u8FD9\u4E00\u8F6E\u8DD1\u5B8C\u5566\uFF0C\u597D\u5389\u5BB3\uFF01", "\u5B8C\u6210\u4E86\uFF0C\u4E3B\u4EBA\u5FEB\u53BB\u770B\u770B\u5427\u3002"],
      error: ["\u5514\u2026\u2026\u597D\u50CF\u51FA\u95EE\u9898\u4E86\u3002", "\u522B\u7070\u5FC3\uFF0C\u518D\u770B\u770B\u65E5\u5FD7\u5427\u3002"]
    };
    INTERACTIONS = {
      headpat: { kind: "headpat", moodDelta: 8, animation: "\u70B9\u51FB\u56DE\u5E94-\u5F00\u5FC3\u8DC3\u52A8" },
      feed: { kind: "feed", moodDelta: 12, animation: "\u539F\u5730\u4E13\u5FC3\u73A9\u9B54\u65B9" },
      cheer: { kind: "cheer", moodDelta: 5, animation: "\u788E\u788E\u5FF5-\u5BF9\u5C4F\u788E\u788E\u5FF5" }
    };
  }
});

// src/speech/generate.ts
function voiceRequested(settings2) {
  return settings2.voice.mode === "auto";
}
function providers() {
  return (0, import_plugin_sdk3.hostCall)("host.model.listProviders").then((result) => result.providers);
}
function chatModels(providerId) {
  return (0, import_plugin_sdk3.hostCall)("host.model.listModels", { providerId }).then(
    (result) => result.models.filter((item) => item.modelType === "chat")
  );
}
async function resolveTarget(settings2) {
  var _a;
  const { providerId, model } = settings2.voice;
  const all = await providers();
  if (providerId) {
    const provider = all.find((item) => item.id === providerId);
    if (!provider || !provider.enabled || !provider.hasKey) return null;
    if (model) return { providerId, model };
    const models = await chatModels(providerId);
    return models.length > 0 ? { providerId, model: models[0].id } : null;
  }
  const usable = all.filter((item) => item.enabled && item.hasKey && !item.isPlugin && item.defaultModel);
  const preferred = (_a = usable.find((item) => item.isDefault)) != null ? _a : usable[0];
  return preferred ? { providerId: preferred.id, model: preferred.defaultModel } : null;
}
async function readAll(streamId) {
  let cursor = 0;
  for (; ; ) {
    const chunk = await (0, import_plugin_sdk3.hostCall)("host.model.read", { streamId, cursor, waitMs: 8e3 });
    if (chunk.done) return chunk;
    cursor = chunk.cursor;
  }
}
function normalizeLine(raw) {
  var _a;
  const first = (_a = raw.split("\n").map((line) => line.trim()).find((line) => line.length > 0)) != null ? _a : "";
  return first.replace(/^["“”'「『]+|["“”'」』]+$/g, "").slice(0, MAX_LINE);
}
async function generate(settings2, kind, mood) {
  var _a, _b, _c, _d;
  const target = await resolveTarget(settings2);
  if (!target) {
    lastError = "NO_PROVIDER";
    return "";
  }
  const created = await (0, import_plugin_sdk3.hostCall)("host.model.create", {
    providerId: target.providerId,
    model: target.model,
    name: "dsh-pet-voice",
    systemPrompt: settings2.persona
  });
  const handleId = created.handle.id;
  try {
    const started = await (0, import_plugin_sdk3.hostCall)("host.model.start", {
      handleId,
      messages: [{ role: "user", content: instructionFor(kind, settings2.petName, mood) }],
      params: { maxOutputTokens: 120, temperature: 0.9 }
    });
    const result = await readAll(started.streamId);
    if (result.status !== "success") {
      lastError = (_b = (_a = result.error) == null ? void 0 : _a.code) != null ? _b : "MODEL_ERROR";
      return "";
    }
    const line = normalizeLine((_d = (_c = result.final) == null ? void 0 : _c.content) != null ? _d : "");
    lastError = line ? "" : "EMPTY_RESPONSE";
    return line;
  } finally {
    await (0, import_plugin_sdk3.hostCall)("host.model.close", { handleId }).catch(() => {
    });
  }
}
async function speak(settings2, kind, mood) {
  if (!voiceRequested(settings2)) return { text: cannedLine(kind, settings2.petName), source: "canned" };
  try {
    const text = await Promise.race([
      generate(settings2, kind, mood),
      new Promise((resolve) => setTimeout(() => resolve(""), REQUEST_TIMEOUT_MS))
    ]);
    if (text) return { text, source: "model" };
  } catch (error) {
    lastError = error instanceof Error ? error.message : String(error);
    (0, import_plugin_sdk3.log)(`\u684C\u5BA0\u53F0\u8BCD\u751F\u6210\u5931\u8D25\uFF1A${lastError}`);
  }
  return { text: cannedLine(kind, settings2.petName), source: "canned" };
}
async function listVoiceOptions() {
  try {
    const all = await providers();
    const result = [];
    for (const provider of all) {
      if (!provider.enabled || !provider.hasKey || provider.isPlugin) continue;
      result.push({ id: provider.id, name: provider.name, models: await chatModels(provider.id) });
    }
    return { providers: result, error: null };
  } catch (error) {
    return { providers: [], error: error instanceof Error ? error.message : String(error) };
  }
}
var import_plugin_sdk3, REQUEST_TIMEOUT_MS, MAX_LINE, lastError;
var init_generate = __esm({
  "src/speech/generate.ts"() {
    "use strict";
    import_plugin_sdk3 = __toESM(require_dist());
    init_lines_data();
    REQUEST_TIMEOUT_MS = 12e3;
    MAX_LINE = 60;
    lastError = "";
  }
});

// src/speech/tts.ts
function trimSlash(value) {
  return value.replace(/\/+$/, "");
}
function baseUrlOf(tts) {
  if (tts.baseUrl) return trimSlash(tts.baseUrl);
  return tts.provider === "gemini" ? DEFAULT_GEMINI_BASE : DEFAULT_OPENAI_BASE;
}
async function readKey() {
  try {
    const result = await (0, import_plugin_sdk4.hostCall)("host.secrets.get", { key: SECRET_KEY });
    return typeof (result == null ? void 0 : result.value) === "string" ? result.value : "";
  } catch {
    return "";
  }
}
async function ttsKeyPresent() {
  return Boolean(await readKey());
}
async function saveTtsKey(key) {
  const value = key.trim();
  if (!value) {
    await (0, import_plugin_sdk4.hostCall)("host.secrets.delete", { key: SECRET_KEY }).catch(() => {
    });
    return;
  }
  await (0, import_plugin_sdk4.hostCall)("host.secrets.set", { key: SECRET_KEY, value });
}
function buildRequest(tts, apiKey, text) {
  const speed = Math.min(2, Math.max(0.5, tts.speed));
  if (tts.provider === "gemini") {
    const model2 = tts.model || DEFAULT_GEMINI_MODEL;
    const voice2 = tts.voice || DEFAULT_GEMINI_VOICE;
    return {
      url: `${baseUrlOf(tts)}/models/${encodeURIComponent(model2)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice2 } } }
        }
      })
    };
  }
  const model = tts.model || DEFAULT_OPENAI_MODEL;
  const voice = tts.voice || DEFAULT_OPENAI_VOICE;
  const instructions = speed === 1 ? void 0 : `\u8BF7\u4EE5\u7EA6 ${speed} \u500D\u901F\u6717\u8BFB\u3002`;
  return {
    url: `${baseUrlOf(tts)}/audio/speech`,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      voice,
      input: text,
      response_format: "mp3",
      ...instructions ? { instructions } : {}
    })
  };
}
function fetchBinary(request) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(request.url);
    } catch {
      reject(new Error("TTS \u5730\u5740\u65E0\u6548"));
      return;
    }
    const isHttps = parsed.protocol === "https:";
    const isHttp = parsed.protocol === "http:";
    if (!isHttps && !isHttp) {
      reject(new Error("TTS \u5730\u5740\u5FC5\u987B\u662F http \u6216 https"));
      return;
    }
    const transport = isHttps ? require("https") : require("http");
    const req = transport.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (isHttps ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: "POST",
        headers: { ...request.headers, "Content-Length": Buffer.byteLength(request.body) },
        timeout: REQUEST_TIMEOUT_MS2
      },
      (res) => {
        const chunks = [];
        let size = 0;
        res.on("data", (chunk) => {
          size += chunk.length;
          if (size > 8 * 1024 * 1024) {
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => {
          var _a, _b;
          const bytes = Buffer.concat(chunks);
          const status = (_a = res.statusCode) != null ? _a : 0;
          const contentType = String((_b = res.headers["content-type"]) != null ? _b : "");
          if (status < 200 || status >= 300) {
            const detail = bytes.toString("utf8").slice(0, 300);
            reject(new Error(`TTS \u8BF7\u6C42\u5931\u8D25 ${status}\uFF1A${detail}`));
            return;
          }
          if (!/audio|octet-stream|mpeg/i.test(contentType) && bytes.length < 512) {
            reject(new Error(`TTS \u8FD4\u56DE\u7684\u4E0D\u662F\u97F3\u9891\uFF1A${contentType || "unknown"}`));
            return;
          }
          resolve({ status, mimeType: contentType.split(";")[0] || "audio/mpeg", bytes });
        });
      }
    );
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("TTS \u8BF7\u6C42\u8D85\u65F6"));
    });
    req.on("error", (error) => reject(error instanceof Error ? error : new Error(String(error))));
    req.write(request.body);
    req.end();
  });
}
function pcmToWav(pcm, sampleRate = 24e3, channels = 1, bitsPerSample = 16) {
  const byteRate = sampleRate * channels * bitsPerSample / 8;
  const blockAlign = channels * bitsPerSample / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
function geminiAudio(bytes) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  const payload = JSON.parse(bytes.toString("utf8"));
  const inline = (_e = (_d = (_c = (_b = (_a = payload.candidates) == null ? void 0 : _a[0]) == null ? void 0 : _b.content) == null ? void 0 : _c.parts) == null ? void 0 : _d.find((part) => part.inlineData)) == null ? void 0 : _e.inlineData;
  if (!(inline == null ? void 0 : inline.data)) throw new Error("Gemini \u672A\u8FD4\u56DE\u97F3\u9891\u6570\u636E");
  const raw = Buffer.from(inline.data, "base64");
  const mimeType = (_f = inline.mimeType) != null ? _f : "";
  if (/l16|pcm/i.test(mimeType)) {
    const rate = Number((_h = (_g = /rate=(\d+)/.exec(mimeType)) == null ? void 0 : _g[1]) != null ? _h : 24e3);
    return { bytes: pcmToWav(raw, rate), mimeType: "audio/wav" };
  }
  return { bytes: raw, mimeType: mimeType || "audio/mpeg" };
}
async function synthesize(settings2, text) {
  const tts = settings2.voice.tts;
  if (tts.provider === "none") return null;
  const input = text.trim().slice(0, MAX_TTS_CHARS);
  if (!input) return null;
  const apiKey = await readKey();
  if (!apiKey) {
    (0, import_plugin_sdk4.log)("TTS \u672A\u914D\u7F6E\u5BC6\u94A5\uFF0C\u8DF3\u8FC7\u6717\u8BFB");
    return null;
  }
  const result = await fetchBinary(buildRequest(tts, apiKey, input));
  const normalized = tts.provider === "gemini" ? geminiAudio(result.bytes) : { bytes: result.bytes, mimeType: result.mimeType };
  const url = `data:${normalized.mimeType};base64,${normalized.bytes.toString("base64")}`;
  if (url.length > 3.5 * 1024 * 1024) throw new Error("\u5408\u6210\u97F3\u9891\u8FC7\u5927\uFF0C\u8BF7\u7F29\u77ED\u53F0\u8BCD");
  const durationHintMs = Math.min(3e4, Math.max(800, Math.round(input.length * 220)));
  return { url, mimeType: normalized.mimeType, durationHintMs };
}
function presetFor(provider) {
  const type = provider.type.toLowerCase();
  if (type === "google" || type === "gemini") {
    return { provider: "gemini", baseUrl: "", model: DEFAULT_GEMINI_MODEL };
  }
  if (type === "openai" || type === "openai-compatible" || type === "custom") {
    return { provider: "openai", baseUrl: "", model: DEFAULT_OPENAI_MODEL };
  }
  return null;
}
async function listTtsPresets() {
  try {
    const result = await (0, import_plugin_sdk4.hostCall)("host.model.listProviders");
    const presets = [];
    for (const provider of result.providers) {
      if (!provider.enabled || provider.isPlugin) continue;
      const tts = presetFor(provider);
      if (!tts) continue;
      presets.push({
        providerId: provider.id,
        providerName: provider.name,
        tts,
        hasKey: provider.hasKey
      });
    }
    return { presets, error: null };
  } catch (error) {
    return { presets: [], error: error instanceof Error ? error.message : String(error) };
  }
}
async function probeTtsEndpoint(baseUrl, protocol) {
  var _a;
  const base = trimSlash(baseUrl || (protocol === "gemini" ? DEFAULT_GEMINI_BASE : DEFAULT_OPENAI_BASE));
  const url = protocol === "gemini" ? `${base}/models` : `${base}/audio/speech`;
  try {
    const result = await (0, import_plugin_sdk4.hostCall)("host.http.request", {
      url,
      method: protocol === "gemini" ? "GET" : "POST",
      headers: { "Content-Type": "application/json" },
      body: protocol === "gemini" ? void 0 : JSON.stringify({ model: "probe", voice: "alloy", input: "." }),
      timeout: 15
    });
    const status = (_a = result == null ? void 0 : result.status) != null ? _a : 0;
    if (status === 404) {
      const detail = typeof (result == null ? void 0 : result.body) === "string" ? result.body.slice(0, 200) : "";
      return { ok: false, reason: `\u8BE5\u5730\u5740\u6CA1\u6709\u8BED\u97F3\u63A5\u53E3\uFF08404\uFF09\u3002${detail}` };
    }
    return { ok: true };
  } catch (error) {
    return { ok: true, reason: error instanceof Error ? error.message : String(error) };
  }
}
var import_plugin_sdk4, SECRET_KEY, DEFAULT_OPENAI_BASE, DEFAULT_GEMINI_BASE, DEFAULT_OPENAI_MODEL, DEFAULT_OPENAI_VOICE, DEFAULT_GEMINI_MODEL, DEFAULT_GEMINI_VOICE, MAX_TTS_CHARS, REQUEST_TIMEOUT_MS2;
var init_tts = __esm({
  "src/speech/tts.ts"() {
    "use strict";
    import_plugin_sdk4 = __toESM(require_dist());
    SECRET_KEY = "tts.apiKey";
    DEFAULT_OPENAI_BASE = "https://api.openai.com/v1";
    DEFAULT_GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
    DEFAULT_OPENAI_MODEL = "gpt-4o-mini-tts";
    DEFAULT_OPENAI_VOICE = "alloy";
    DEFAULT_GEMINI_MODEL = "gemini-2.5-flash-preview-tts";
    DEFAULT_GEMINI_VOICE = "Kore";
    MAX_TTS_CHARS = 300;
    REQUEST_TIMEOUT_MS2 = 3e4;
  }
});

// src/speech/index.ts
var speech_exports = {};
__export(speech_exports, {
  CANNED_LINES: () => CANNED_LINES,
  INTERACTIONS: () => INTERACTIONS,
  listTtsPresets: () => listTtsPresets,
  listVoiceOptions: () => listVoiceOptions,
  probeTtsEndpoint: () => probeTtsEndpoint,
  saveTtsKey: () => saveTtsKey,
  sayLine: () => sayLine,
  speakAloud: () => speakAloud,
  speakLine: () => speakLine,
  synthesize: () => synthesize,
  ttsKeyPresent: () => ttsKeyPresent,
  voiceRequested: () => voiceRequested2
});
function voiceRequested2(settings2 = getSettings()) {
  return settings2.voice.mode === "auto";
}
async function speakLine(kind, mood) {
  const settings2 = getSettings();
  try {
    return await speak(settings2, kind, mood);
  } catch (error) {
    (0, import_plugin_sdk5.log)("\u53F0\u8BCD\u751F\u6210\u5931\u8D25\uFF1A" + (error instanceof Error ? error.message : String(error)));
    return { text: "\u2026\u2026", source: "canned" };
  }
}
async function speakAloud(text) {
  const settings2 = getSettings();
  if (settings2.voice.tts.provider === "none") return;
  if (!currentOverlayId()) return;
  try {
    const audio = await synthesize(settings2, text);
    if (!audio) return;
    await postOverlay({ type: "pet.speech", audio });
  } catch (error) {
    (0, import_plugin_sdk5.log)("\u684C\u5BA0\u6717\u8BFB\u5931\u8D25\uFF1A" + (error instanceof Error ? error.message : String(error)));
  }
}
async function sayLine(kind, mood) {
  const line = await speakLine(kind, mood);
  void speakAloud(line.text);
  return line;
}
var import_plugin_sdk5;
var init_speech = __esm({
  "src/speech/index.ts"() {
    "use strict";
    import_plugin_sdk5 = __toESM(require_dist());
    init_store();
    init_overlay();
    init_generate();
    init_tts();
    init_generate();
    init_tts();
    init_lines_data();
  }
});

// src/index.ts
var import_plugin_sdk9 = __toESM(require_dist());
init_catalog_data();
init_core();
init_store();
init_overlay();

// src/host/lifecycle.ts
var import_plugin_sdk6 = __toESM(require_dist());
init_settings();
init_store();
init_overlay();
init_speech();
var MOOD_DRIFT_MS = 10 * 6e4;
var MOOD_DRIFT_STEP = 2;
var MOOD_WORK_COST = 1;
var whisperTimer = null;
var moodTimer = null;
var sleepTimer = null;
function clearTimers() {
  if (whisperTimer) clearInterval(whisperTimer);
  if (moodTimer) clearInterval(moodTimer);
  if (sleepTimer) clearTimeout(sleepTimer);
  whisperTimer = null;
  moodTimer = null;
  sleepTimer = null;
}
function canPoke() {
  return Boolean(currentOverlayId()) && !state.sleeping && !state.runActive;
}
async function whisper() {
  if (!canPoke()) return;
  const line = await speakLine("idle", state.mood);
  void speakAloud(line.text);
  await publishState(state.mood < 30 ? "\u4E1C\u5F20\u897F\u671B" : null);
}
function startWhisper() {
  if (whisperTimer) clearInterval(whisperTimer);
  whisperTimer = null;
  const settings2 = getSettings();
  if (!settings2.behavior.idleWhisper) return;
  const intervalMs = Math.max(6e4, settings2.behavior.whisperIntervalMinutes * 6e4);
  whisperTimer = setInterval(() => {
    void whisper().catch((error) => (0, import_plugin_sdk6.log)("\u788E\u788E\u5FF5\u5931\u8D25\uFF1A" + String(error)));
  }, intervalMs);
}
function startMoodDrift() {
  if (moodTimer) clearInterval(moodTimer);
  moodTimer = setInterval(() => {
    if (state.sleeping) return;
    const before = state.mood;
    state.mood = clampMood(before + (state.mood < 50 ? MOOD_DRIFT_STEP : -MOOD_DRIFT_STEP));
    if (state.mood !== before) {
      persistState();
      void postOverlay({ type: "pet.state", state: statePayloadForOverlay() }).catch(() => {
      });
    }
  }, MOOD_DRIFT_MS);
}
function statePayloadForOverlay() {
  return {
    sleeping: state.sleeping,
    runActive: state.runActive,
    toolsActive: state.toolsActive,
    mood: state.mood,
    lastAnimation: state.lastAnimation,
    updatedAt: state.updatedAt
  };
}
function startAutoSleep() {
  if (sleepTimer) clearTimeout(sleepTimer);
  sleepTimer = null;
  const minutes = getSettings().behavior.autoSleepMinutes;
  if (!minutes || minutes <= 0) return;
  sleepTimer = setTimeout(() => {
    sleepTimer = null;
    if (state.sleeping || state.runActive) return;
    void setSleeping(true).catch(() => {
    });
  }, minutes * 6e4);
}
function restartTimers() {
  clearTimers();
  startWhisper();
  startMoodDrift();
  startAutoSleep();
}
function stopTimers() {
  clearTimers();
}
function touchActivity() {
  if (!getSettings().behavior.autoSleepMinutes) return;
  if (sleepTimer) clearTimeout(sleepTimer);
  startAutoSleep();
}
async function setSleeping(next) {
  if (next === state.sleeping) return { ok: true, sleeping: state.sleeping };
  state.sleeping = next;
  persistState();
  if (currentOverlayId()) {
    const line = await speakLine(next ? "sleep" : "wake", state.mood);
    void speakAloud(line.text);
    await publishState(next ? "\u539F\u5730\u5C0F\u61A9\u6C89\u7720" : "\u6253\u778C\u7761\u88AB\u60CA\u9192");
  }
  if (!next) restartTimers();
  return { ok: true, sleeping: state.sleeping };
}
function costWorkMood(amount = MOOD_WORK_COST) {
  state.mood = clampMood(state.mood - amount);
}
function applyMood(delta) {
  state.mood = clampMood(state.mood + delta);
  persistState();
  return state.mood;
}
async function shutdown() {
  stopTimers();
  await closeOverlay();
}
async function startAutomatically() {
  var _a;
  const settings2 = getSettings();
  restartTimers();
  if (!settings2.pet.enabled) {
    await closeOverlay();
    return { ok: true };
  }
  if (!settings2.pet.autoStart) return { ok: true };
  const delays = [400, 900, 1800, 3e3, 4e3];
  let lastError2 = null;
  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    const result = await openPet();
    if (result.ok) return { ok: true, overlayId: result.overlayId };
    lastError2 = result;
    if (attempt < delays.length) {
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
  return { ok: false, code: (_a = lastError2 == null ? void 0 : lastError2.code) != null ? _a : "OVERLAY_FAILED" };
}
async function notify(title, body, key = "dsh-pet-run") {
  await (0, import_plugin_sdk6.hostCall)("host.notify", {
    title: title.slice(0, 100),
    body: body.slice(0, 1e3),
    key
  }).catch(() => {
  });
}

// src/index.ts
init_speech();

// src/assetPack.ts
var import_plugin_sdk8 = __toESM(require_dist());
var import_node_https2 = require("https");
init_core();
init_catalog_data();
init_store();

// src/host/mirrors.ts
var import_node_https = require("https");
var import_node_zlib = require("zlib");
var import_plugin_sdk7 = __toESM(require_dist());
var DEFAULT_LIST_URL = "https://git.hiwiki.org/data/mirror-speeds.json";
var BOOTSTRAP_MIRRORS = [
  { key: "xsadwsd.kdns.fr", base: "https://xsadwsd.kdns.fr/", pathPrefix: "https://github.com", speed: 0, latency: 0 },
  { key: "ghproxy.imciel.com", base: "https://ghproxy.imciel.com/", pathPrefix: "https://github.com", speed: 0, latency: 0 },
  { key: "gh-proxy.com", base: "https://gh-proxy.com/", pathPrefix: "https://github.com", speed: 0, latency: 0 }
];
var DEFAULT_MIRROR_TIMEOUT_MS = 4500;
var USER_AGENT = "aicode-dsh-pet/1.1 (plugin)";
var DEFAULT_LIST_TIMEOUT_MS = 8e3;
var DEFAULT_LIST_TTL_MS = 6 * 60 * 60 * 1e3;
var MAX_MIRRORS = 8;
var agents = /* @__PURE__ */ new Map();
function agentFor(url) {
  const key = url.origin;
  let agent = agents.get(key);
  if (!agent) {
    agent = new import_node_https.Agent({ keepAlive: true, maxSockets: 6, keepAliveMsecs: 15e3 });
    agents.set(key, agent);
  }
  return agent;
}
var cached = null;
var dead = /* @__PURE__ */ new Set();
function readMirror(value) {
  if (!value || typeof value !== "object") return null;
  const item = value;
  const base = typeof item.base === "string" ? item.base.trim() : "";
  if (!base.startsWith("https://")) return null;
  if (base.includes("?") || base.includes("#")) return null;
  const pathPrefix = typeof item.pathPrefix === "string" && item.pathPrefix ? item.pathPrefix : "https://github.com";
  if (!/^https?:\/\/[a-z0-9.-]+$/i.test(pathPrefix)) return null;
  return {
    key: typeof item.key === "string" && item.key.trim() ? item.key.trim() : base.replace(/^https:\/\//, "").replace(/\/$/, ""),
    base: base.endsWith("/") ? base : base + "/",
    pathPrefix,
    speed: typeof item.speed === "number" && Number.isFinite(item.speed) ? item.speed : 0,
    latency: typeof item.latency === "number" && Number.isFinite(item.latency) ? item.latency : 9999
  };
}
function parseMirrors(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  const list = Array.isArray(input.mirrors) ? input.mirrors : [];
  const parsed = [];
  for (const value of list) {
    if (!value || typeof value !== "object") continue;
    const status = value.status;
    if (status !== void 0 && status !== "ok") continue;
    const mirror = readMirror(value);
    if (mirror) parsed.push(mirror);
  }
  parsed.sort((a, b) => {
    if (b.speed !== a.speed) return b.speed - a.speed;
    return a.latency - b.latency;
  });
  return parsed;
}
function decodeBody(response) {
  var _a;
  const encoding = String((_a = response.headers["content-encoding"]) != null ? _a : "").toLowerCase();
  if (encoding === "br") return response.pipe((0, import_node_zlib.createBrotliDecompress)());
  if (encoding === "gzip") return response.pipe((0, import_node_zlib.createGunzip)());
  if (encoding === "deflate") return response.pipe((0, import_node_zlib.createInflate)());
  return response;
}
function fetchText(url, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (text) => {
      if (settled) return;
      settled = true;
      resolve(text);
    };
    let request;
    try {
      const parsed = new URL(url);
      request = (0, import_node_https.get)(
        parsed,
        { agent: agentFor(parsed), timeout: timeoutMs, headers: { "User-Agent": USER_AGENT, Accept: "*/*" } },
        (response) => {
          var _a;
          const status = (_a = response.statusCode) != null ? _a : 0;
          if (status !== 200) {
            response.resume();
            finish("");
            return;
          }
          const stream = decodeBody(response);
          const chunks = [];
          stream.on("data", (chunk) => chunks.push(chunk));
          stream.on("end", () => finish(Buffer.concat(chunks).toString("utf8")));
          stream.on("error", () => finish(""));
        }
      );
    } catch {
      finish("");
      return;
    }
    request.on("timeout", () => request.destroy(new Error("\u8D85\u65F6")));
    request.on("error", () => finish(""));
  });
}
async function loadMirrors(options = {}) {
  var _a;
  const ttl = (_a = options.listTtlMs) != null ? _a : DEFAULT_LIST_TTL_MS;
  if (cached && Date.now() - cached.at < ttl) return cached.mirrors;
  if (!cached) {
    void refreshMirrorList(options);
    return BOOTSTRAP_MIRRORS.filter((m) => !dead.has(m.key));
  }
  void refreshMirrorList(options);
  return cached.mirrors;
}
async function refreshMirrorList(options) {
  var _a, _b;
  const url = (_a = options.listUrl) != null ? _a : DEFAULT_LIST_URL;
  const text = await fetchText(url, (_b = options.listTimeoutMs) != null ? _b : DEFAULT_LIST_TIMEOUT_MS);
  if (!text) return;
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return;
  }
  const mirrors = parseMirrors(parsed).filter((m) => !dead.has(m.key)).slice(0, MAX_MIRRORS);
  if (mirrors.length > 0) cached = { at: Date.now(), mirrors };
}
function buildCandidates(originalUrl, mirrors) {
  const out = [];
  let parsed;
  try {
    parsed = new URL(originalUrl);
  } catch {
    return [{ url: originalUrl, mirror: null }];
  }
  if (parsed.protocol !== "https:") return [{ url: originalUrl, mirror: null }];
  const MAX_CANDIDATES = 3;
  for (const mirror of mirrors) {
    if (out.length >= MAX_CANDIDATES) break;
    if (dead.has(mirror.key)) continue;
    if (!originalUrl.startsWith(mirror.pathPrefix)) continue;
    out.push({ url: mirror.base + originalUrl, mirror });
  }
  return out;
}
function markMirrorDead(key, reason) {
  if (dead.has(key)) return;
  dead.add(key);
  (0, import_plugin_sdk7.log)(`\u955C\u50CF ${key} \u4E0D\u53EF\u7528\uFF0C\u672C\u6B21\u4F1A\u8BDD\u5185\u8DF3\u8FC7\uFF1A${reason}`);
}
async function fetchWithFallback(candidates, read, options = {}) {
  var _a;
  const mirrorTimeout = (_a = options.mirrorTimeoutMs) != null ? _a : DEFAULT_MIRROR_TIMEOUT_MS;
  const errors = [];
  for (const candidate of candidates) {
    const isMirror = candidate.mirror !== null;
    try {
      const parsed = new URL(candidate.url);
      const bytes = await read(candidate.url, isMirror ? mirrorTimeout : 0, agentFor(parsed));
      return { bytes, usedMirror: candidate.mirror };
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      const raw = error instanceof Error ? error.message : String(error);
      const message = raw || code || "\u672A\u77E5\u9519\u8BEF";
      errors.push(`${candidate.mirror ? candidate.mirror.key : "\u539F\u59CB\u6E90"}: ${message}`);
      if (candidate.mirror) markMirrorDead(candidate.mirror.key, message);
    }
  }
  throw new Error(errors.length ? errors.join("\uFF1B") : "\u6CA1\u6709\u53EF\u7528\u7684\u4E0B\u8F7D\u5730\u5740");
}

// src/assetPack.ts
init_overlay();
var ASSET_DIR = "data://assets";
var DEFAULT_REPO = "https://github.com/wxichen/aicode-plugins";
var ASSET_TAG = "pet-assets-v1";
var CONCURRENCY = 3;
var MAX_FILE_BYTES = 4 * 1024 * 1024;
var FILE_TIMEOUT_MS = 6e4;
var MIRROR_TIMEOUT_MS = 8e3;
var catalog = [];
var installed = /* @__PURE__ */ new Set();
var running = false;
var cancelled = false;
var activeRequests = /* @__PURE__ */ new Set();
var CancelledError = class extends Error {
  constructor() {
    super("\u5DF2\u53D6\u6D88");
    this.name = "CancelledError";
  }
};
async function loadAssetState() {
  catalog = normalizeCatalog(CATALOG_JSON);
  installed = new Set(await listInstalled());
}
async function listInstalled() {
  try {
    const result = await (0, import_plugin_sdk8.hostCall)(
      "host.fs.list",
      { path: ASSET_DIR }
    );
    const entries = Array.isArray(result == null ? void 0 : result.entries) ? result.entries : [];
    return entries.filter((item) => !item.isDir && item.name.endsWith(".webm")).map((item) => item.name.slice(0, -5));
  } catch {
    return [];
  }
}
function installedAssets() {
  return [...installed];
}
function baseUrlFor(file) {
  const source = getSettings().assetSource;
  if (source.provider === "custom" && source.baseUrl) {
    return source.baseUrl.replace(/\/+$/, "") + "/" + encodeURIComponent(file);
  }
  return `${DEFAULT_REPO}/releases/download/${ASSET_TAG}/${encodeURIComponent(file)}`;
}
function fetchBytes(url, timeoutMs = 6e4, hops = 0) {
  if (cancelled) return Promise.reject(new CancelledError());
  if (hops > 5) return Promise.reject(new Error("\u91CD\u5B9A\u5411\u6B21\u6570\u8FC7\u591A"));
  return new Promise((resolve, reject) => {
    const request = (0, import_node_https2.get)(
      url,
      // 部分 CDN 对无 UA 的请求会挂起；带上 UA 与 GitHub 行为一致。
      { timeout: timeoutMs, headers: { "User-Agent": "aicode-dsh-pet/1.1 (plugin)" } },
      (response) => {
        var _a;
        activeRequests.delete(request);
        const status = (_a = response.statusCode) != null ? _a : 0;
        const location = response.headers.location;
        if (status >= 300 && status < 400 && location) {
          response.resume();
          resolve(fetchBytes(new URL(location, url).toString(), timeoutMs, hops + 1));
          return;
        }
        if (status !== 200) {
          response.resume();
          reject(new Error("HTTP " + status));
          return;
        }
        const chunks = [];
        let size = 0;
        response.on("data", (chunk) => {
          size += chunk.length;
          if (size > MAX_FILE_BYTES) {
            request.destroy(new Error("\u6587\u4EF6\u8D85\u8FC7 " + MAX_FILE_BYTES + " \u5B57\u8282"));
            return;
          }
          chunks.push(chunk);
        });
        response.on("end", () => resolve(Buffer.concat(chunks)));
        response.on("error", reject);
      }
    );
    activeRequests.add(request);
    request.on("timeout", () => {
      activeRequests.delete(request);
      request.destroy(new Error("\u4E0B\u8F7D\u8D85\u65F6"));
    });
    request.on("error", (error) => {
      activeRequests.delete(request);
      reject(cancelled ? new CancelledError() : error);
    });
    request.on("close", () => activeRequests.delete(request));
  });
}
async function fetchAsset(url) {
  if (cancelled) throw new CancelledError();
  const source = getSettings().assetSource;
  if (source.provider === "custom" || source.mirror === false) {
    return fetchBytes(url);
  }
  const mirrors = await loadMirrors();
  if (cancelled) throw new CancelledError();
  const candidates = buildCandidates(url, mirrors);
  candidates.push({ url, mirror: null });
  const { bytes } = await fetchWithFallback(
    candidates,
    (target, mirrorTimeout) => fetchBytes(target, mirrorTimeout > 0 ? mirrorTimeout : FILE_TIMEOUT_MS),
    { mirrorTimeoutMs: MIRROR_TIMEOUT_MS }
  );
  return bytes;
}
async function downloadOne(entry) {
  if (cancelled) return "cancelled";
  const url = baseUrlFor(entry.asset);
  try {
    const bytes = await fetchAsset(url);
    if (bytes.length === 0) {
      (0, import_plugin_sdk8.log)(`\u4E0B\u8F7D ${entry.name} \u5931\u8D25\uFF1A\u5185\u5BB9\u4E3A\u7A7A`);
      return false;
    }
    if (!(bytes[0] === 26 && bytes[1] === 69 && bytes[2] === 223 && bytes[3] === 163)) {
      (0, import_plugin_sdk8.log)(`\u4E0B\u8F7D ${entry.name} \u5931\u8D25\uFF1A\u4E0D\u662F\u6709\u6548\u7684 webm`);
      return false;
    }
    await (0, import_plugin_sdk8.hostCall)("host.fs.writeBinary", {
      path: `${ASSET_DIR}/${entry.name}.webm`,
      base64: bytes.toString("base64")
    });
    installed.add(entry.name);
    return true;
  } catch (error) {
    if (error instanceof CancelledError || cancelled) return "cancelled";
    (0, import_plugin_sdk8.log)(`\u4E0B\u8F7D ${entry.name} \u5F02\u5E38\uFF1A${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}
var progress = { total: 0, done: 0, ok: 0, failed: 0, current: "" };
function assetStatus() {
  const total = catalog.filter((item) => !item.core).length;
  return {
    running,
    total,
    installed: installed.size,
    missing: total - installed.size,
    progress,
    core: catalog.filter((item) => item.core).length
  };
}
function startDownloadInBackground() {
  if (running) return { ok: true, started: false, message: "\u6B63\u5728\u4E0B\u8F7D\u4E2D" };
  cancelled = false;
  void downloadAssetPack().catch(() => {
  });
  return { ok: true, started: true };
}
function cancelDownload() {
  cancelled = true;
  for (const request of activeRequests) {
    try {
      request.destroy(new CancelledError());
    } catch {
    }
  }
  activeRequests.clear();
}
async function downloadAssetPack() {
  if (running) return { ok: false, code: "BUSY", message: "\u6B63\u5728\u4E0B\u8F7D\u4E2D" };
  if (catalog.length === 0) {
    return { ok: false, code: "NO_CATALOG", message: "\u6CA1\u6709\u7D20\u6750\u6E05\u5355\uFF0C\u65E0\u6CD5\u786E\u5B9A\u8981\u4E0B\u8F7D\u4EC0\u4E48" };
  }
  const pending = catalog.filter((item) => !item.core && !installed.has(item.name));
  if (pending.length === 0) {
    return { ok: true, done: true, message: "\u7D20\u6750\u5DF2\u7ECF\u662F\u5B8C\u6574\u7684" };
  }
  running = true;
  cancelled = false;
  progress = { total: pending.length, done: 0, ok: 0, failed: 0, current: "" };
  await (0, import_plugin_sdk8.hostCall)("host.fs.mkdir", { path: ASSET_DIR }).catch(() => {
  });
  let cursor = 0;
  const worker = async () => {
    for (; ; ) {
      if (cancelled) return;
      const index = cursor;
      cursor += 1;
      const entry = pending[index];
      if (!entry) return;
      progress.current = entry.name;
      const result = await downloadOne(entry);
      if (result === "cancelled" || cancelled) return;
      progress.done += 1;
      if (result) progress.ok += 1;
      else progress.failed += 1;
      await postOverlay({ type: "pet.assetProgress", progress }).catch(() => {
      });
    }
  };
  try {
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, () => worker()));
  } finally {
    running = false;
    progress.current = "";
    await postOverlay({
      type: "pet.assets",
      names: installedAssets(),
      progress,
      cancelled
    }).catch(() => {
    });
  }
  return {
    ok: progress.failed === 0,
    cancelled,
    total: progress.total,
    okCount: progress.ok,
    failed: progress.failed,
    message: cancelled ? "\u5DF2\u53D6\u6D88\uFF0C\u5DF2\u4E0B\u8F7D\u7684\u90E8\u5206\u4F1A\u4FDD\u7559" : progress.failed > 0 ? `${progress.ok} \u4E2A\u6210\u529F\uFF0C${progress.failed} \u4E2A\u5931\u8D25` : "\u5168\u90E8\u4E0B\u8F7D\u5B8C\u6210"
  };
}
async function removeAsset(name) {
  const entry = catalog.find((item) => item.name === name);
  if (!entry) return { ok: false, message: "\u6CA1\u6709\u8FD9\u4E2A\u7D20\u6750" };
  if (entry.core) return { ok: false, message: "\u6838\u5FC3\u7D20\u6750\u968F\u63D2\u4EF6\u5305\u5206\u53D1\uFF0C\u4E0D\u80FD\u5355\u72EC\u5220\u9664" };
  await (0, import_plugin_sdk8.hostCall)("host.fs.delete", { path: `${ASSET_DIR}/${name}.webm` }).catch(() => {
  });
  installed.delete(name);
  return { ok: true };
}

// src/index.ts
registerLoader(loadAssetState);
var catalog2 = null;
function animationCatalog() {
  if (!catalog2) catalog2 = normalizeCatalog(CATALOG_JSON);
  return catalog2;
}
function settingsPayload() {
  return getSettings();
}
function overlayState() {
  return {
    launchError: lastLaunchError() || null,
    overlayOpen: currentOverlayId() !== null
  };
}
async function applyEnabledState(reveal) {
  const settings2 = getSettings();
  if (!settings2.pet.enabled) {
    stopTimers();
    await closeOverlay();
    return { opened: false, closed: true };
  }
  restartTimers();
  if (await aliveOverlayId()) {
    await publishSettings();
    await publishState(state.lastAnimation);
    return { opened: false, closed: false };
  }
  if (!reveal) return { opened: false, closed: false };
  const result = await openPet();
  return { opened: result.ok, closed: false };
}
async function say(text, animation) {
  const settings2 = getSettings();
  await load();
  if (!currentOverlayId()) {
    const opened = await openPet();
    if (!opened.ok) throw new Error(opened.message || opened.code || "\u684C\u5BA0\u6D6E\u5C42\u4E0D\u53EF\u7528");
  }
  await publishState(animation != null ? animation : null);
  void settings2;
  void text;
}
async function interact(kind) {
  const spec = INTERACTIONS[kind];
  if (!spec) throw new Error(`\u672A\u77E5\u4E92\u52A8\uFF1A${kind}`);
  await load();
  if (state.sleeping) throw new Error("\u684C\u5BA0\u6B63\u5728\u7761\u89C9\uFF0C\u8BF7\u5148\u53EB\u9192\u5B83");
  if (!currentOverlayId()) {
    const opened = await openPet();
    if (!opened.ok) throw new Error(opened.message || opened.code || "\u684C\u5BA0\u6D6E\u5C42\u4E0D\u53EF\u7528");
  }
  const line = await sayLine(spec.kind, state.mood);
  const mood = applyMood(spec.moodDelta);
  await publishState(spec.animation);
  touchActivity();
  return { ok: true, mood, text: line.text, source: line.source };
}
async function playNamed(animation) {
  await load();
  if (state.sleeping) throw new Error("\u684C\u5BA0\u6B63\u5728\u7761\u89C9\uFF0C\u8BF7\u5148\u53EB\u9192\u5B83");
  if (!currentOverlayId()) {
    const opened = await openPet();
    if (!opened.ok) throw new Error(opened.message || opened.code || "\u684C\u5BA0\u6D6E\u5C42\u4E0D\u53EF\u7528");
  }
  const items = animationCatalog();
  const known = items.length === 0 || Boolean(findEntry(items, animation));
  if (!known) throw new Error(`\u6CA1\u6709\u53EB\u300C${animation}\u300D\u7684\u52A8\u753B`);
  await publishState(animation);
}
var handlers = {
  /* ------------------------------------------------------------ 生命周期 */
  "hooks.boot": async () => {
    await load();
    animationCatalog();
    const result = await startAutomatically();
    return { ok: true, overlay: currentOverlayId(), error: result.code };
  },
  "hooks.enabled": async () => {
    await load();
    await startAutomatically();
    return { ok: true };
  },
  "hooks.disabled": async () => {
    await shutdown();
    return { ok: true };
  },
  "hooks.runStarted": async () => {
    await load();
    state.runActive = true;
    state.toolsActive = 0;
    if (!currentOverlayId()) return { ok: true };
    if (getSettings().workStatusEnabled) {
      await publishState("\u5DE5\u4F5C\u72B6\u6001-\u601D\u8003\u5192\u6CE1");
    }
    return { ok: true };
  },
  "hooks.toolStarted": async () => {
    await load();
    state.runActive = true;
    state.toolsActive += 1;
    costWorkMood(1);
    if (!currentOverlayId()) return { ok: true };
    if (!getSettings().workStatusEnabled) return { ok: true };
    const animation = state.toolsActive > 1 ? "\u5DE5\u4F5C\u72B6\u6001-\u5FD9\u788C\u70B9\u6309" : "\u5DE5\u4F5C\u72B6\u6001-\u6E05\u70B9\u5F52\u6863";
    await publishState(animation);
    return { ok: true };
  },
  "hooks.toolFinished": async (args) => {
    await load();
    state.toolsActive = Math.max(0, state.toolsActive - 1);
    if (!currentOverlayId() || !getSettings().workStatusEnabled) return { ok: true };
    if (readString(args, "status") === "error") {
      await publishState("\u5DE5\u4F5C\u72B6\u6001-\u5782\u5934\u53F9\u6C14\u5192\u6C57");
    }
    return { ok: true };
  },
  "hooks.runFinished": async (args) => {
    await load();
    state.runActive = false;
    state.toolsActive = 0;
    const status = readString(args, "status", "success");
    const succeeded = status === "success";
    const settings2 = getSettings();
    if (currentOverlayId() && settings2.workStatusEnabled) {
      applyMood(succeeded ? 6 : -4);
      const line = await speakLine(succeeded ? "success" : "error", state.mood);
      await publishState(succeeded ? "\u5DE5\u4F5C\u72B6\u6001-\u96C0\u8DC3\u5E86\u795D" : "\u5DE5\u4F5C\u72B6\u6001-\u5782\u5934\u53F9\u6C14\u5192\u6C57");
      void sayAloudSafe(line.text);
    }
    if (succeeded ? settings2.notifyOnRunFinished : settings2.notifyOnToolError) {
      await notify(
        `${settings2.petName} \xB7 ${succeeded ? "\u4EFB\u52A1\u5B8C\u6210" : "\u4EFB\u52A1\u7ED3\u675F"}`,
        succeeded ? "\u8FD9\u4E00\u8F6E\u5DF2\u7ECF\u8DD1\u5B8C\u5566\uFF0C\u53EF\u4EE5\u6765\u770B\u770B\u7ED3\u679C\u3002" : `\u8FD9\u4E00\u8F6E\u72B6\u6001\uFF1A${status}`
      );
    }
    return { ok: true };
  },
  /* ------------------------------------------------------------ 浮层消息 */
  "overlay.message": async (args) => {
    await load();
    const payload = args.payload && typeof args.payload === "object" ? args.payload : {};
    const type = typeof payload.type === "string" ? payload.type : "";
    switch (type) {
      case "pet.pong": {
        notifyPong();
        return { ok: true };
      }
      case "pet.diag": {
        (0, import_plugin_sdk9.log)(
          `[diag] ${readString(payload, "tag")} | size=${readNumber2(payload, "size", -1)} area=${readNumber2(payload, "areaPercent", -1)} target=${readNumber2(payload, "targetW", -1)}x${readNumber2(payload, "targetH", -1)} canvas=${readNumber2(payload, "canvasW", -1)}x${readNumber2(payload, "canvasH", -1)} css=${readNumber2(payload, "cssW", -1)}x${readNumber2(payload, "cssH", -1)} dpr=${readNumber2(payload, "deviceDpr", -1)} loaded=${isLoaded()}`
        );
        return { ok: true };
      }
      case "pet.ready": {
        await publishSettings();
        await postOverlay({ type: "pet.assets", names: installedAssets() });
        await publishState(state.lastAnimation);
        return { ok: true };
      }
      case "pet.tap": {
        touchActivity();
        applyMood(1);
        if (state.sleeping) {
          await publishState("\u539F\u5730\u5C0F\u61A9\u6C89\u7720");
        }
        return { ok: true };
      }
      case "pet.interact": {
        try {
          return await interact(readString(payload, "kind", "headpat"));
        } catch (error) {
          return { ok: false, message: errorMessage(error) };
        }
      }
      case "pet.toggleSleep": {
        touchActivity();
        return setSleeping(!state.sleeping);
      }
      case "pet.say": {
        await say(readString(payload, "text", "\u55EF\uFF1F"));
        return { ok: true };
      }
      case "pet.play": {
        await say("", readString(payload, "name"));
        return { ok: true };
      }
      case "pet.hide": {
        await updateSettings({ ...getSettings(), pet: { ...getSettings().pet, enabled: false } });
        stopTimers();
        await closeOverlay();
        return { ok: true };
      }
      case "pet.saveSize": {
        const size = readNumber2(payload, "size", getSettings().pet.size);
        await updateSettings({ ...getSettings(), pet: { ...getSettings().pet, size } });
        return { ok: true };
      }
      case "pet.openSettings": {
        await (0, import_plugin_sdk9.hostCall)("host.tip", {
          title: "\u684C\u5BA0\u8BBE\u7F6E",
          text: "\u5728\u300C\u8BBE\u7F6E \u2192 \u63D2\u4EF6 \u2192 AiCode \u684C\u5BA0 \u2192 \u63D2\u4EF6\u914D\u7F6E\u300D\u91CC\u8C03\u6574\u5916\u89C2\u3001\u52A8\u4F5C\u4E0E\u8BED\u97F3\u3002"
        }).catch(() => {
        });
        return { ok: true };
      }
      case "asset.request": {
        const name = readString(payload, "name");
        return pushAsset(name);
      }
      case "asset.chunk": {
        await pushAssetChunk(readString(payload, "name"), readNumber2(payload, "index", 0));
        return { ok: true };
      }
      case "asset.download": {
        return downloadAssetPack();
      }
      case "pet.refresh": {
        await publishSettings();
        await publishState(state.lastAnimation);
        return { ok: true };
      }
      default:
        return { ok: true };
    }
  },
  /* ------------------------------------------------------------ 设置与状态 */
  "ui.settings.get": async () => {
    await load();
    return { settings: settingsPayload(), ready: isLoaded(), ...overlayState() };
  },
  "ui.settings.save": async (args) => {
    await load();
    await updateSettings(args.settings);
    const after = getSettings();
    const result = await applyEnabledState(after.pet.enabled);
    await publishSettings();
    return { settings: after, ...overlayState(), ...result };
  },
  "ui.settings.reset": async () => {
    await load();
    await updateSettings(DEFAULT_SETTINGS);
    const result = await applyEnabledState(DEFAULT_SETTINGS.pet.enabled);
    await publishSettings();
    return { settings: getSettings(), ...overlayState(), ...result };
  },
  "ui.pet.state": async () => {
    await load();
    if (getSettings().pet.enabled && !await aliveOverlayId()) {
      await openPet().catch(() => null);
    }
    return {
      settings: getSettings(),
      state,
      assets: installedAssets(),
      ...overlayState()
    };
  },
  "ui.pet.open": async () => openPet(),
  "ui.pet.show": async () => {
    await load();
    await updateSettings({ ...getSettings(), pet: { ...getSettings().pet, enabled: true } });
    const result = await applyEnabledState(true);
    return { settings: getSettings(), ...overlayState(), ...result };
  },
  "ui.pet.hide": async () => {
    await load();
    await updateSettings({ ...getSettings(), pet: { ...getSettings().pet, enabled: false } });
    stopTimers();
    await closeOverlay();
    return { settings: getSettings(), overlayOpen: false };
  },
  "ui.pet.say": async () => {
    await load();
    const line = await sayLine("greet", state.mood);
    await say(line.text);
    return { ok: true, text: line.text, source: line.source };
  },
  "ui.pet.play": async (args) => {
    await playNamed(readString(args, "animation"));
    return { ok: true };
  },
  "ui.pet.interact": async (args) => interact(readString(args, "kind")),
  "ui.pet.animations": async () => {
    await load();
    const items = animationCatalog();
    const installed2 = new Set(installedAssets());
    return {
      items: items.map((item) => ({
        name: item.name,
        cat: item.cat,
        core: item.core,
        noMirror: item.noMirror,
        bytes: item.bytes,
        available: item.core || installed2.has(item.name)
      }))
    };
  },
  "ui.pet.deleteAsset": async (args) => {
    await load();
    const name = readString(args, "name");
    return removeAsset(name);
  },
  /* ------------------------------------------------------------ 素材包 */
  "ui.assets.status": async () => {
    await load();
    return assetStatus();
  },
  "ui.assets.downloaded": async () => {
    await load();
    return { names: installedAssets() };
  },
  // 后台启动：设置页的取消按钮要在下载过程中立即可用。
  "ui.assets.download": async () => startDownloadInBackground(),
  "ui.assets.cancel": async () => {
    cancelDownload();
    return { ok: true };
  },
  /* ------------------------------------------------------------ 语音 */
  "ui.voice.options": async () => listVoiceOptions(),
  "ui.tts.presets": async () => listTtsPresets(),
  "ui.tts.state": async () => {
    await load();
    return { tts: getSettings().voice.tts, hasKey: await ttsKeyPresent() };
  },
  "ui.tts.saveKey": async (args) => {
    await load();
    await saveTtsKey(readString(args, "apiKey"));
    const hasKey = await ttsKeyPresent();
    const settings2 = getSettings();
    await updateSettings({
      ...settings2,
      voice: { ...settings2.voice, tts: { ...settings2.voice.tts, hasKey } }
    });
    return { hasKey };
  },
  "ui.tts.probe": async (args) => {
    await load();
    const current = getSettings().voice.tts;
    const baseUrl = readString(args, "baseUrl") || current.baseUrl;
    const protocol = readString(args, "provider", current.provider) === "gemini" ? "gemini" : "openai";
    return probeTtsEndpoint(baseUrl, protocol);
  },
  "ui.tts.preview": async (args) => {
    await load();
    const text = readString(args, "text") || "\u4F60\u597D\u5440\uFF0C\u6211\u662F" + getSettings().petName + "\u3002";
    try {
      const audio = await synthesize(getSettings(), text);
      if (!audio) return { ok: false, reason: "TTS \u672A\u914D\u7F6E\u6216\u7F3A\u5C11\u5BC6\u94A5" };
      if (!currentOverlayId()) {
        const opened = await openPet();
        if (!opened.ok) return { ok: false, reason: opened.message || opened.code || "\u6D6E\u5C42\u4E0D\u53EF\u7528" };
      }
      await postOverlay({ type: "pet.speech", audio });
      return { ok: true, durationHintMs: audio.durationHintMs };
    } catch (error) {
      return { ok: false, reason: errorMessage(error) };
    }
  },
  /* ------------------------------------------------------------ AI 工具 */
  "tools.say": async (args) => {
    const text = readString(args, "text");
    if (!text) throw new Error("text \u4E0D\u80FD\u4E3A\u7A7A");
    await say(text.slice(0, 240), readString(args, "animation") || null);
    return { ok: true, text, pet: getSettings().petName };
  },
  "tools.listAnimations": async (args) => {
    await load();
    const items = animationCatalog();
    const installed2 = new Set(installedAssets());
    const category = readString(args, "category");
    const rows = items.filter((item) => !category || item.cat === category).map((item) => ({
      name: item.name,
      category: item.cat,
      available: item.core || installed2.has(item.name)
    }));
    return { total: rows.length, animations: rows };
  },
  "tools.play": async (args) => {
    const animation = readString(args, "animation");
    if (!animation) throw new Error("animation \u4E0D\u80FD\u4E3A\u7A7A");
    await playNamed(animation);
    return { ok: true, animation };
  },
  "tools.sleep": async (args) => {
    await load();
    const action = readString(args, "action", "toggle");
    return setSleeping(action === "sleep" ? true : action === "wake" ? false : !state.sleeping);
  },
  "tools.interact": async (args) => interact(readString(args, "kind", "headpat")),
  "ui.debug.catalog": async () => {
    const items = animationCatalog();
    return { count: items.length, sample: items.slice(0, 5) };
  }
};
async function sayAloudSafe(text) {
  try {
    const { speakAloud: speakAloud2 } = await Promise.resolve().then(() => (init_speech(), speech_exports));
    await speakAloud2(text);
  } catch (error) {
    (0, import_plugin_sdk9.log)("\u6717\u8BFB\u5931\u8D25\uFF1A" + errorMessage(error));
  }
}
(0, import_plugin_sdk9.definePlugin)({ handlers });
