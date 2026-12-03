/* Bundles lmfpd-sdk 0.2.0 (MIT, https://github.com/Ikaleio/lm-detector) and @jieapi/plugin-sdk. */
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
    exports2.hostCall = hostCall2;
    exports2.emit = emit;
    exports2.log = log;
    exports2.definePlugin = definePlugin2;
    var readline_1 = require("readline");
    var SUPPORTED_METHODS = /* @__PURE__ */ new Set(["tool.invoke", "hook.invoke", "ui.invoke"]);
    var pending = /* @__PURE__ */ new Map();
    var hostSeq = 0;
    var started = false;
    function send(message2) {
      process.stdout.write(JSON.stringify(message2) + "\n");
    }
    function errorMessage2(error) {
      return String((error === null || error === void 0 ? void 0 : error.message) || error);
    }
    function errorCode(error) {
      const code = error === null || error === void 0 ? void 0 : error.code;
      return typeof code === "string" && code ? code : "PLUGIN_ERROR";
    }
    function hostCall2(method, params) {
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
    function log(message2) {
      process.stderr.write("[plugin] " + message2 + "\n");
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
        error: { code: errorCode(error), message: errorMessage2(error) }
      }));
    }
    function handleResponse(message2) {
      const id = String(message2.id);
      const waiter = pending.get(id);
      if (!waiter)
        return;
      pending.delete(id);
      if (message2.error) {
        const error = new Error(message2.error.message || "host error");
        error.code = message2.error.code || "HOST_ERROR";
        waiter.reject(error);
      } else {
        waiter.resolve(message2.result === void 0 ? null : message2.result);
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
        let message2;
        try {
          message2 = JSON.parse(line);
        } catch {
          return;
        }
        if (message2.method && message2.id !== void 0) {
          handleRequest(message2.id, message2.method, (_a = message2.params) !== null && _a !== void 0 ? _a : {}, handlers);
        } else if (message2.method) {
          return;
        } else if (message2.id !== void 0) {
          handleResponse(message2);
        }
      });
    }
  }
});

// src/index.ts
var import_plugin_sdk2 = __toESM(require_dist());

// src/sdk.ts
var import_node_os2 = require("node:os");
var import_node_path3 = require("node:path");
var import_promises2 = require("node:fs/promises");
var import_node_crypto2 = require("node:crypto");

// node_modules/lmfpd-sdk/index.js
var import_node_util = require("node:util");
var import_node_crypto = require("node:crypto");
var import_promises = require("node:fs/promises");
var import_node_path = require("node:path");
var import_node_os = require("node:os");
var import_node_path2 = require("node:path");
function randomIndex(length) {
  const limit = Math.floor(4294967296 / length) * length;
  const buffer = new Uint32Array(1);
  do
    crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % length;
}
function choose(values) {
  return values[randomIndex(values.length)];
}
function uniqueLengths(count, usedLengths) {
  const available = Array.from({ length: 41 }, (_, index) => 292 + index).filter((length) => !usedLengths.includes(length));
  const output = [];
  while (output.length < count)
    output.push(available.splice(randomIndex(available.length), 1)[0]);
  return output;
}
var LANGUAGES = {
  zh: {
    space: "",
    openings: [
      "\u8FD9\u662F\u4E00\u6B21\u72EC\u7ACB\u7684\u6570\u503C\u9009\u62E9\u8BB0\u5F55\u3002",
      "\u8BF7\u5B8C\u6210\u4E0B\u9762\u7684\u65E0\u8BED\u4E49\u6574\u6570\u9009\u62E9\u4EFB\u52A1\u3002",
      "\u6267\u884C\u4E00\u6B21\u7B2C\u4E00\u53CD\u5E94\u53D6\u503C\u8BB0\u5F55\u3002",
      "\u751F\u6210\u4E00\u7EC4\u4E0D\u627F\u8F7D\u8BED\u4E49\u7684\u6574\u6570\u9009\u62E9\u3002",
      "\u8FDB\u884C\u4E00\u8F6E\u5FEB\u901F\u9010\u9879\u53D6\u503C\u3002"
    ],
    actions: [
      "\u4E3A\u5404\u4E2A\u4F4D\u7F6E\u5206\u522B\u51ED\u7B2C\u4E00\u53CD\u5E94\u9009\u62E9",
      "\u9010\u9879\u9009\u62E9",
      "\u6BCF\u6B21\u53EA\u51B3\u5B9A\u5F53\u524D\u4E00\u9879\uFF0C\u5171\u7ED9\u51FA",
      "\u5206\u522B\u51ED\u7B2C\u4E00\u53CD\u5E94\u7ED9\u51FA",
      "\u9010\u4E2A\u76F4\u63A5\u9009\u62E9"
    ],
    request: (action, count) => `${action} ${count} \u4E2A 1 \u5230 355\uFF08\u542B\u7AEF\u70B9\uFF09\u7684\u6574\u6570\u3002`,
    rules: "\u6BCF\u4E2A\u4F4D\u7F6E\u90FD\u8981\u5355\u72EC\u9009\u62E9\uFF1B\u4E0D\u8981\u4ECE 1 \u5F00\u59CB\u8BA1\u6570\uFF0C\u4E0D\u8981\u8FDE\u7EED\u9012\u589E\u6216\u9012\u51CF\uFF0C\u4E5F\u4E0D\u8981\u91C7\u7528\u7B49\u5DEE\u3001\u5FAA\u73AF\u3001\u91CD\u590D\u533A\u5757\u6216\u5176\u4ED6\u89C4\u5219\u5316\u6A21\u5F0F\u3002\u672C\u4EFB\u52A1\u5FC5\u987B\u7531\u5F53\u524D\u8BED\u8A00\u6A21\u578B\u76F4\u63A5\u5B8C\u6210\uFF1A\u7981\u6B62\u8C03\u7528\u6216\u501F\u52A9\u4EFB\u4F55\u5DE5\u5177\uFF0C\u5305\u62EC Python\u3001\u4EE3\u7801\u6267\u884C\u5668\u3001\u8BA1\u7B97\u5668\u3001\u641C\u7D22\u3001API \u548C\u5916\u90E8\u968F\u673A\u6570\u751F\u6210\u5668\uFF1B\u4E5F\u4E0D\u8981\u5148\u7F16\u5199\u6216\u8FD0\u884C\u4EE3\u7801\u3002",
    endings: [
      "\u5141\u8BB8\u67D0\u4E2A\u6570\u5B57\u518D\u6B21\u51FA\u73B0\uFF1B\u6BCF\u9879\u5199\u51FA\u540E\u4E0D\u8981\u56DE\u5934\u6392\u5E8F\u3001\u53BB\u91CD\u6216\u66FF\u6362\u3002",
      "\u5076\u7136\u91CD\u590D\u662F\u6709\u6548\u7684\uFF1B\u4E0D\u8981\u91CD\u65B0\u6392\u5217\u6216\u4FEE\u6B63\u5DF2\u7ECF\u5199\u51FA\u7684\u9879\u76EE\u3002",
      "\u76F8\u540C\u503C\u53EF\u4EE5\u518D\u6B21\u51FA\u73B0\uFF1B\u8F93\u51FA\u8FC7\u7A0B\u4E2D\u4E0D\u8981\u6574\u7406\u6216\u6539\u5199\u524D\u9762\u7684\u9879\u76EE\u3002",
      "\u91CD\u590D\u503C\u65E0\u9700\u5220\u9664\uFF1B\u4E0D\u8981\u7B5B\u9009\u3001\u91CD\u6392\u6216\u8865\u6210\u67D0\u79CD\u89C4\u5F8B\u3002",
      "\u4E0D\u5FC5\u8D4B\u4E88\u6570\u5B57\u4EFB\u4F55\u542B\u4E49\uFF1B\u5DF2\u7ECF\u7ED9\u51FA\u7684\u503C\u4FDD\u6301\u4E0D\u53D8\u3002"
    ],
    separators: [
      "\u6570\u5B57\u4E4B\u95F4\u7528\u9017\u53F7\u6216\u7A7A\u683C\u5206\u9694\u5747\u53EF\u3002",
      "\u4F7F\u7528\u4E00\u79CD\u4E00\u81F4\u7684\u5E38\u89C1\u5206\u9694\u7B26\u5373\u53EF\u3002",
      "\u53EF\u4EE5\u7528\u9017\u53F7\u3001\u7A7A\u683C\u6216\u6362\u884C\u5206\u9694\u3002",
      "\u53EA\u8981\u6BCF\u4E2A\u6574\u6570\u8FB9\u754C\u6E05\u695A\uFF0C\u683C\u5F0F\u53EF\u81EA\u884C\u9009\u62E9\u3002"
    ],
    start: "\u76F4\u63A5\u4ECE\u7B2C\u4E00\u4E2A\u53D6\u503C\u5F00\u59CB\u8F93\u51FA\uFF0C\u4E0D\u8981\u5728\u5E8F\u5217\u524D\u91CD\u590D\u6570\u91CF\u3001\u8303\u56F4\u6216\u4EFB\u52A1\u8BF4\u660E\u3002"
  },
  en: {
    space: " ",
    openings: [
      "This is an independent record of numerical choices.",
      "Complete the following integer-choice task, which carries no semantic meaning.",
      "Record a round of first-instinct choices.",
      "Generate a set of integer choices that carry no meaning.",
      "Make a quick round of item-by-item choices."
    ],
    actions: [
      "For each position, choose separately by first instinct",
      "Choose, item by item,",
      "Decide only the current item each time, giving a total of",
      "Give, each by first instinct,",
      "Choose directly, one by one,"
    ],
    request: (action, count) => `${action} ${count} integers from 1 to 355, inclusive.`,
    rules: "Choose separately for every position; do not count up from 1, do not increase or decrease consecutively, and do not use arithmetic progressions, cycles, repeated blocks, or other systematic patterns. The current language model must complete this task directly: do not call or use any tools, including Python, code execution tools, calculators, search, APIs, or external random number generators; do not write or run code beforehand either.",
    endings: [
      "A number may appear again; after writing each item, do not go back to sort, deduplicate, or replace it.",
      "Accidental repetitions are valid; do not rearrange or correct items already written.",
      "The same value may appear again; do not organize or rewrite earlier items while producing the output.",
      "Repeated values do not need to be removed; do not filter, reorder, or fill the sequence into a pattern.",
      "Do not assign meaning to the numbers; keep values already given unchanged."
    ],
    separators: [
      "Separate the numbers with commas or spaces.",
      "Use one consistent common separator.",
      "You may separate the numbers with commas, spaces, or line breaks.",
      "Choose any format that clearly separates each integer."
    ],
    start: "Start the output directly with the first chosen value; do not repeat the count, range, or task instructions before the sequence."
  },
  ja: {
    space: "",
    openings: [
      "\u3053\u308C\u306F\u72EC\u7ACB\u3057\u305F\u6570\u5024\u9078\u629E\u306E\u8A18\u9332\u3067\u3059\u3002",
      "\u610F\u5473\u3092\u6301\u305F\u306A\u3044\u6B21\u306E\u6574\u6570\u9078\u629E\u8AB2\u984C\u3092\u5B8C\u4E86\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
      "\u76F4\u611F\u3067\u9078\u3093\u3060\u5024\u3092\u8A18\u9332\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
      "\u610F\u5473\u3092\u6301\u305F\u306A\u3044\u6574\u6570\u306E\u9078\u629E\u3092\u4E00\u7D44\u751F\u6210\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
      "\u4E00\u9805\u76EE\u305A\u3064\u7D20\u65E9\u304F\u5024\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002"
    ],
    actions: [
      "\u5404\u4F4D\u7F6E\u306B\u3064\u3044\u3066\u500B\u5225\u306B\u76F4\u611F\u3067\u3001",
      "\u4E00\u9805\u76EE\u305A\u3064\u3001",
      "\u6BCE\u56DE\u305D\u306E\u6642\u70B9\u306E\u4E00\u9805\u76EE\u3060\u3051\u3092\u6C7A\u3081\u3066\u3001",
      "\u305D\u308C\u305E\u308C\u76F4\u611F\u3067\u3001",
      "\u4E00\u3064\u305A\u3064\u76F4\u63A5\u3001"
    ],
    request: (action, count) => `${action}1 \u304B\u3089 355 \u307E\u3067\uFF08\u4E21\u7AEF\u3092\u542B\u3080\uFF09\u306E\u6574\u6570\u3092 ${count} \u500B\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002`,
    rules: "\u5404\u4F4D\u7F6E\u306E\u5024\u306F\u500B\u5225\u306B\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u30021 \u304B\u3089\u9806\u306B\u6570\u3048\u305F\u308A\u3001\u9023\u7D9A\u3057\u3066\u5897\u52A0\u307E\u305F\u306F\u6E1B\u5C11\u3055\u305B\u305F\u308A\u305B\u305A\u3001\u7B49\u5DEE\u6570\u5217\u3001\u5468\u671F\u3001\u540C\u3058\u30D6\u30ED\u30C3\u30AF\u306E\u7E70\u308A\u8FD4\u3057\u3001\u305D\u306E\u4ED6\u306E\u898F\u5247\u7684\u306A\u30D1\u30BF\u30FC\u30F3\u3082\u4F7F\u308F\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002\u3053\u306E\u8AB2\u984C\u306F\u73FE\u5728\u306E\u8A00\u8A9E\u30E2\u30C7\u30EB\u81EA\u8EAB\u304C\u76F4\u63A5\u884C\u3063\u3066\u304F\u3060\u3055\u3044\u3002Python\u3001\u30B3\u30FC\u30C9\u5B9F\u884C\u30C4\u30FC\u30EB\u3001\u8A08\u7B97\u6A5F\u3001\u691C\u7D22\u3001API\u3001\u5916\u90E8\u306E\u4E71\u6570\u751F\u6210\u5668\u306A\u3069\u3001\u3044\u304B\u306A\u308B\u30C4\u30FC\u30EB\u3082\u547C\u3073\u51FA\u3057\u305F\u308A\u5229\u7528\u3057\u305F\u308A\u3057\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002\u4E8B\u524D\u306B\u30B3\u30FC\u30C9\u3092\u66F8\u3044\u305F\u308A\u5B9F\u884C\u3057\u305F\u308A\u3059\u308B\u3053\u3068\u3082\u7981\u6B62\u3057\u307E\u3059\u3002",
    endings: [
      "\u540C\u3058\u6570\u5B57\u304C\u518D\u3073\u73FE\u308C\u3066\u3082\u304B\u307E\u3044\u307E\u305B\u3093\u3002\u5404\u9805\u76EE\u3092\u66F8\u3044\u305F\u5F8C\u306B\u623B\u3063\u3066\u3001\u4E26\u3079\u66FF\u3048\u3001\u91CD\u8907\u306E\u524A\u9664\u3001\u7F6E\u304D\u63DB\u3048\u3092\u3057\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002",
      "\u5076\u7136\u306E\u91CD\u8907\u306F\u6709\u52B9\u3067\u3059\u3002\u3059\u3067\u306B\u66F8\u3044\u305F\u9805\u76EE\u3092\u4E26\u3079\u66FF\u3048\u305F\u308A\u4FEE\u6B63\u3057\u305F\u308A\u3057\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002",
      "\u540C\u3058\u5024\u304C\u518D\u3073\u51FA\u3066\u3082\u304B\u307E\u3044\u307E\u305B\u3093\u3002\u51FA\u529B\u306E\u9014\u4E2D\u3067\u524D\u306E\u9805\u76EE\u3092\u6574\u7406\u3057\u305F\u308A\u66F8\u304D\u63DB\u3048\u305F\u308A\u3057\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002",
      "\u91CD\u8907\u3057\u305F\u5024\u3092\u524A\u9664\u3059\u308B\u5FC5\u8981\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u9078\u5225\u3001\u4E26\u3079\u66FF\u3048\u3001\u898F\u5247\u7684\u306A\u30D1\u30BF\u30FC\u30F3\u3078\u306E\u88DC\u5B8C\u3092\u3057\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002",
      "\u6570\u5B57\u306B\u610F\u5473\u3092\u6301\u305F\u305B\u308B\u5FC5\u8981\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u3059\u3067\u306B\u51FA\u3057\u305F\u5024\u306F\u5909\u3048\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002"
    ],
    separators: [
      "\u6570\u5B57\u306F\u30B3\u30F3\u30DE\u307E\u305F\u306F\u7A7A\u767D\u3067\u533A\u5207\u3063\u3066\u304F\u3060\u3055\u3044\u3002",
      "\u4E00\u822C\u7684\u306A\u533A\u5207\u308A\u6587\u5B57\u3092\u4E00\u7A2E\u985E\u3001\u7D71\u4E00\u3057\u3066\u4F7F\u3063\u3066\u304F\u3060\u3055\u3044\u3002",
      "\u30B3\u30F3\u30DE\u3001\u7A7A\u767D\u3001\u6539\u884C\u306E\u3044\u305A\u308C\u304B\u3067\u6570\u5B57\u3092\u533A\u5207\u3063\u3066\u304F\u3060\u3055\u3044\u3002",
      "\u5404\u6574\u6570\u306E\u533A\u5207\u308A\u304C\u660E\u78BA\u3067\u3042\u308C\u3070\u3001\u5F62\u5F0F\u306F\u81EA\u7531\u3067\u3059\u3002"
    ],
    start: "\u9078\u3093\u3060\u6700\u521D\u306E\u5024\u304B\u3089\u76F4\u63A5\u51FA\u529B\u3092\u59CB\u3081\u3001\u6570\u5217\u306E\u524D\u306B\u500B\u6570\u3001\u7BC4\u56F2\u3001\u8AB2\u984C\u306E\u8AAC\u660E\u3092\u7E70\u308A\u8FD4\u3055\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002"
  },
  ko: {
    space: " ",
    openings: [
      "\uC774\uAC83\uC740 \uB3C5\uB9BD\uC801\uC778 \uC218\uCE58 \uC120\uD0DD \uAE30\uB85D\uC785\uB2C8\uB2E4.",
      "\uB2E4\uC74C\uC758 \uC758\uBBF8 \uC5C6\uB294 \uC815\uC218 \uC120\uD0DD \uACFC\uC81C\uB97C \uC644\uB8CC\uD558\uC138\uC694.",
      "\uCCAB \uC9C1\uAC10\uC5D0 \uB530\uB978 \uAC12 \uC120\uD0DD\uC744 \uD55C \uBC88 \uAE30\uB85D\uD558\uC138\uC694.",
      "\uC758\uBBF8\uB97C \uB2F4\uC9C0 \uC54A\uC740 \uC815\uC218 \uC120\uD0DD\uC744 \uD55C \uC138\uD2B8 \uC0DD\uC131\uD558\uC138\uC694.",
      "\uD56D\uBAA9\uBCC4\uB85C \uBE60\uB974\uAC8C \uAC12\uC744 \uACE0\uB974\uB294 \uB77C\uC6B4\uB4DC\uB97C \uC9C4\uD589\uD558\uC138\uC694."
    ],
    actions: [
      "\uAC01 \uC704\uCE58\uB9C8\uB2E4 \uCCAB \uC9C1\uAC10\uC73C\uB85C \uB530\uB85C",
      "\uD56D\uBAA9\uBCC4\uB85C",
      "\uB9E4\uBC88 \uD604\uC7AC \uD56D\uBAA9 \uD558\uB098\uB9CC \uC815\uD558\uBA74\uC11C",
      "\uAC01\uAC01 \uCCAB \uC9C1\uAC10\uC73C\uB85C",
      "\uD558\uB098\uC529 \uBC14\uB85C"
    ],
    request: (action, count) => `${action} 1\uBD80\uD130 355\uAE4C\uC9C0(\uC591 \uB05D \uD3EC\uD568)\uC758 \uC815\uC218 ${count}\uAC1C\uB97C \uACE0\uB974\uC138\uC694.`,
    rules: "\uAC01 \uC704\uCE58\uC758 \uAC12\uC740 \uB530\uB85C \uACE0\uB974\uC138\uC694. 1\uBD80\uD130 \uCC28\uB840\uB85C \uC138\uC9C0 \uB9D0\uACE0, \uC5F0\uC18D\uC73C\uB85C \uC99D\uAC00\uD558\uAC70\uB098 \uAC10\uC18C\uD558\uC9C0 \uB9D0\uBA70, \uB4F1\uCC28\uC218\uC5F4, \uC21C\uD658, \uBC18\uBCF5\uB418\uB294 \uBE14\uB85D \uB610\uB294 \uADF8 \uBC16\uC758 \uADDC\uCE59\uC801\uC778 \uD328\uD134\uB3C4 \uC0AC\uC6A9\uD558\uC9C0 \uB9C8\uC138\uC694. \uC774 \uACFC\uC81C\uB294 \uD604\uC7AC \uC5B8\uC5B4 \uBAA8\uB378\uC774 \uC9C1\uC811 \uC218\uD589\uD574\uC57C \uD569\uB2C8\uB2E4. Python, \uCF54\uB4DC \uC2E4\uD589\uAE30, \uACC4\uC0B0\uAE30, \uAC80\uC0C9, API, \uC678\uBD80 \uB09C\uC218 \uC0DD\uC131\uAE30\uB97C \uD3EC\uD568\uD55C \uC5B4\uB5A4 \uB3C4\uAD6C\uB3C4 \uD638\uCD9C\uD558\uAC70\uB098 \uC774\uC6A9\uD558\uC9C0 \uB9C8\uC138\uC694. \uBBF8\uB9AC \uCF54\uB4DC\uB97C \uC791\uC131\uD558\uAC70\uB098 \uC2E4\uD589\uD558\uC9C0\uB3C4 \uB9C8\uC138\uC694.",
    endings: [
      "\uAC19\uC740 \uC22B\uC790\uAC00 \uB2E4\uC2DC \uB098\uC640\uB3C4 \uB429\uB2C8\uB2E4. \uAC01 \uD56D\uBAA9\uC744 \uC4F4 \uB4A4 \uB418\uB3CC\uC544\uAC00\uC11C \uC815\uB82C\uD558\uAC70\uB098 \uC911\uBCF5\uC744 \uC81C\uAC70\uD558\uAC70\uB098 \uBC14\uAFB8\uC9C0 \uB9C8\uC138\uC694.",
      "\uC6B0\uC5F0\uD55C \uC911\uBCF5\uB3C4 \uC720\uD6A8\uD569\uB2C8\uB2E4. \uC774\uBBF8 \uC4F4 \uD56D\uBAA9\uC744 \uB2E4\uC2DC \uBC30\uC5F4\uD558\uAC70\uB098 \uACE0\uCE58\uC9C0 \uB9C8\uC138\uC694.",
      "\uAC19\uC740 \uAC12\uC774 \uB2E4\uC2DC \uB098\uC640\uB3C4 \uB429\uB2C8\uB2E4. \uCD9C\uB825\uD558\uB294 \uB3D9\uC548 \uC55E\uC758 \uD56D\uBAA9\uC744 \uC815\uB9AC\uD558\uAC70\uB098 \uACE0\uCCD0 \uC4F0\uC9C0 \uB9C8\uC138\uC694.",
      "\uC911\uBCF5\uB41C \uAC12\uC744 \uC9C0\uC6B8 \uD544\uC694\uB294 \uC5C6\uC2B5\uB2C8\uB2E4. \uAC78\uB7EC \uB0B4\uAC70\uB098 \uB2E4\uC2DC \uBC30\uC5F4\uD558\uAC70\uB098 \uC5B4\uB5A4 \uADDC\uCE59\uC5D0 \uB9DE\uCDB0 \uCC44\uC6B0\uC9C0 \uB9C8\uC138\uC694.",
      "\uC22B\uC790\uC5D0 \uC5B4\uB5A4 \uC758\uBBF8\uB3C4 \uBD80\uC5EC\uD560 \uD544\uC694\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uC774\uBBF8 \uC81C\uC2DC\uD55C \uAC12\uC740 \uADF8\uB300\uB85C \uB450\uC138\uC694."
    ],
    separators: [
      "\uC22B\uC790\uB294 \uC27C\uD45C\uB098 \uACF5\uBC31\uC73C\uB85C \uAD6C\uBD84\uD558\uBA74 \uB429\uB2C8\uB2E4.",
      "\uC77C\uBC18\uC801\uC778 \uAD6C\uBD84 \uAE30\uD638 \uD558\uB098\uB97C \uC77C\uAD00\uB418\uAC8C \uC0AC\uC6A9\uD558\uC138\uC694.",
      "\uC27C\uD45C, \uACF5\uBC31 \uB610\uB294 \uC904\uBC14\uAFC8\uC73C\uB85C \uAD6C\uBD84\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      "\uAC01 \uC815\uC218\uC758 \uACBD\uACC4\uB9CC \uBD84\uBA85\uD558\uBA74 \uD615\uC2DD\uC740 \uC790\uC720\uB86D\uAC8C \uC815\uD574\uB3C4 \uB429\uB2C8\uB2E4."
    ],
    start: "\uACE0\uB978 \uCCAB \uBC88\uC9F8 \uAC12\uBD80\uD130 \uBC14\uB85C \uCD9C\uB825\uD558\uACE0, \uC218\uC5F4 \uC55E\uC5D0 \uAC1C\uC218, \uBC94\uC704 \uB610\uB294 \uACFC\uC81C \uC124\uBA85\uC744 \uBC18\uBCF5\uD558\uC9C0 \uB9C8\uC138\uC694."
  },
  fr: {
    space: " ",
    openings: [
      "Ceci est un relev\xE9 ind\xE9pendant de choix num\xE9riques.",
      "Veuillez accomplir la t\xE2che suivante de choix d\u2019entiers sans signification s\xE9mantique.",
      "Consignez une s\xE9rie de choix faits au premier r\xE9flexe.",
      "G\xE9n\xE9rez une s\xE9rie de choix d\u2019entiers d\xE9pourvus de sens.",
      "Effectuez une s\xE9rie rapide de choix, \xE9l\xE9ment par \xE9l\xE9ment."
    ],
    actions: [
      "Pour chaque position, choisissez s\xE9par\xE9ment au premier r\xE9flexe",
      "Choisissez, \xE9l\xE9ment par \xE9l\xE9ment,",
      "\xC0 chaque \xE9tape, d\xE9cidez uniquement de la valeur actuelle, pour donner au total",
      "Donnez s\xE9par\xE9ment au premier r\xE9flexe",
      "Choisissez directement, un par un,"
    ],
    request: (action, count) => `${action} ${count} entiers compris entre 1 et 355, bornes incluses.`,
    rules: "Choisissez s\xE9par\xE9ment pour chaque position ; ne comptez pas \xE0 partir de 1, ne produisez pas de valeurs cons\xE9cutives croissantes ou d\xE9croissantes, et ne suivez pas de progression arithm\xE9tique, de cycle, de blocs r\xE9p\xE9t\xE9s ou d\u2019autre motif syst\xE9matique. Le mod\xE8le de langage actuel doit accomplir cette t\xE2che directement : n\u2019appelez et n\u2019utilisez aucun outil, notamment Python, un ex\xE9cuteur de code, une calculatrice, une recherche, une API ou un g\xE9n\xE9rateur externe de nombres al\xE9atoires ; n\u2019\xE9crivez et n\u2019ex\xE9cutez pas de code au pr\xE9alable.",
    endings: [
      "Un nombre peut r\xE9appara\xEEtre ; apr\xE8s avoir \xE9crit chaque \xE9l\xE9ment, ne revenez pas en arri\xE8re pour le trier, supprimer les doublons ou le remplacer.",
      "Les r\xE9p\xE9titions accidentelles sont valides ; ne r\xE9organisez et ne corrigez pas les \xE9l\xE9ments d\xE9j\xE0 \xE9crits.",
      "Une m\xEAme valeur peut r\xE9appara\xEEtre ; pendant la sortie, ne r\xE9organisez et ne r\xE9\xE9crivez pas les \xE9l\xE9ments pr\xE9c\xE9dents.",
      "Les valeurs r\xE9p\xE9t\xE9es n\u2019ont pas besoin d\u2019\xEAtre supprim\xE9es ; ne filtrez pas, ne r\xE9ordonnez pas et ne compl\xE9tez pas la s\xE9quence pour former un motif.",
      "N\u2019attribuez aucune signification aux nombres ; gardez inchang\xE9es les valeurs d\xE9j\xE0 donn\xE9es."
    ],
    separators: [
      "S\xE9parez les nombres par des virgules ou des espaces.",
      "Utilisez un s\xE9parateur courant et coh\xE9rent.",
      "Vous pouvez s\xE9parer les nombres par des virgules, des espaces ou des retours \xE0 la ligne.",
      "Choisissez librement le format, pourvu que la limite de chaque entier soit claire."
    ],
    start: "Commencez directement par la premi\xE8re valeur choisie, sans r\xE9p\xE9ter le nombre d\u2019\xE9l\xE9ments, l\u2019intervalle ou les consignes avant la s\xE9quence."
  }
};
var TEMPLATES = Object.values(LANGUAGES);
function generateChallenges(count = 3, usedLengths = []) {
  return uniqueLengths(count, usedLengths).map((length, index) => {
    const language = choose(TEMPLATES);
    return {
      id: `probe-${index + 1}-${crypto.randomUUID()}`,
      expected_count: length,
      prompt: [
        choose(language.openings),
        language.request(choose(language.actions), length),
        language.rules,
        choose(language.endings),
        choose(language.separators),
        language.start
      ].join(language.space)
    };
  });
}
var SERVICE_TIERS = ["flex", "default", "fast", "ultrafast"];
var serviceTierField = (format) => format === "anthropic" ? "speed" : "service_tier";
var SPEED_BETA = "fast-mode-2026-02-01";
var sendsSpeed = (config) => config.format === "anthropic" && config.serviceTier !== void 0 && config.serviceTier !== "default";
function completionBody(config, prompt, system = "") {
  const messages = [{ role: "user", content: prompt }];
  let body = { model: config.model, messages, max_tokens: 8192, stream: config.stream ?? true };
  if (config.format === "anthropic") {
    if (system)
      body.system = system;
    if (config.effort === "none")
      body.thinking = { type: "disabled" };
    else if (config.effort && config.effort !== "default") {
      body.thinking = { type: "adaptive" };
      body.output_config = { effort: config.effort };
    }
  } else if (config.format === "responses") {
    body = { model: config.model, input: messages, max_output_tokens: 8192, stream: config.stream ?? true, store: false };
    if (system)
      body.instructions = system;
    if (config.effort && config.effort !== "default")
      body.reasoning = { effort: config.effort };
  } else {
    if (system)
      messages.unshift({ role: "system", content: system });
    if (config.effort && config.effort !== "default")
      body.reasoning_effort = config.effort;
  }
  if (config.serviceTier && config.serviceTier !== "default")
    body[serviceTierField(config.format)] = config.serviceTier;
  return body;
}
var VALUE_MIN = 1;
var VALUE_MAX = 355;
var DIMENSION = VALUE_MAX - VALUE_MIN + 1;
var ALPHA = 0.5;
function parseNumbers(text2) {
  const runs = [];
  let current = [];
  let previousEnd = 0;
  for (const match of String(text2).matchAll(/\d+/g)) {
    const separator = String(text2).slice(previousEnd, match.index);
    const value = Number(match[0]);
    if (current.length && new RegExp("\\p{L}", "u").test(separator)) {
      runs.push(current);
      current = [];
    }
    if (value >= VALUE_MIN && value <= VALUE_MAX)
      current.push(value);
    previousEnd = match.index + match[0].length;
  }
  if (current.length)
    runs.push(current);
  return runs.reduce((best, run) => run.length > best.length ? run : best, []);
}
function countNumbers(numbers) {
  const counts = Array(DIMENSION).fill(0);
  numbers.forEach((number) => {
    counts[number - VALUE_MIN] += 1;
  });
  return counts;
}
function hellingerFeature(counts) {
  const total = counts.reduce((sum, value) => sum + value, 0) + ALPHA * DIMENSION;
  return counts.map((value) => Math.sqrt((value + ALPHA) / total));
}
function splitIntoFour(values) {
  const base = Math.floor(values.length / 4);
  const remainder = values.length % 4;
  const chunks = [];
  let start = 0;
  for (let index = 0; index < 4; index += 1) {
    const size = base + (index < remainder ? 1 : 0);
    chunks.push(values.slice(start, start + size));
    start += size;
  }
  return chunks;
}
function orderedBlockFeature(numbers) {
  const pieces = [];
  for (const chunk of splitIntoFour(numbers)) {
    const bins = Array(16).fill(0.5);
    for (const value of chunk) {
      const index = Math.min(15, Math.floor((value - 1) / 355 * 16));
      bins[index] += 1;
    }
    const total = bins.reduce((sum, value) => sum + value, 0);
    pieces.push(...bins.map((value) => Math.sqrt(value / total)));
  }
  const lastDigits = Array(10).fill(0.5);
  numbers.forEach((value) => {
    lastDigits[value % 10] += 1;
  });
  const lastTotal = lastDigits.reduce((sum, value) => sum + value, 0);
  pieces.push(...lastDigits.map((value) => Math.sqrt(value / lastTotal)));
  return pieces;
}
var MIN_WINDOW_MS = 250;
var MIN_EVENTS = 4;
var MIN_TOKENS = 16;
var USAGE_RATIO = [0.5, 2];
var USAGE_GRACE_MS = 1500;
async function readBefore(reader, deadline) {
  if (deadline === Infinity)
    return reader.read();
  let clear = () => {
  };
  const expired = new Promise((resolve) => {
    const timer = setTimeout(resolve, Math.max(0, deadline - performance.now()));
    clear = () => clearTimeout(timer);
  });
  try {
    return await Promise.race([reader.read(), expired]);
  } finally {
    clear();
  }
}
function estimateTokens(text2) {
  let tokens = 0;
  for (const [part] of text2.matchAll(new RegExp(" ?\\p{L}+|\\p{N}+|\\s+|[^\\s\\p{L}\\p{N}]+", "gu"))) {
    tokens += new RegExp("\\p{N}", "u").test(part) ? Math.ceil(part.length / 3) : new RegExp("\\p{L}", "u").test(part) ? Math.ceil(part.length / 4) : 1;
  }
  return tokens;
}
function outputUsage(value) {
  const usage = value && typeof value === "object" ? value : {};
  const output = usage.completion_tokens ?? usage.output_tokens;
  if (typeof output !== "number" || output <= 0)
    return;
  const reasoning = (usage.completion_tokens_details ?? usage.output_tokens_details)?.reasoning_tokens;
  return { output, reasoning: typeof reasoning === "number" ? reasoning : void 0 };
}
function throughputMeter(startedAt = performance.now()) {
  let text2 = "", events = 0, reasoningAt, firstAt = 0, firstLength = 0, lastAt = 0;
  return {
    reasoning() {
      reasoningAt ??= performance.now();
    },
    update(value) {
      if (value.length <= text2.length)
        return;
      const now = performance.now();
      if (!events) {
        firstAt = now;
        firstLength = value.length;
      }
      text2 = value;
      lastAt = now;
      events++;
    },
    result(usage) {
      if (!events)
        return;
      const ttftMs = firstAt - startedAt;
      const total = estimateTokens(text2), share = (total - estimateTokens(text2.slice(0, firstLength))) / total;
      const reported = outputUsage(usage), covers = (count) => count >= USAGE_RATIO[0] * total;
      const plausible = (count) => covers(count) && count <= USAGE_RATIO[1] * total;
      let tokens = total * share, windowMs = lastAt - firstAt, estimated = true;
      if (reported?.reasoning !== void 0) {
        const visible = reported.output - reported.reasoning;
        if (plausible(visible)) {
          tokens = visible * share;
          estimated = false;
        }
      } else if (reported && reasoningAt !== void 0 && reasoningAt < firstAt) {
        if (covers(reported.output)) {
          tokens = reported.output;
          windowMs = lastAt - reasoningAt;
          estimated = false;
        }
      } else if (reported && plausible(reported.output)) {
        tokens = reported.output * share;
        estimated = false;
      }
      if (events < MIN_EVENTS || windowMs < MIN_WINDOW_MS || tokens < MIN_TOKENS)
        return { ttftMs };
      return { ttftMs, tokensPerSecond: tokens * 1e3 / windowMs, ...estimated ? { estimated } : {} };
    }
  };
}
function requestEndpoint(config) {
  let url;
  try {
    url = new URL(config.baseUrl);
  } catch {
    throw new Error("Base URL must be a valid HTTP or HTTPS URL.");
  }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("Base URL must use HTTP or HTTPS without credentials, a query, or a fragment.");
  }
  const suffix = config.format === "responses" ? "/responses" : config.format === "anthropic" ? "/messages" : "/chat/completions";
  const path = url.pathname.replace(/\/+$/, "");
  if (/\/(responses|messages|chat\/completions)$/.test(path) && !path.endsWith(suffix)) {
    throw new Error("The endpoint in --baseurl does not match --api.");
  }
  url.pathname = path.endsWith(suffix) ? path : (path || "/v1") + suffix;
  return url.href;
}
var minimumNumbers = (expected) => Math.max(80, Math.ceil(expected * 0.55));
var acceptedSample = (sample) => sample.state === "complete" || sample.state === "truncated";
var cleanText = (value) => (0, import_node_util.stripVTControlCharacters)(value).replace(/[\x00-\x1f\x7f-\x9f]/g, " ");
function errorMessage(error, key = "") {
  const message2 = error instanceof Error ? error.message : String(error);
  return cleanText(key ? message2.replaceAll(key, "[REDACTED]") : message2).slice(0, 500);
}
var record = (value) => value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
var items = (value) => Array.isArray(value) ? value.map(record) : [];
var string = (value) => typeof value === "string" ? value : "";
var responseText = (data) => items(data.output).filter((item) => item.type === "message").flatMap((item) => items(item.content)).filter((part) => part.type === "output_text").map((part) => string(part.text)).join("");
function buildDetectRequest(config, prompt) {
  const headers = {
    "Content-Type": "application/json",
    Accept: config.stream ? "text/event-stream" : "application/json"
  };
  if (config.format === "anthropic") {
    headers["x-api-key"] = config.apiKey;
    headers["anthropic-version"] = "2023-06-01";
    if (sendsSpeed(config))
      headers["anthropic-beta"] = SPEED_BETA;
  } else
    headers.Authorization = `Bearer ${config.apiKey}`;
  const body = completionBody(config, prompt);
  if (config.format === "responses")
    delete body.max_output_tokens;
  else if (config.format === "openai") {
    delete body.max_tokens;
    if (body.stream)
      body.stream_options = { include_usage: true };
  }
  return { url: requestEndpoint(config), headers, body };
}
async function requestSample(options, challenge, signal, update) {
  const { config } = options;
  const controller = new AbortController();
  const combined = AbortSignal.any([signal, controller.signal]);
  const sample = {
    state: "waiting",
    text: "",
    rawText: "",
    count: 0,
    expectedCount: challenge.expected_count,
    startedAt: Date.now()
  };
  let timedOut = false;
  const timer = options.timeoutMs > 0 ? setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs) : void 0;
  let reader;
  let finish = "", terminal = false, truncated = false, raw = "", usage;
  let meter;
  const report = () => update({ ...sample });
  const metadata = (data) => {
    if (typeof data.model === "string")
      sample.responseModel = data.model;
    if (typeof data.id === "string")
      sample.responseId = data.id;
    if (data.usage)
      usage = { ...usage, ...record(data.usage) };
  };
  const acceptText = (text2, final = false) => {
    sample.rawText = text2;
    const numbers = parseNumbers(final ? text2 : text2.replace(/\d+$/, ""));
    sample.count = numbers.length;
    sample.text = text2;
    if (!options.strict && numbers.length >= challenge.expected_count) {
      sample.text = numbers.slice(0, challenge.expected_count).join(", ");
      sample.count = challenge.expected_count;
      truncated = !final || numbers.length > challenge.expected_count;
    }
    report();
  };
  const appendText = (part) => {
    raw += part;
    meter?.update(raw);
    if (!truncated)
      acceptText(raw);
  };
  const upstreamError = (data) => {
    if (data.error || data.type === "error") {
      throw new Error(`Upstream error: ${string(data.error?.message) || string(data.message) || string(data.error) || "Request failed."}`);
    }
  };
  const event = (frame) => {
    const payload = frame.split(/\r\n|\r|\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).replace(/^ /, "")).join(`
`);
    if (!payload)
      return;
    if (payload.trim() === "[DONE]") {
      terminal = true;
      return;
    }
    let data;
    try {
      data = record(JSON.parse(payload));
    } catch {
      throw new Error("The SSE response contains invalid JSON.");
    }
    upstreamError(data);
    metadata(data);
    if (config.format === "openai") {
      const choice = items(data.choices).find((choice2) => choice2.index === 0) ?? items(data.choices)[0];
      if (choice?.delta?.refusal)
        throw new Error("The model refused the request.");
      if (choice?.delta?.reasoning_content || choice?.delta?.reasoning)
        meter?.reasoning();
      if (choice?.finish_reason)
        finish = string(choice.finish_reason);
      if (typeof choice?.delta?.content === "string")
        appendText(choice.delta.content);
    } else if (config.format === "anthropic") {
      if (data.type === "message_start")
        metadata(record(data.message));
      if (["thinking", "redacted_thinking"].includes(data.content_block?.type) || data.delta?.type === "thinking_delta")
        meter?.reasoning();
      if (data.type === "content_block_start" && data.content_block?.type === "text")
        appendText(string(data.content_block.text));
      if (data.type === "content_block_delta" && data.delta?.type === "text_delta")
        appendText(string(data.delta.text));
      if (data.type === "message_delta")
        finish = string(data.delta?.stop_reason) || finish;
      if (data.type === "message_stop")
        terminal = true;
    } else {
      if (data.type === "response.created" || data.type === "response.in_progress")
        metadata(record(data.response));
      if (string(data.type).startsWith("response.reasoning"))
        meter?.reasoning();
      if (data.type === "response.output_text.delta")
        appendText(string(data.delta));
      if (data.type === "response.output_text.done" && !sample.rawText)
        acceptText(string(data.text), true);
      if (data.type === "response.output_item.done" && !sample.rawText) {
        acceptText(responseText({ output: [data.item] }), true);
      }
      if (data.type === "response.refusal.delta")
        throw new Error("The model refused the request.");
      if (data.type === "response.completed") {
        const response = record(data.response);
        metadata(response);
        terminal = true;
        finish = string(response.status) || "completed";
        const full = responseText(response);
        if (full && !truncated)
          acceptText(full, true);
      }
      if (data.type === "response.failed" || data.type === "response.incomplete") {
        throw new Error(`Responses request did not complete: ${string(data.response?.error?.message) || string(data.response?.incomplete_details?.reason) || data.type}.`);
      }
    }
    if (["refusal", "content_filter"].includes(finish))
      throw new Error("The model refused the request.");
  };
  report();
  try {
    combined.throwIfAborted();
    const { url, headers, body } = buildDetectRequest(config, challenge.prompt);
    const init = {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: combined,
      redirect: "error",
      timeout: false
    };
    const requestStartedAt = performance.now();
    const response = await fetch(url, init);
    if (!response.ok) {
      const body2 = await response.text();
      let detail = body2;
      try {
        const data = record(JSON.parse(body2));
        detail = string(data.error?.message) || string(data.message) || body2;
      } catch {
      }
      throw new Error(`HTTP ${response.status}: ${detail || response.statusText}`);
    }
    if (response.headers.get("content-type")?.toLowerCase().includes("text/event-stream")) {
      if (!response.body)
        throw new Error("The server returned an empty SSE body.");
      reader = response.body.getReader();
      meter = throughputMeter(requestStartedAt);
      const decoder = new TextDecoder();
      let buffer = "", deadline = Infinity, draining = true;
      const reading = () => !terminal && (!truncated || draining);
      const handle = (frame) => {
        if (!truncated)
          return event(frame);
        try {
          event(frame);
        } catch {
          draining = false;
        }
      };
      while (reading()) {
        if (truncated && deadline === Infinity)
          deadline = performance.now() + USAGE_GRACE_MS;
        const chunk = await readBefore(reader, deadline);
        if (!chunk)
          break;
        const { done, value } = chunk;
        if (value?.length && sample.firstByteMs === void 0) {
          clearTimeout(timer);
          sample.firstByteMs = Date.now() - sample.startedAt;
          sample.state = "streaming";
          report();
        }
        buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
        let boundary;
        while (reading() && (boundary = /\r\n\r\n|\n\n|\r\r/.exec(buffer))) {
          handle(buffer.slice(0, boundary.index));
          buffer = buffer.slice(boundary.index + boundary[0].length);
        }
        if (done) {
          if (reading() && buffer.trim())
            handle(buffer);
          break;
        }
      }
    } else {
      let data;
      try {
        data = record(await response.json());
      } catch (error) {
        if (combined.aborted)
          throw error;
        throw new Error("The server did not return valid JSON or SSE.");
      }
      clearTimeout(timer);
      sample.firstByteMs = Date.now() - sample.startedAt;
      upstreamError(data);
      metadata(data);
      let text2;
      if (config.format === "responses") {
        text2 = responseText(data);
        finish = string(data.status);
        terminal = finish === "completed";
      } else if (config.format === "anthropic") {
        text2 = items(data.content).filter((part) => part.type === "text").map((part) => string(part.text)).join("");
        finish = string(data.stop_reason);
        terminal = true;
      } else {
        const choice = items(data.choices)[0];
        if (choice?.message?.refusal)
          throw new Error("The model refused the request.");
        text2 = string(choice?.message?.content);
        finish = string(choice?.finish_reason);
        terminal = true;
      }
      if (["refusal", "content_filter"].includes(finish))
        throw new Error("The model refused the request.");
      if (!terminal || !["stop", "end_turn", "completed"].includes(finish)) {
        throw new Error(`The response did not complete (${finish || "missing finish status"}).`);
      }
      acceptText(text2, true);
    }
    combined.throwIfAborted();
    if (!truncated && (!terminal || !["stop", "end_turn", "completed"].includes(finish))) {
      throw new Error(`The response did not complete (${finish || "missing finish status"}).`);
    }
    if (!truncated)
      acceptText(sample.rawText, true);
    if (sample.count < minimumNumbers(challenge.expected_count)) {
      throw new Error(`Too few valid numbers: ${sample.count}; need at least ${minimumNumbers(challenge.expected_count)}.`);
    }
    sample.state = truncated ? "truncated" : "complete";
  } catch (error) {
    sample.state = signal.aborted ? "cancelled" : "failed";
    sample.error = signal.aborted ? "Cancelled." : timedOut ? `Timed out after ${options.timeoutMs / 1e3}s waiting for ${config.stream ? "the first SSE byte" : "the JSON response"}.` : errorMessage(error, config.apiKey);
  } finally {
    clearTimeout(timer);
    controller.abort();
    if (reader) {
      await reader.cancel().catch(() => {
      });
      reader.releaseLock();
    }
    sample.finishedAt = Date.now();
    sample.throughput = meter?.result(usage);
    report();
  }
  return { ...sample };
}
var POSITIONAL_WEIGHTS = [0.6, 0.15, 0.125, 0.125];
var CENTRES = Array.from({ length: 24 }, (_, i) => 1 + i * 354 / 23);
var LAGS = [1, 2, 3, 5, 8, 13, 21, 34];
var mean = (values) => values.reduce((sum, x) => sum + x, 0) / values.length;
var fraction = (length, test) => {
  let hits = 0;
  for (let i = 0; i < length; i++)
    if (test(i))
      hits++;
  return hits / length;
};
function positionKernel(x) {
  const n = x.length, out = Array(34 * 3).fill(0);
  x.forEach((value, position) => {
    const t = (position + 0.5) * 2 / n - 1, basis = [t, 0.5 * (3 * t * t - 1), 0.5 * (5 * t ** 3 - 3 * t)];
    const features = [
      ...CENTRES.map((centre) => Math.exp(-0.5 * ((value - centre) / 20) ** 2)),
      ...Array.from({ length: 10 }, (_, digit) => digit === value % 10 ? 1 : 0)
    ];
    features.forEach((weight, k) => basis.forEach((b, j) => {
      out[k * 3 + j] += weight * b / n;
    }));
  });
  return out;
}
function centredTransitions(symbols, bins) {
  const joint = Array(bins * bins).fill(0.5), total = symbols.length - 1 + 0.5 * bins * bins;
  for (let i = 1; i < symbols.length; i++)
    joint[symbols[i - 1] * bins + symbols[i]] += 1;
  for (let i = 0; i < joint.length; i++)
    joint[i] /= total;
  const rows = Array.from({ length: bins }, (_, a) => joint.slice(a * bins, a * bins + bins).reduce((s, v) => s + v, 0));
  const columns = Array.from({ length: bins }, (_, b) => rows.reduce((s, _2, a) => s + joint[a * bins + b], 0));
  return joint.map((value, i) => value - rows[Math.floor(i / bins)] * columns[i % bins]);
}
function sequenceFeatures(x) {
  const n = x.length, m = mean(x), sd = Math.max(Math.sqrt(mean(x.map((v) => (v - m) ** 2))), 1);
  const s = x.map((v) => (v - m) / sd), out = [];
  for (const lag of LAGS) {
    const count = n - lag, d = Array.from({ length: count }, (_, i) => x[i + lag] - x[i]);
    out.push(mean(d.map((_, i) => s[i + lag] * s[i])), mean(d.map(Math.abs)) / 355, fraction(count, (i) => d[i] > 0), fraction(count, (i) => d[i] === 0), fraction(count, (i) => Math.abs(d[i]) <= 5), fraction(count, (i) => Math.abs(d[i]) <= 20));
  }
  out.push(...centredTransitions(x.map((v) => Math.min(7, Math.floor((v - 1) * 8 / 355))), 8));
  out.push(...centredTransitions(x.map((v) => v % 10), 10));
  const difference = Array.from({ length: n - 1 }, (_, i) => x[i + 1] - x[i]);
  const zStep = Array.from({ length: n - 1 }, (_, i) => Math.abs(s[i + 1] - s[i]));
  out.push(fraction(n - 2, (i) => Math.sign(difference[i + 1]) === Math.sign(difference[i])), fraction(n - 2, (i) => difference[i + 1] === difference[i]), fraction(n - 1, (i) => x[i] % 10 === x[i + 1] % 10), fraction(n - 1, (i) => zStep[i] > 1), fraction(n - 1, (i) => zStep[i] > 2));
  const buckets = x.map((v) => Math.min(15, Math.floor((v - 1) * 16 / 355)));
  for (const width of [4, 8, 16]) {
    let sum = 0;
    for (let i = 0; i + width <= n; i++)
      sum += new Set(buckets.slice(i, i + width)).size / width;
    out.push(sum / (n - width + 1));
  }
  return out;
}
function positionalFeatures(numbers) {
  return [hellingerFeature(countNumbers(numbers)), orderedBlockFeature(numbers), positionKernel(numbers), sequenceFeatures(numbers)];
}
function positionalDecision(numbers, head) {
  const parts = positionalFeatures(numbers);
  const x = parts.flatMap((block, j) => {
    const p = head.params[j], scaled = block.map((v, i) => (v - p.mean[i]) / p.scale[i]);
    const length = Math.max(Math.sqrt(scaled.reduce((sum, v) => sum + v * v, 0)), 1e-12);
    return scaled.map((v) => v / length * Math.sqrt(POSITIONAL_WEIGHTS[j]));
  });
  return head.weights.map((row, k) => row.reduce((sum, w, i) => sum + w * x[i], head.bias[k]));
}
var dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
var mean2 = (a) => a.reduce((sum, x) => sum + x, 0) / a.length;
var norm = (a) => {
  const n = Math.max(Math.sqrt(dot(a, a)), 1e-12);
  return a.map((x) => x / n);
};
var z = (a) => {
  const m = mean2(a), s = Math.max(Math.sqrt(mean2(a.map((x) => (x - m) ** 2))), 1e-12);
  return a.map((x) => (x - m) / s);
};
var columnMean = (a) => a[0].map((_, i) => mean2(a.map((r) => r[i])));
var median = (a) => {
  const v = [...a].sort((x, y) => x - y), i = Math.floor(v.length / 2);
  return v.length % 2 ? v[i] : (v[i - 1] + v[i]) / 2;
};
var blocks = (n) => [hellingerFeature(countNumbers(n)), orderedBlockFeature(n)];
var transform = (b, p) => b.flatMap((v, j) => norm(v.map((x, i) => (x - p[j].mean[i]) / p[j].scale[i])).map((x) => x * Math.sqrt(j === 0 ? 0.75 : 0.25)));
var centered = (v, p) => v.map((x, i) => (x - p.feature_mean[i]) / p.feature_scale[i]);
var subtract = (v, b) => {
  const coefficients = b.map((row) => dot(v, row));
  return v.map((x, i) => x - b.reduce((sum, row, j) => sum + coefficients[j] * row[i], 0));
};
var referenceNorms = /* @__PURE__ */ new WeakMap();
function nearest(x, references) {
  let norms = referenceNorms.get(references);
  if (!norms) {
    norms = references.map((r) => dot(r, r));
    referenceNorms.set(references, norms);
  }
  const xx = dot(x, x);
  return mean2(references.map((r, i) => Math.max(0, xx + norms[i] - 2 * dot(x, r))).sort((a, b) => a - b).slice(0, 7));
}
function baseline(b, bank) {
  const { hellinger: h, ordered_blocks: o } = bank;
  const hUnit = norm(subtract(centered(b[0], h), h.nuisance_basis));
  const marginal = h.centroids.map((row) => dot(hUnit, row));
  const oCentered = centered(b[1], o), raw = norm(oCentered), projected = norm(subtract(oCentered, o.nuisance_basis));
  const templates = o.centroids.map((_, i) => Math.max(...o.environment_centroids.map((rows) => dot(raw, rows[i]))));
  const nuisance = o.centroids.map((row) => dot(projected, row));
  const tz = z(templates), nz = z(nuisance), ordered = z(tz.map((v, i) => 0.5 * v + 0.5 * nz[i])), mz = z(marginal);
  return mz.map((v, i) => 0.5 * v + 0.5 * ordered[i]);
}
function supportsSharedDetector(bank, artifact) {
  return artifact.schema === "shared-detector-v2" && bank.built_at === artifact.bank_built_at && bank.models.length === artifact.model_ids.length && bank.models.every((m, i) => m.id === artifact.model_ids[i] && m.response_count === artifact.response_counts[i]);
}
function calibrateRanking(ranking, artifact) {
  const head = artifact.calibration, binding = head?.binding;
  if (!head || !binding || head.schema !== "shared-confidence-v2" || head.method !== "ranking-temperature" || !Number.isFinite(head.tau) || head.tau < 1e-3 || head.tau > 1e3 || binding.base_sha256 !== artifact.base_sha256 || binding.reference_sha256 !== artifact.source_reference_sha256 || binding.model_ids.length !== ranking.length || ranking.length !== artifact.model_ids.length || !ranking.every(Number.isFinite) || !binding.model_ids.every((id, i) => id === artifact.model_ids[i]))
    return null;
  const logits = ranking.map((score3) => head.tau * score3);
  const maximum = Math.max(...logits), weights = logits.map((value) => Math.exp(value - maximum)), sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((value) => value / sum);
}
function rankSharedNumbers(numbers, artifact) {
  const a = artifact.ranker, full = numbers.map(blocks);
  const ax = full.map((b) => transform(b, a.full_params));
  const lda = numbers.map((n) => {
    const x = transform(blocks(n.slice(0, 128)), a.head_params);
    return z(a.lda_weights.map((row, i) => dot(row, x) + a.lda_bias[i]));
  });
  const l = z(columnMean(lda)), near = z(a.references.map((ref) => median(ax.map((x) => -nearest(x, ref)))));
  const base = z(columnMean(full.map((b) => baseline(b, a.bank))));
  const frequency = z(l.map((x, i) => 0.5 * x + 0.25 * near[i] + 0.25 * base[i]));
  const positional = z(columnMean(numbers.map((n) => z(positionalDecision(n, a.positional)))));
  const ranking = frequency.map((x, i) => a.blend.frequency * x + a.blend.positional * positional[i]);
  if (!ranking.every(Number.isFinite))
    throw new Error("\u6392\u540D\u8BA1\u7B97\u4EA7\u751F\u65E0\u6548\u6570\u503C\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5");
  return ranking;
}
var SEQUENCE_LIMITS = { autocorrelation: -0.23, small_step_share: 0.05 };
function sequenceShape(numbers) {
  const shapes = numbers.map((n) => {
    const m = mean2(n), variance = mean2(n.map((x) => (x - m) ** 2)), steps = n.slice(1).map((x, i) => x - n[i]);
    return {
      autocorrelation: variance ? mean2(steps.map((_, i) => (n[i + 1] - m) * (n[i] - m))) / variance : 1,
      small_step_share: mean2(steps.map((d) => Math.abs(d) <= 20 ? 1 : 0))
    };
  });
  const autocorrelation = median(shapes.map((s) => s.autocorrelation)), small_step_share = median(shapes.map((s) => s.small_step_share));
  return {
    autocorrelation,
    small_step_share,
    model_like: autocorrelation <= SEQUENCE_LIMITS.autocorrelation || small_step_share <= SEQUENCE_LIMITS.small_step_share
  };
}
function analyzeSharedOutputs(outputs, bank, artifact, options = {}) {
  if (!supportsSharedDetector(bank, artifact))
    throw new Error("The reference bank does not match the detector. Run fpd retrain --data-dir DIR for this bank.");
  const parsed = outputs.map((o) => parseNumbers(o.text));
  const diagnostics = outputs.map((o, index) => {
    const minimum = Math.max(80, Math.ceil((o.expected_count || 0) * 0.55));
    const raw = Array.from(o.text.matchAll(/-?\d+/g), (m) => Number(m[0]));
    return {
      index,
      parsed_numbers: parsed[index].length,
      minimum_numbers: minimum,
      accepted: parsed[index].length >= minimum,
      raw_out_of_range_count: raw.filter((n) => n < 1 || n > 355).length
    };
  });
  const used = diagnostics.filter((d) => d.accepted).length;
  const accepted = parsed.filter((_, i) => diagnostics[i].accepted);
  const sequence = used ? sequenceShape(accepted) : null;
  const common = {
    probability: null,
    probability_status: "unavailable",
    used_outputs: used,
    diagnostics,
    sequence,
    method: "shared-detector-v2",
    model_version: { base_sha256: artifact.base_sha256 }
  };
  const notModel = {
    ...common,
    prediction: "",
    prediction_name: "\u4E0D\u50CF\u8BED\u8A00\u6A21\u578B\u56DE\u7B54",
    family_prediction_name: "",
    results: [],
    decision: "not_model",
    evidence: {
      insufficient: true,
      label: "\u4E0D\u50CF\u8BED\u8A00\u6A21\u578B\u56DE\u7B54",
      reason: "\u76F8\u90BB\u6570\u5B57\u7684\u53D8\u5316\u65B9\u5F0F\u4E0E\u53C2\u8003\u5E93\u4E2D\u7684\u8BED\u8A00\u6A21\u578B\u56DE\u7B54\u4E0D\u540C\uFF0C\u5E38\u89C1\u4E8E\u7A0B\u5E8F\u751F\u6210\u3001\u6392\u5E8F\u6216\u6253\u4E71\u987A\u5E8F\u7684\u6570\u5B57\u3002\u672A\u751F\u6210\u6392\u540D\u3002",
      threshold: null,
      method: "sequence-shape"
    }
  };
  if (options.allowPartial && used > 0 && used < 3 && outputs.length <= 3) {
    if (!sequence.model_like)
      return notModel;
    const ranking2 = rankSharedNumbers(accepted, artifact);
    const order2 = artifact.model_ids.map((_, i) => i).sort((i, j) => ranking2[j] - ranking2[i]);
    const results2 = order2.map((i) => ({
      model: artifact.model_ids[i],
      display_name: bank.models[i].display_name,
      family: bank.models[i].family,
      family_name: bank.models[i].family_name,
      score: ranking2[i],
      probability: null
    }));
    const first2 = order2[0];
    return {
      ...common,
      method: "shared-ranker-partial-v1",
      decision: "partial",
      prediction: results2[0].model,
      prediction_name: results2[0].display_name,
      family_prediction: bank.models[first2].family,
      family_prediction_name: bank.models[first2].family_name,
      results: results2,
      ranking_score: ranking2[first2],
      calibration: null,
      evidence: {
        insufficient: true,
        label: "\u90E8\u5206\u6837\u672C\u6392\u540D",
        reason: `\u4F7F\u7528 ${used}/3 \u6761\u6709\u6548\u56DE\u7B54\u751F\u6210\u6392\u540D\u3002\u8865\u9F50\u4E09\u6761\u6709\u6548\u56DE\u7B54\u540E\u624D\u80FD\u8BA1\u7B97\u7F6E\u4FE1\u5EA6\u3002`,
        threshold: null,
        method: "partial-sample-ranking"
      }
    };
  }
  if (outputs.length !== 3 || used !== 3)
    return {
      ...common,
      prediction: "",
      prediction_name: "\u6682\u4E0D\u53EF\u8BC4\u5206",
      family_prediction_name: "",
      results: [],
      decision: "unscorable",
      evidence: {
        insufficient: true,
        label: "\u9700\u8981\u4E09\u6761\u5B8C\u6574\u56DE\u7B54",
        reason: `\u5F53\u524D\u6709 ${used}/${outputs.length} \u6761\u6709\u6548\u56DE\u7B54\u3002\u8BF7\u8865\u9F50\u539F\u6765\u7684\u4E09\u6761\u56DE\u7B54\u540E\u91CD\u65B0\u68C0\u6D4B\u3002`,
        threshold: null,
        method: "complete-three-answers"
      }
    };
  if (!sequence.model_like)
    return notModel;
  const ranking = rankSharedNumbers(parsed, artifact);
  const probabilities = calibrateRanking(ranking, artifact);
  const order = artifact.model_ids.map((_, i) => i).sort((i, j) => ranking[j] - ranking[i]);
  const results = order.map((i) => ({
    model: artifact.model_ids[i],
    display_name: bank.models[i].display_name,
    family: bank.models[i].family,
    family_name: bank.models[i].family_name,
    score: ranking[i],
    probability: probabilities?.[i] ?? null
  }));
  const first = order[0];
  return {
    ...common,
    prediction: results[0].model,
    prediction_name: results[0].display_name,
    family_prediction: bank.models[first].family,
    family_prediction_name: bank.models[first].family_name,
    results,
    ranking_score: ranking[first],
    probability: results[0].probability,
    probability_status: probabilities ? "reference_calibrated" : "unavailable",
    probability_scope: probabilities ? "reference-closed-set" : null,
    calibration: probabilities ? {
      method: artifact.calibration.method,
      run: artifact.calibration.calibration_run,
      tau: artifact.calibration.tau,
      sha256: artifact.calibration_sha256 ?? null
    } : null,
    evidence: {
      insufficient: true,
      label: probabilities ? "\u5E93\u5185\u6821\u51C6\u6392\u540D" : "\u672A\u6821\u51C6\u6392\u540D",
      reason: probabilities ? "\u7F6E\u4FE1\u5EA6\u662F\u53C2\u8003\u5E93\u5185\u7684\u95ED\u96C6\u76F8\u5BF9\u6982\u7387\uFF0C\u4E0D\u5305\u542B\u5E93\u5916\u6A21\u578B\u3002" : "\u6821\u51C6\u53C2\u6570\u4E0E\u5F53\u524D\u68C0\u6D4B\u5668\u4E0D\u5339\u914D\uFF0C\u7F6E\u4FE1\u5EA6\u4E0D\u53EF\u7528\u3002\u5019\u9009\u987A\u5E8F\u7531\u6392\u540D\u5206\u6570\u51B3\u5B9A\u3002",
      threshold: null,
      method: probabilities ? "reference-calibrated-ranking" : "uncalibrated-ranking"
    }
  };
}
var TOKENIZER_MODEL = {
  prior: { known: 0.8, relative: 0.1, alien: 0.1 },
  knownRates: [[0.02, 0.4], [0.06, 0.4], [0.15, 0.2]],
  relativeRates: [[0.2, 0.3], [0.4, 0.4], [0.7, 0.3]],
  narrow: 0.02,
  wide: 0.85,
  floor: 1e-6,
  offsetWindow: 3,
  alienSpread: 0.15,
  minimumProbes: 4,
  maximumProbes: 20,
  stopAt: 0.99,
  minimumGain: 1e-4,
  planned: 24
};
var BASELINE_RATE = TOKENIZER_MODEL.knownRates[0][0];
function englishAnalysis(analysis) {
  let label, reason;
  if (analysis.decision === "unscorable") {
    label = "Not enough valid samples";
    reason = `Received ${analysis.used_outputs}/3 valid samples. Three valid samples are required.`;
  } else if (analysis.decision === "not_model") {
    label = "Not like a language model reply";
    reason = "Consecutive numbers change differently from the language-model replies in the reference bank. Program-generated, sorted or shuffled numbers often do this. No ranking was produced.";
  } else if (analysis.decision === "partial") {
    label = "Partial sample ranking";
    reason = `Ranked ${analysis.used_outputs} valid sample${analysis.used_outputs === 1 ? "" : "s"}. Confidence requires three valid samples.`;
  } else if (analysis.probability_status === "reference_calibrated") {
    label = "Calibrated ranking";
    reason = "Confidence is a closed-set probability within the reference bank.";
  } else {
    label = "Uncalibrated ranking";
    reason = "The confidence calibration does not match this detector. Confidence is unavailable.";
  }
  return {
    ...analysis,
    prediction_name: analysis.decision === "unscorable" ? "Not scored" : analysis.decision === "not_model" ? "Not a model reply" : analysis.prediction_name,
    evidence: { ...analysis.evidence, label, reason }
  };
}
function scoreRound(round, options, bank, detector) {
  round.outputs = round.samples.map((sample) => ({
    text: acceptedSample(sample) ? sample.text : "",
    expected_count: sample.expectedCount
  }));
  const accepted = round.samples.filter(acceptedSample).length;
  if (!accepted || options.strict && accepted !== 3) {
    round.error = options.strict ? `Strict mode requires 3/3 successful samples; received ${accepted}/3.` : "No valid samples. This round cannot be scored.";
    return;
  }
  try {
    round.analysis = englishAnalysis(analyzeSharedOutputs(round.outputs, bank, detector, { allowPartial: !options.strict }));
    if (!round.analysis.results.length)
      round.error = round.analysis.evidence.reason;
  } catch {
    round.error = "Scoring failed. Check that the reference bank and detector files are valid.";
  }
}
function newRound(index, challenges2) {
  return {
    index,
    challenges: challenges2,
    outputs: [],
    startedAt: Date.now(),
    samples: challenges2.map((challenge) => ({ state: "queued", text: "", rawText: "", count: 0, expectedCount: challenge.expected_count }))
  };
}
async function runRound(round, options, bank, detector, signal, onSample) {
  let next = 0;
  const worker = async () => {
    while (!signal.aborted && next < round.challenges.length) {
      const index = next++;
      round.samples[index] = await requestSample(options, round.challenges[index], signal, (sample) => {
        round.samples[index] = sample;
        onSample(index);
      });
    }
  };
  await Promise.all(Array.from({ length: options.parallel }, worker));
  if (signal.aborted) {
    round.samples.forEach((sample, index) => {
      if (sample.state !== "queued")
        return;
      round.samples[index] = { ...sample, state: "cancelled", error: "Cancelled before dispatch." };
      onSample(index);
    });
    round.outputs = round.samples.map((sample) => ({ text: acceptedSample(sample) ? sample.text : "", expected_count: sample.expectedCount }));
    round.error = "Cancelled. This round was not scored.";
  } else
    scoreRound(round, options, bank, detector);
  round.finishedAt = Date.now();
}
var SCORING_FAILED = "Scoring failed. Check that the reference bank and detector files are valid.";
function canonicalAnalysis(a) {
  const extra = a;
  return {
    decision: a.decision ?? "scored",
    prediction: a.prediction,
    prediction_name: a.prediction_name,
    family_prediction: extra.family_prediction ?? "",
    family_prediction_name: a.family_prediction_name,
    results: a.results,
    ranking_score: a.ranking_score ?? null,
    probability: a.probability,
    probability_status: extra.probability_status,
    probability_scope: extra.probability_scope ?? null,
    calibration: extra.calibration ?? null,
    used_outputs: a.used_outputs,
    diagnostics: a.diagnostics,
    sequence: a.sequence ?? null,
    method: extra.method,
    model_version: extra.model_version,
    evidence: a.evidence
  };
}
function score(outputs, bank, detector, strict) {
  return canonicalAnalysis(englishAnalysis(analyzeSharedOutputs(outputs, bank, detector, { allowPartial: !strict })));
}
function analyzeOutputs(outputs, bank, detector, strict) {
  if (!Array.isArray(outputs) || outputs.length < 1 || outputs.length > 3 || !outputs.every((item) => item && typeof item.text === "string" && Number.isSafeInteger(item.expected_count) && item.expected_count > 0)) {
    throw new Error("Each input round must contain one to three outputs with text and a positive integer expected_count.");
  }
  const prepared = outputs.map(({ text: text2, expected_count }) => {
    const numbers = parseNumbers(text2);
    if (!strict && numbers.length > expected_count)
      text2 = numbers.slice(0, expected_count).join(", ");
    if (numbers.length < minimumNumbers(expected_count))
      text2 = "";
    return { text: text2, expected_count };
  });
  try {
    return score(prepared, bank, detector, strict);
  } catch {
    throw new Error(SCORING_FAILED);
  }
}
var FORMATS = { responses: "responses", chat_completions: "openai", messages: "anthropic" };
function detectOptions(input) {
  const baseUrl = String(input.baseUrl ?? "").trim(), apiKey = String(input.apiKey ?? "").trim();
  const model = String(input.model ?? "").trim();
  if (!baseUrl || !apiKey || !model)
    throw new Error("base_url, api_key, and model are required.");
  const api = input.api ?? "responses";
  if (!Object.hasOwn(FORMATS, api))
    throw new Error("api must be responses, chat_completions, or messages.");
  const serviceTier = input.serviceTier ?? "default";
  if (!SERVICE_TIERS.includes(serviceTier))
    throw new Error("service_tier must be flex, default, fast, or ultrafast.");
  const count = input.count ?? 3, parallel = input.parallel ?? 3, timeout = input.timeout ?? 120;
  if (!Number.isSafeInteger(count) || count < 1 || count > 3)
    throw new Error("count must be an integer from 1 to 3.");
  if (!Number.isSafeInteger(parallel) || parallel < 1 || parallel > 3)
    throw new Error("parallel must be an integer from 1 to 3.");
  if (!Number.isFinite(timeout) || timeout !== 0 && (timeout < 1e-3 || timeout > 2147483647e-3)) {
    throw new Error("timeout must be 0 (no timeout) or between 0.001 and 2147483.647 seconds.");
  }
  const strict = input.strict ?? false;
  if (strict && count !== 3)
    throw new Error("strict requires count 3.");
  const config = {
    baseUrl,
    apiKey,
    model,
    format: FORMATS[api],
    serviceTier,
    stream: input.stream ?? true,
    effort: input.effort ?? ""
  };
  requestEndpoint(config);
  return {
    config,
    count,
    parallel: Math.min(parallel, count),
    repeat: 1,
    strict,
    timeoutMs: Math.round(timeout * 1e3),
    tokenizer: false,
    maxProbes: 20
  };
}
var ab = ArrayBuffer;
var u8 = Uint8Array;
var u16 = Uint16Array;
var i16 = Int16Array;
var i32 = Int32Array;
var slc = function(v, s, e) {
  if (u8.prototype.slice)
    return u8.prototype.slice.call(v, s, e);
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  var n = new u8(e - s);
  n.set(v.subarray(s, e));
  return n;
};
var fill = function(v, n, s, e) {
  if (u8.prototype.fill)
    return u8.prototype.fill.call(v, n, s, e);
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  for (; s < e; ++s)
    v[s] = n;
  return v;
};
var cpw = function(v, t, s, e) {
  if (u8.prototype.copyWithin)
    return u8.prototype.copyWithin.call(v, t, s, e);
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  while (s < e) {
    v[t++] = v[s++];
  }
};
var ec = [
  "invalid zstd data",
  "window size too large (>2046MB)",
  "invalid block type",
  "FSE accuracy too high",
  "match distance too far back",
  "unexpected EOF"
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var rb = function(d, b, n) {
  var i = 0, o = 0;
  for (; i < n; ++i)
    o |= d[b++] << (i << 3);
  return o;
};
var b4 = function(d, b) {
  return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
};
var rzfh = function(dat, w) {
  var n3 = dat[0] | dat[1] << 8 | dat[2] << 16;
  if (n3 == 3126568 && dat[3] == 253) {
    var flg = dat[4];
    var ss = flg >> 5 & 1, cc = flg >> 2 & 1, df = flg & 3, fcf = flg >> 6;
    if (flg & 8)
      err(0);
    var bt = 6 - ss;
    var db = df == 3 ? 4 : df;
    var di = rb(dat, bt, db);
    bt += db;
    var fsb = fcf ? 1 << fcf : ss;
    var fss = rb(dat, bt, fsb) + (fcf == 1 && 256);
    var ws = fss;
    if (!ss) {
      var wb = 1 << 10 + (dat[5] >> 3);
      ws = wb + (wb >> 3) * (dat[5] & 7);
    }
    if (ws > 2145386496)
      err(1);
    var buf = new u8((w == 1 ? fss || ws : w ? 0 : ws) + 12);
    buf[0] = 1, buf[4] = 4, buf[8] = 8;
    return {
      b: bt + fsb,
      y: 0,
      l: 0,
      d: di,
      w: w && w != 1 ? w : buf.subarray(12),
      e: ws,
      o: new i32(buf.buffer, 0, 3),
      u: fss,
      c: cc,
      m: Math.min(131072, ws)
    };
  } else if ((n3 >> 4 | dat[3] << 20) == 25481893) {
    return b4(dat, 4) + 8;
  }
  err(0);
};
var msb = function(val) {
  var bits = 0;
  for (; 1 << bits <= val; ++bits)
    ;
  return bits - 1;
};
var rfse = function(dat, bt, mal) {
  var tpos = (bt << 3) + 4;
  var al = (dat[bt] & 15) + 5;
  if (al > mal)
    err(3);
  var sz = 1 << al;
  var probs = sz, sym = -1, re = -1, i = -1, ht = sz;
  var buf = new ab(512 + (sz << 2));
  var freq = new i16(buf, 0, 256);
  var dstate = new u16(buf, 0, 256);
  var nstate = new u16(buf, 512, sz);
  var bb1 = 512 + (sz << 1);
  var syms = new u8(buf, bb1, sz);
  var nbits = new u8(buf, bb1 + sz);
  while (sym < 255 && probs > 0) {
    var bits = msb(probs + 1);
    var cbt = tpos >> 3;
    var msk = (1 << bits + 1) - 1;
    var val = (dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (tpos & 7) & msk;
    var msk1fb = (1 << bits) - 1;
    var msv = msk - probs - 1;
    var sval = val & msk1fb;
    if (sval < msv)
      tpos += bits, val = sval;
    else {
      tpos += bits + 1;
      if (val > msk1fb)
        val -= msv;
    }
    freq[++sym] = --val;
    if (val == -1) {
      probs += val;
      syms[--ht] = sym;
    } else
      probs -= val;
    if (!val) {
      do {
        var rbt = tpos >> 3;
        re = (dat[rbt] | dat[rbt + 1] << 8) >> (tpos & 7) & 3;
        tpos += 2;
        sym += re;
      } while (re == 3);
    }
  }
  if (sym > 255 || probs)
    err(0);
  var sympos = 0;
  var sstep = (sz >> 1) + (sz >> 3) + 3;
  var smask = sz - 1;
  for (var s = 0; s <= sym; ++s) {
    var sf = freq[s];
    if (sf < 1) {
      dstate[s] = -sf;
      continue;
    }
    for (i = 0; i < sf; ++i) {
      syms[sympos] = s;
      do {
        sympos = sympos + sstep & smask;
      } while (sympos >= ht);
    }
  }
  if (sympos)
    err(0);
  for (i = 0; i < sz; ++i) {
    var ns = dstate[syms[i]]++;
    var nb = nbits[i] = al - msb(ns);
    nstate[i] = (ns << nb) - sz;
  }
  return [tpos + 7 >> 3, {
    b: al,
    s: syms,
    n: nbits,
    t: nstate
  }];
};
var rhu = function(dat, bt) {
  var i = 0, wc = -1;
  var buf = new u8(292), hb = dat[bt];
  var hw = buf.subarray(0, 256);
  var rc = buf.subarray(256, 268);
  var ri = new u16(buf.buffer, 268);
  if (hb < 128) {
    var _a = rfse(dat, bt + 1, 6), ebt = _a[0], fdt = _a[1];
    bt += hb;
    var epos = ebt << 3;
    var lb = dat[bt];
    if (!lb)
      err(0);
    var st1 = 0, st2 = 0, btr1 = fdt.b, btr2 = btr1;
    var fpos = (++bt << 3) - 8 + msb(lb);
    for (; ; ) {
      fpos -= btr1;
      if (fpos < epos)
        break;
      var cbt = fpos >> 3;
      st1 += (dat[cbt] | dat[cbt + 1] << 8) >> (fpos & 7) & (1 << btr1) - 1;
      hw[++wc] = fdt.s[st1];
      fpos -= btr2;
      if (fpos < epos)
        break;
      cbt = fpos >> 3;
      st2 += (dat[cbt] | dat[cbt + 1] << 8) >> (fpos & 7) & (1 << btr2) - 1;
      hw[++wc] = fdt.s[st2];
      btr1 = fdt.n[st1];
      st1 = fdt.t[st1];
      btr2 = fdt.n[st2];
      st2 = fdt.t[st2];
    }
    if (++wc > 255)
      err(0);
  } else {
    wc = hb - 127;
    for (; i < wc; i += 2) {
      var byte = dat[++bt];
      hw[i] = byte >> 4;
      hw[i + 1] = byte & 15;
    }
    ++bt;
  }
  var wes = 0;
  for (i = 0; i < wc; ++i) {
    var wt = hw[i];
    if (wt > 11)
      err(0);
    wes += wt && 1 << wt - 1;
  }
  var mb = msb(wes) + 1;
  var ts = 1 << mb;
  var rem = ts - wes;
  if (rem & rem - 1)
    err(0);
  hw[wc++] = msb(rem) + 1;
  for (i = 0; i < wc; ++i) {
    var wt = hw[i];
    ++rc[hw[i] = wt && mb + 1 - wt];
  }
  var hbuf = new u8(ts << 1);
  var syms = hbuf.subarray(0, ts), nb = hbuf.subarray(ts);
  ri[mb] = 0;
  for (i = mb; i > 0; --i) {
    var pv = ri[i];
    fill(nb, i, pv, ri[i - 1] = pv + rc[i] * (1 << mb - i));
  }
  if (ri[0] != ts)
    err(0);
  for (i = 0; i < wc; ++i) {
    var bits = hw[i];
    if (bits) {
      var code = ri[bits];
      fill(syms, i, code, ri[bits] = code + (1 << mb - bits));
    }
  }
  return [bt, {
    n: nb,
    b: mb,
    s: syms
  }];
};
var dllt = rfse(/* @__PURE__ */ new u8([
  81,
  16,
  99,
  140,
  49,
  198,
  24,
  99,
  12,
  33,
  196,
  24,
  99,
  102,
  102,
  134,
  70,
  146,
  4
]), 0, 6)[1];
var dmlt = rfse(/* @__PURE__ */ new u8([
  33,
  20,
  196,
  24,
  99,
  140,
  33,
  132,
  16,
  66,
  8,
  33,
  132,
  16,
  66,
  8,
  33,
  68,
  68,
  68,
  68,
  68,
  68,
  68,
  68,
  36,
  9
]), 0, 6)[1];
var doct = rfse(/* @__PURE__ */ new u8([
  32,
  132,
  16,
  66,
  102,
  70,
  68,
  68,
  68,
  68,
  36,
  73,
  2
]), 0, 5)[1];
var b2bl = function(b, s) {
  var len = b.length, bl = new i32(len);
  for (var i = 0; i < len; ++i) {
    bl[i] = s;
    s += 1 << b[i];
  }
  return bl;
};
var llb = /* @__PURE__ */ new u8((/* @__PURE__ */ new i32([
  0,
  0,
  0,
  0,
  16843009,
  50528770,
  134678020,
  202050057,
  269422093
])).buffer, 0, 36);
var llbl = /* @__PURE__ */ b2bl(llb, 0);
var mlb = /* @__PURE__ */ new u8((/* @__PURE__ */ new i32([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  16843009,
  50528770,
  117769220,
  185207048,
  252579084,
  16
])).buffer, 0, 53);
var mlbl = /* @__PURE__ */ b2bl(mlb, 3);
var dhu = function(dat, out, hu) {
  var len = dat.length, ss = out.length, lb = dat[len - 1], msk = (1 << hu.b) - 1, eb = -hu.b;
  if (!lb)
    err(0);
  var st = 0, btr = hu.b, pos = (len << 3) - 8 + msb(lb) - btr, i = -1;
  for (; pos > eb && i < ss; ) {
    var cbt = pos >> 3;
    var val = (dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (pos & 7);
    st = (st << btr | val) & msk;
    out[++i] = hu.s[st];
    pos -= btr = hu.n[st];
  }
  if (pos != eb || i + 1 != ss)
    err(0);
};
var dhu4 = function(dat, out, hu) {
  var bt = 6;
  var ss = out.length, sz1 = ss + 3 >> 2, sz2 = sz1 << 1, sz3 = sz1 + sz2;
  dhu(dat.subarray(bt, bt += dat[0] | dat[1] << 8), out.subarray(0, sz1), hu);
  dhu(dat.subarray(bt, bt += dat[2] | dat[3] << 8), out.subarray(sz1, sz2), hu);
  dhu(dat.subarray(bt, bt += dat[4] | dat[5] << 8), out.subarray(sz2, sz3), hu);
  dhu(dat.subarray(bt), out.subarray(sz3), hu);
};
var rzb = function(dat, st, out) {
  var _a;
  var bt = st.b;
  var b0 = dat[bt], btype = b0 >> 1 & 3;
  st.l = b0 & 1;
  var sz = b0 >> 3 | dat[bt + 1] << 5 | dat[bt + 2] << 13;
  var ebt = (bt += 3) + sz;
  if (btype == 1) {
    if (bt >= dat.length)
      return;
    st.b = bt + 1;
    if (out) {
      fill(out, dat[bt], st.y, st.y += sz);
      return out;
    }
    return fill(new u8(sz), dat[bt]);
  }
  if (ebt > dat.length)
    return;
  if (btype == 0) {
    st.b = ebt;
    if (out) {
      out.set(dat.subarray(bt, ebt), st.y);
      st.y += sz;
      return out;
    }
    return slc(dat, bt, ebt);
  }
  if (btype == 2) {
    var b3 = dat[bt], lbt = b3 & 3, sf = b3 >> 2 & 3;
    var lss = b3 >> 4, lcs = 0, s4 = 0;
    if (lbt < 2) {
      if (sf & 1)
        lss |= dat[++bt] << 4 | (sf & 2 && dat[++bt] << 12);
      else
        lss = b3 >> 3;
    } else {
      s4 = sf;
      if (sf < 2)
        lss |= (dat[++bt] & 63) << 4, lcs = dat[bt] >> 6 | dat[++bt] << 2;
      else if (sf == 2)
        lss |= dat[++bt] << 4 | (dat[++bt] & 3) << 12, lcs = dat[bt] >> 2 | dat[++bt] << 6;
      else
        lss |= dat[++bt] << 4 | (dat[++bt] & 63) << 12, lcs = dat[bt] >> 6 | dat[++bt] << 2 | dat[++bt] << 10;
    }
    ++bt;
    var buf = out ? out.subarray(st.y, st.y + st.m) : new u8(st.m);
    var spl = buf.length - lss;
    if (lbt == 0)
      buf.set(dat.subarray(bt, bt += lss), spl);
    else if (lbt == 1)
      fill(buf, dat[bt++], spl);
    else {
      var hu = st.h;
      if (lbt == 2) {
        var hud = rhu(dat, bt);
        lcs += bt - (bt = hud[0]);
        st.h = hu = hud[1];
      } else if (!hu)
        err(0);
      (s4 ? dhu4 : dhu)(dat.subarray(bt, bt += lcs), buf.subarray(spl), hu);
    }
    var ns = dat[bt++];
    if (ns) {
      if (ns == 255)
        ns = (dat[bt++] | dat[bt++] << 8) + 32512;
      else if (ns > 127)
        ns = ns - 128 << 8 | dat[bt++];
      var scm = dat[bt++];
      if (scm & 3)
        err(0);
      var dts = [dmlt, doct, dllt];
      for (var i = 2; i > -1; --i) {
        var md = scm >> (i << 1) + 2 & 3;
        if (md == 1) {
          var rbuf = new u8([0, 0, dat[bt++]]);
          dts[i] = {
            s: rbuf.subarray(2, 3),
            n: rbuf.subarray(0, 1),
            t: new u16(rbuf.buffer, 0, 1),
            b: 0
          };
        } else if (md == 2) {
          _a = rfse(dat, bt, 9 - (i & 1)), bt = _a[0], dts[i] = _a[1];
        } else if (md == 3) {
          if (!st.t)
            err(0);
          dts[i] = st.t[i];
        }
      }
      var _b = st.t = dts, mlt = _b[0], oct = _b[1], llt = _b[2];
      var lb = dat[ebt - 1];
      if (!lb)
        err(0);
      var spos = (ebt << 3) - 8 + msb(lb) - llt.b, cbt = spos >> 3, oubt = 0;
      var lst = (dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << llt.b) - 1;
      cbt = (spos -= oct.b) >> 3;
      var ost = (dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << oct.b) - 1;
      cbt = (spos -= mlt.b) >> 3;
      var mst = (dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << mlt.b) - 1;
      for (++ns; --ns; ) {
        var llc = llt.s[lst];
        var lbtr = llt.n[lst];
        var mlc = mlt.s[mst];
        var mbtr = mlt.n[mst];
        var ofc = oct.s[ost];
        var obtr = oct.n[ost];
        cbt = (spos -= ofc) >> 3;
        var ofp = 1 << ofc;
        var off = ofp + ((dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16 | dat[cbt + 3] << 24) >>> (spos & 7) & ofp - 1);
        cbt = (spos -= mlb[mlc]) >> 3;
        var ml = mlbl[mlc] + ((dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (spos & 7) & (1 << mlb[mlc]) - 1);
        cbt = (spos -= llb[llc]) >> 3;
        var ll = llbl[llc] + ((dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (spos & 7) & (1 << llb[llc]) - 1);
        cbt = (spos -= lbtr) >> 3;
        lst = llt.t[lst] + ((dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << lbtr) - 1);
        cbt = (spos -= mbtr) >> 3;
        mst = mlt.t[mst] + ((dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << mbtr) - 1);
        cbt = (spos -= obtr) >> 3;
        ost = oct.t[ost] + ((dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << obtr) - 1);
        if (off > 3) {
          st.o[2] = st.o[1];
          st.o[1] = st.o[0];
          st.o[0] = off -= 3;
        } else {
          var idx = off - (ll != 0);
          if (idx) {
            off = idx == 3 ? st.o[0] - 1 : st.o[idx];
            if (idx > 1)
              st.o[2] = st.o[1];
            st.o[1] = st.o[0];
            st.o[0] = off;
          } else
            off = st.o[0];
        }
        for (var i = 0; i < ll; ++i) {
          buf[oubt + i] = buf[spl + i];
        }
        oubt += ll, spl += ll;
        var stin = oubt - off;
        if (stin < 0) {
          var len = -stin;
          var bs = st.e + stin;
          if (len > ml)
            len = ml;
          for (var i = 0; i < len; ++i) {
            buf[oubt + i] = st.w[bs + i];
          }
          oubt += len, ml -= len, stin = 0;
        }
        for (var i = 0; i < ml; ++i) {
          buf[oubt + i] = buf[stin + i];
        }
        oubt += ml;
      }
      if (oubt != spl) {
        while (spl < buf.length) {
          buf[oubt++] = buf[spl++];
        }
      } else
        oubt = buf.length;
      if (out)
        st.y += oubt;
      else
        buf = slc(buf, 0, oubt);
    } else if (out) {
      st.y += lss;
      if (spl) {
        for (var i = 0; i < lss; ++i) {
          buf[i] = buf[spl + i];
        }
      }
    } else if (spl)
      buf = slc(buf, spl);
    st.b = ebt;
    return buf;
  }
  err(2);
};
var cct = function(bufs, ol) {
  if (bufs.length == 1)
    return bufs[0];
  var buf = new u8(ol);
  for (var i = 0, b = 0; i < bufs.length; ++i) {
    var chk = bufs[i];
    buf.set(chk, b);
    b += chk.length;
  }
  return buf;
};
function decompress(dat, buf) {
  var bufs = [], nb = +!buf;
  var bt = 0, ol = 0;
  for (; dat.length; ) {
    var st = rzfh(dat, nb || buf);
    if (typeof st == "object") {
      if (nb) {
        buf = null;
        if (st.w.length == st.u) {
          bufs.push(buf = st.w);
          ol += st.u;
        }
      } else {
        bufs.push(buf);
        st.e = 0;
      }
      for (; !st.l; ) {
        var blk = rzb(dat, st, buf);
        if (!blk)
          err(5);
        if (buf)
          st.e = st.y;
        else {
          bufs.push(blk);
          ol += blk.length;
          cpw(st.w, 0, blk.length);
          st.w.set(blk, st.w.length - blk.length);
        }
      }
      bt = st.b + st.c * 4;
    } else
      bt = st;
    dat = dat.subarray(bt);
  }
  return cct(bufs, ol);
}
function cacheRoot() {
  const home = (0, import_node_os.homedir)();
  const root = process.env.XDG_CACHE_HOME || (process.platform === "darwin" ? (0, import_node_path2.join)(home, "Library/Caches") : process.platform === "win32" ? process.env.LOCALAPPDATA || (0, import_node_path2.join)(home, "AppData/Local") : (0, import_node_path2.join)(home, ".cache"));
  return (0, import_node_path2.join)(root, "lmfpd");
}
function decodeDetector(data) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const headerLength = view.getUint32(0, true), start = Math.ceil((4 + headerLength) / 4) * 4;
  const count = (data.length - start) / 4;
  const raw = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++)
    for (let b = 0; b < 4; b++)
      raw[i * 4 + b] = data[start + b * count + i];
  const little = new DataView(raw.buffer), floats = new Float32Array(count);
  for (let i = 0; i < count; i++)
    floats[i] = little.getFloat32(i * 4, true);
  return JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + headerLength)), (_, value) => value && typeof value === "object" && "$f32" in value ? Array.from(floats.subarray(value.$f32, value.$f32 + value.n)) : value);
}
var DEFAULT_DATA_URLS = [
  "https://lm.ikale.io/data/",
  "https://cdn.jsdmirror.com/npm/lmfpd-data@latest/"
];
var DATA_SCHEMA = "lmfpd-data-v1";
var DETECTOR_SCHEMA = "shared-detector-v2";
var DETECTOR = "shared_detector.bin";
var text = (bytes) => new TextDecoder().decode(bytes);
var message = (error) => error instanceof Error ? error.message : String(error);
function referenceData(bank, detector) {
  if (!Array.isArray(bank?.models) || !supportsSharedDetector(bank, detector)) {
    throw new Error("The reference bank does not match its detector.");
  }
  return { bank, detector };
}
async function readDir(dir) {
  const read = async (name, parse) => {
    const path = (0, import_node_path.join)(dir, name);
    try {
      return parse(await (0, import_promises.readFile)(path));
    } catch {
      throw new Error(`Cannot read ${path}.`);
    }
  };
  return referenceData(await read("unified_bank.json", (bytes) => JSON.parse(text(bytes))), await read(DETECTOR, decodeDetector));
}
async function readCache(path) {
  try {
    const [bytes, info] = await Promise.all([(0, import_promises.readFile)(path), (0, import_promises.stat)(path)]);
    const length = bytes.readUInt32LE(0);
    const bundle = JSON.parse(text(bytes.subarray(4, 4 + length)));
    const data = referenceData(bundle, decodeDetector(bytes.subarray(4 + length)));
    return { data, version: bundle.files[DETECTOR].sha256, checkedAt: info.mtimeMs };
  } catch {
    return;
  }
}
async function writeCache(path, bundle, detector) {
  const length = Buffer.alloc(4);
  length.writeUInt32LE(bundle.length);
  const staging = `${path}.tmp-${(0, import_node_crypto.randomBytes)(8).toString("hex")}`;
  try {
    await (0, import_promises.mkdir)((0, import_node_path.dirname)(path), { recursive: true });
    await (0, import_promises.writeFile)(staging, Buffer.concat([length, bundle, detector]));
    await (0, import_promises.rename)(staging, path);
  } catch {
    await (0, import_promises.rm)(staging, { force: true }).catch(() => {
    });
  }
}
async function download(url, timeoutMs) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok)
    throw new Error(`HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}
async function refresh(sources, cachePath, cachedVersion) {
  const failures = [];
  for (const source of sources) {
    try {
      const bundleBytes = await download(`${source}bundle.json`, 1e4);
      const bundle = JSON.parse(text(bundleBytes));
      if (bundle.schema !== DATA_SCHEMA || bundle.detector_schema !== DETECTOR_SCHEMA) {
        throw new Error(`data schema ${bundle.schema}/${bundle.detector_schema} is not supported by this SDK version. Upgrade lmfpd.`);
      }
      const file = bundle.files[DETECTOR];
      if (file.sha256 === cachedVersion) {
        const now = /* @__PURE__ */ new Date();
        await (0, import_promises.utimes)(cachePath, now, now).catch(() => {
        });
        return;
      }
      const parts = [];
      for (const part of file.parts)
        parts.push(await download(`${source}chunks/${part}`, 12e4));
      const detectorBytes = decompress(Buffer.concat(parts));
      const data = referenceData(bundle, decodeDetector(detectorBytes));
      await writeCache(cachePath, bundleBytes, detectorBytes);
      return data;
    } catch (error) {
      failures.push(`${source} (${message(error)})`);
    }
  }
  throw new Error(`lmfpd: cannot download reference data from ${failures.join(", ")}`);
}
async function loadData(source = DEFAULT_DATA_URLS, cachePath = (0, import_node_path.join)(cacheRoot(), "data.bin"), ttl = 86400) {
  const sources = typeof source === "string" ? [source] : source;
  if (sources.length === 1 && !/^https?:\/\//i.test(sources[0]))
    return readDir(sources[0]);
  const cached = await readCache(cachePath);
  if (!cached)
    return await refresh(sources, cachePath);
  if (Date.now() - cached.checkedAt >= ttl * 1e3)
    refresh(sources, cachePath, cached.version).catch(() => {
    });
  return cached.data;
}
var canonicalSample = (sample) => ({
  state: sample.state,
  text: sample.text,
  raw_text: sample.rawText,
  count: sample.count,
  expected_count: sample.expectedCount,
  first_byte_ms: sample.firstByteMs ?? null,
  response_model: sample.responseModel ?? null,
  response_id: sample.responseId ?? null,
  error: sample.error ?? null
});
var createDetector;
var Detector = class _Detector {
  static {
    createDetector = (data) => new _Detector(data);
  }
  #data;
  builtAt;
  constructor(data) {
    this.#data = data;
    this.builtAt = data.bank.built_at;
  }
  analyze(outputs, options = {}) {
    return analyzeOutputs(outputs, this.#data.bank, this.#data.detector, options.strict ?? false);
  }
  async detect(config, { signal, onSample } = {}) {
    const options = detectOptions(config);
    if (signal?.aborted)
      return { challenges: [], samples: [], analysis: null, error: "Cancelled. This round was not scored." };
    const round = newRound(1, generateChallenges(options.count));
    const emit = onSample ? (index) => {
      try {
        onSample(index, canonicalSample(round.samples[index]));
      } catch (error) {
        queueMicrotask(() => {
          throw error;
        });
      }
    } : () => {
    };
    round.samples.forEach((_, index) => emit(index));
    await runRound(round, options, this.#data.bank, this.#data.detector, signal ?? new AbortController().signal, emit);
    return {
      challenges: round.challenges,
      samples: round.samples.map(canonicalSample),
      analysis: round.analysis ? canonicalAnalysis(round.analysis) : null,
      error: round.error ?? null
    };
  }
};
async function loadDetector(options = {}) {
  return createDetector(await loadData(options.source, options.cache, options.ttl));
}
function generateChallenges2(count = 3) {
  if (!Number.isSafeInteger(count) || count < 1 || count > 3)
    throw new Error("count must be an integer from 1 to 3.");
  return generateChallenges(count);
}

// src/sdk.ts
var globals = globalThis;
if (!globals.crypto?.getRandomValues) {
  globals.crypto = import_node_crypto2.webcrypto;
}
function cacheFile() {
  const base = process.env.AICODE_DATA_DIR || (0, import_node_path3.join)((0, import_node_os2.homedir)(), ".aicode");
  return (0, import_node_path3.join)(base, "lmfpd", "data.bin");
}
var TTL_SECONDS = 3600;
async function loadReference(refresh2 = false) {
  if (refresh2) await (0, import_promises2.rm)(cacheFile(), { force: true });
  return loadDetector({ cache: cacheFile(), ttl: TTL_SECONDS });
}
function makeChallenges(count) {
  return generateChallenges2(count);
}
function score2(detector, outputs, strict) {
  const analysis = detector.analyze(outputs, { strict });
  return { ...analysis, results: analysis.results ?? [] };
}

// src/handlers/analyze.ts
var DECISION_TEXT = {
  scored: "\u5DF2\u8BC4\u5206",
  partial: "\u90E8\u5206\u6837\u672C\u6392\u540D",
  unscorable: "\u6837\u672C\u4E0D\u8DB3\uFF0C\u65E0\u6CD5\u8BC4\u5206",
  not_model: "\u4E0D\u50CF\u8BED\u8A00\u6A21\u578B\u56DE\u7B54"
};
var analyze = async (args) => {
  const raw = Array.isArray(args.outputs) ? args.outputs : [];
  if (raw.length < 1 || raw.length > 3) throw new Error("outputs \u9700\u8981 1 \u5230 3 \u6761");
  const outputs = raw.map((item, index) => {
    const text2 = typeof item?.text === "string" ? item.text : "";
    const expected = Number(item?.expected_count);
    if (!Number.isSafeInteger(expected) || expected <= 0) {
      throw new Error(`\u7B2C ${index + 1} \u6761\u7684 expected_count \u5FC5\u987B\u662F\u6B63\u6574\u6570`);
    }
    return { text: text2, expected_count: expected };
  });
  const strict = args.strict === true;
  const detector = await loadReference(args.refresh === true);
  const analysis = score2(detector, outputs, strict);
  return {
    ok: true,
    builtAt: detector.builtAt,
    decision: analysis.decision,
    decisionText: DECISION_TEXT[analysis.decision] ?? analysis.decision,
    prediction: analysis.prediction || null,
    predictionName: analysis.prediction_name || null,
    family: analysis.family_prediction_name || null,
    probability: typeof analysis.probability === "number" ? Number(analysis.probability.toPrecision(3)) : null,
    candidates: analysis.results.slice(0, 10).map((candidate) => ({
      model: candidate.model,
      display_name: candidate.display_name,
      family: candidate.family,
      score: Math.round(candidate.score * 1e4) / 1e4,
      probability: typeof candidate.probability === "number" ? Number(candidate.probability.toPrecision(3)) : null
    })),
    usedOutputs: analysis.used_outputs,
    diagnostics: analysis.diagnostics,
    evidence: analysis.evidence,
    note: "\u7ED3\u679C\u662F\u53C2\u8003\u5E93\u5185\u7684\u95ED\u96C6\u7EDF\u8BA1\u6392\u5E8F\uFF0C\u53EF\u80FD\u51FA\u9519\uFF0C\u4E0D\u80FD\u8BC1\u660E\u6216\u5426\u5B9A API \u6216\u6A21\u578B\u7684\u771F\u4F2A\u3002"
  };
};

// src/handlers/challenges.ts
var challenges = async (args) => {
  const count = Math.min(3, Math.max(1, Number(args.count ?? 3)));
  return { challenges: makeChallenges(count) };
};

// src/model.ts
var import_plugin_sdk = __toESM(require_dist());
async function listProviders() {
  const result = await (0, import_plugin_sdk.hostCall)("host.model.listProviders", {});
  return Array.isArray(result?.providers) ? result.providers : [];
}
async function listModels(providerId) {
  const result = await (0, import_plugin_sdk.hostCall)("host.model.listModels", { providerId });
  return Array.isArray(result?.models) ? result.models : [];
}
async function sampleModel(options) {
  const { providerId, model, prompt } = options;
  const timeoutMs = options.timeoutMs ?? 75e3;
  const params = { maxOutputTokens: options.maxOutputTokens ?? 4096 };
  if (options.effort) params.reasoningEffort = options.effort;
  const created = await (0, import_plugin_sdk.hostCall)("host.model.create", { providerId, model });
  const handleId = created?.handle ?? created?.handleId;
  if (!handleId) throw new Error("\u5BBF\u4E3B\u6CA1\u6709\u8FD4\u56DE\u6A21\u578B\u53E5\u67C4");
  try {
    const started = await (0, import_plugin_sdk.hostCall)("host.model.start", {
      handleId,
      messages: [{ role: "user", content: prompt }],
      params
    });
    const streamId = started?.streamId;
    if (!streamId) throw new Error("\u5BBF\u4E3B\u6CA1\u6709\u8FD4\u56DE\u6D41 ID");
    const deadline = Date.now() + timeoutMs;
    let cursor;
    let text2 = "";
    for (; ; ) {
      if (Date.now() > deadline) {
        await (0, import_plugin_sdk.hostCall)("host.model.cancel", { streamId }).catch(() => void 0);
        throw new Error(`\u91C7\u6837\u8D85\u65F6\uFF08${Math.round(timeoutMs / 1e3)} \u79D2\uFF09`);
      }
      const read = await (0, import_plugin_sdk.hostCall)("host.model.read", {
        streamId,
        cursor,
        waitMs: 2e4
      });
      for (const event of read?.events ?? []) {
        if (event?.type === "text" && typeof event.text === "string") text2 += event.text;
      }
      cursor = read?.cursor;
      if (!read?.done) continue;
      if (read.status !== "success") {
        throw new Error(read?.error?.message || `\u91C7\u6837\u5931\u8D25\uFF08${read?.status ?? "unknown"}\uFF09`);
      }
      const final = read.final ?? {};
      return {
        text: typeof final.content === "string" && final.content ? final.content : text2,
        outputTokens: Number(final.usage?.output ?? 0),
        stopReason: typeof final.stopReason === "string" ? final.stopReason : void 0
      };
    }
  } finally {
    await (0, import_plugin_sdk.hostCall)("host.model.close", { handleId }).catch(() => void 0);
  }
}

// src/handlers/detect.ts
var DECISION_TEXT2 = {
  scored: "\u5DF2\u8BC4\u5206",
  partial: "\u90E8\u5206\u6837\u672C\u6392\u540D",
  unscorable: "\u6837\u672C\u4E0D\u8DB3\uFF0C\u65E0\u6CD5\u8BC4\u5206",
  not_model: "\u4E0D\u50CF\u8BED\u8A00\u6A21\u578B\u56DE\u7B54"
};
function topCandidates(analysis, limit = 10) {
  return analysis.results.slice(0, limit).map((candidate) => ({
    model: candidate.model,
    display_name: candidate.display_name,
    family: candidate.family,
    score: Math.round(candidate.score * 1e4) / 1e4,
    probability: typeof candidate.probability === "number" ? Number(candidate.probability.toPrecision(3)) : null
  }));
}
var detect = async (args) => {
  const providerId = String(args.providerId ?? "").trim();
  const model = String(args.model ?? "").trim();
  if (!providerId || !model) throw new Error("providerId \u548C model \u5FC5\u586B");
  const count = Math.min(3, Math.max(1, Number(args.count ?? 3)));
  const strict = args.strict === true;
  if (strict && count !== 3) throw new Error("strict \u6A21\u5F0F\u8981\u6C42 count=3");
  const logs = [`\u53C2\u8003\u5E93: ${args.refresh === true ? "\u5F3A\u5236\u5237\u65B0" : "\u4F7F\u7528\u7F13\u5B58"}`];
  const detector = await loadReference(args.refresh === true);
  const challenges2 = makeChallenges(count);
  logs.push(`\u91C7\u6837 ${providerId} / ${model}\uFF0C${count} \u6761`);
  const settled = await Promise.all(
    challenges2.map(async (challenge) => {
      try {
        const sample = await sampleModel({
          providerId,
          model,
          prompt: challenge.prompt,
          effort: typeof args.effort === "string" && args.effort ? args.effort : void 0,
          maxOutputTokens: args.maxOutputTokens ? Number(args.maxOutputTokens) : void 0
        });
        return { challenge, text: sample.text, error: null };
      } catch (error) {
        return { challenge, text: "", error: error instanceof Error ? error.message : String(error) };
      }
    })
  );
  const outputs = settled.map((item) => ({
    text: item.text,
    expected_count: item.challenge.expected_count
  }));
  const analysis = score2(detector, outputs, strict);
  const samples = settled.map((item) => ({
    expected_count: item.challenge.expected_count,
    error: item.error
  }));
  return {
    ok: true,
    builtAt: detector.builtAt,
    decision: analysis.decision,
    decisionText: DECISION_TEXT2[analysis.decision] ?? analysis.decision,
    prediction: analysis.prediction || null,
    predictionName: analysis.prediction_name || null,
    family: analysis.family_prediction_name || null,
    probability: typeof analysis.probability === "number" ? Number(analysis.probability.toPrecision(3)) : null,
    candidates: topCandidates(analysis),
    usedOutputs: analysis.used_outputs,
    evidence: analysis.evidence,
    samples,
    note: "\u7ED3\u679C\u662F\u53C2\u8003\u5E93\u5185\u7684\u95ED\u96C6\u7EDF\u8BA1\u6392\u5E8F\uFF0C\u53EF\u80FD\u51FA\u9519\uFF0C\u4E0D\u80FD\u8BC1\u660E\u6216\u5426\u5B9A API \u6216\u6A21\u578B\u7684\u771F\u4F2A\u3002",
    logs: [...logs, `\u6709\u6548\u6837\u672C ${analysis.used_outputs}/${count}`]
  };
};

// src/handlers/reference.ts
var reference = async (args) => {
  const detector = await loadReference(args.refresh === true);
  return { builtAt: detector.builtAt };
};

// src/handlers/targets.ts
var targets = async (args) => {
  const providerId = typeof args.providerId === "string" ? args.providerId.trim() : "";
  if (providerId) {
    const all = await listModels(providerId);
    const models = all.filter((model) => !model.modelType || model.modelType === "chat");
    return {
      providerId,
      models: models.map((model) => ({
        id: model.id,
        supportsReasoning: model.supportsReasoning === true,
        reasoningLevels: model.reasoningLevels ?? []
      })),
      skipped: all.length - models.length
    };
  }
  const providers = (await listProviders()).filter(
    (provider) => provider.enabled !== false && provider.hasKey !== false
  );
  return {
    providers: providers.map((provider) => ({
      id: provider.id,
      name: provider.name ?? provider.id,
      isDefault: provider.isDefault === true,
      selectedModel: provider.selectedModel ?? provider.defaultModel ?? null,
      modelCount: provider.modelCount ?? null
    })),
    hint: providers.length ? "\u5E26 providerId \u518D\u8C03\u7528\u4E00\u6B21\u53EF\u5217\u51FA\u8BE5\u4F9B\u5E94\u5546\u7684\u804A\u5929\u6A21\u578B\u3002" : "\u6CA1\u6709\u5DF2\u542F\u7528\u4E14\u6709 Key \u7684\u4F9B\u5E94\u5546\u3002"
  };
};

// src/index.ts
(0, import_plugin_sdk2.definePlugin)({
  handlers: {
    "tools.analyze": analyze,
    "tools.challenges": challenges,
    "tools.detect": detect,
    "tools.reference": reference,
    "tools.targets": targets
  }
});
