import { d as defineComponent, r as ref, c as computed, o as onMounted, a as onUnmounted, b as openBlock, e as createElementBlock, f as createElementVNode, n as normalizeClass, t as toDisplayString, g as createCommentVNode, F as Fragment, h as renderList, i as createTextVNode, w as withDirectives, v as vModelText, j as vModelCheckbox, k as vModelRadio, l as createStaticVNode, m as createApp } from "./ui-DVkK4u_C.js";
const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "grid" };
const _hoisted_3 = { class: "card" };
const _hoisted_4 = { class: "v" };
const _hoisted_5 = { class: "card" };
const _hoisted_6 = { class: "v" };
const _hoisted_7 = { class: "card" };
const _hoisted_8 = { class: "v" };
const _hoisted_9 = { class: "card" };
const _hoisted_10 = { class: "v" };
const _hoisted_11 = { class: "actions" };
const _hoisted_12 = ["disabled"];
const _hoisted_13 = ["disabled"];
const _hoisted_14 = {
  key: 0,
  class: "hint err"
};
const _hoisted_15 = { class: "card-block" };
const _hoisted_16 = {
  class: "hint",
  style: { "display": "block", "margin": "2px 0 0" }
};
const _hoisted_17 = { style: { "display": "flex", "gap": "8px" } };
const _hoisted_18 = ["onClick"];
const _hoisted_19 = ["onClick"];
const _hoisted_20 = { class: "hint" };
const _hoisted_21 = {
  key: 1,
  class: "card-block"
};
const _hoisted_22 = {
  key: 0,
  class: "actions",
  style: { "margin": "0 0 14px" }
};
const _hoisted_23 = ["disabled", "onClick"];
const _hoisted_24 = { class: "field" };
const _hoisted_25 = ["placeholder"];
const _hoisted_26 = { class: "field" };
const _hoisted_27 = {
  key: 0,
  class: "hint err"
};
const _hoisted_28 = {
  class: "actions",
  style: { "margin": "10px 0 0" }
};
const _hoisted_29 = ["disabled"];
const _hoisted_30 = ["disabled"];
const _hoisted_31 = { class: "field" };
const _hoisted_32 = { class: "field" };
const _hoisted_33 = {
  key: 0,
  class: "hint err"
};
const _hoisted_34 = {
  class: "actions",
  style: { "margin": "10px 0 0" }
};
const _hoisted_35 = ["disabled"];
const _hoisted_36 = ["disabled"];
const _hoisted_37 = { class: "field" };
const _hoisted_38 = {
  class: "actions",
  style: { "margin": "0 0 14px" }
};
const _hoisted_39 = ["disabled"];
const _hoisted_40 = { class: "field" };
const _hoisted_41 = {
  key: 0,
  class: "hint"
};
const _hoisted_42 = {
  key: 1,
  class: "hint err"
};
const _hoisted_43 = {
  class: "actions",
  style: { "margin": "10px 0 0" }
};
const _hoisted_44 = ["disabled"];
const _hoisted_45 = ["disabled"];
const _hoisted_46 = { class: "card-block" };
const _hoisted_47 = { class: "field" };
const _hoisted_48 = ["placeholder"];
const _hoisted_49 = {
  class: "actions",
  style: { "margin": "0 0 12px" }
};
const _hoisted_50 = ["disabled"];
const _hoisted_51 = { class: "hint" };
const _hoisted_52 = { class: "setting-row" };
const _hoisted_53 = { class: "switch" };
const _hoisted_54 = { class: "engine-picker" };
const _hoisted_55 = ["value", "disabled"];
const _hoisted_56 = { class: "engine-option-main" };
const _hoisted_57 = { class: "engine-option-title" };
const _hoisted_58 = {
  key: 0,
  class: "engine-tag"
};
const _hoisted_59 = { class: "engine-option-desc" };
const _hoisted_60 = {
  key: 0,
  class: "engine-missing"
};
const _hoisted_61 = {
  key: 0,
  class: "hint warn"
};
const _hoisted_62 = {
  key: 1,
  class: "hint"
};
const _hoisted_63 = {
  key: 2,
  class: "install-guide"
};
const _hoisted_64 = { class: "field" };
const _hoisted_65 = ["max"];
const _hoisted_66 = {
  key: 3,
  class: "hint warn"
};
const _hoisted_67 = {
  key: 4,
  class: "hint"
};
const _hoisted_68 = {
  key: 5,
  class: "thread-list"
};
const _hoisted_69 = { class: "thread-name" };
const _hoisted_70 = { class: "file-meta" };
const _hoisted_71 = ["max", "placeholder", "value", "onInput"];
const _hoisted_72 = {
  class: "actions",
  style: { "margin": "18px 0 0" }
};
const _hoisted_73 = ["disabled"];
const _hoisted_74 = { class: "card-block" };
const _hoisted_75 = { class: "k" };
const _hoisted_76 = { class: "ability-text" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "config",
  setup(__props) {
    const api = window.aicode;
    const platforms = ref([]);
    const jobs = ref({ total: 0, downloading: 0, done: 0, failed: 0 });
    const downloadDirInput = ref("");
    const effectiveDir = ref("");
    const notifyInput = ref(true);
    const busy = ref(false);
    const errorLine = ref("");
    const editing = ref("");
    const globalThreadsInput = ref(16);
    const platformThreadInput = ref({});
    const threadInfo = ref(null);
    const engineInfo = ref(null);
    const engineInput = ref("auto");
    const enginePickerOptions = computed(() => {
      var _a, _b, _c, _d, _e;
      const items = (_b = (_a = engineInfo.value) == null ? void 0 : _a.items) != null ? _b : [];
      const find = (name) => items.find((item) => item.engine === name);
      const aria2 = find("aria2");
      const gopeed = find("gopeed");
      const curl = find("curl");
      return [
        {
          value: "auto",
          title: "自动",
          tag: "",
          desc: "按 aria2c → gopeed → curl 的顺序选第一个可用的",
          available: true
        },
        {
          value: "aria2",
          title: "aria2c",
          tag: "推荐",
          desc: "支持自定义请求头，最多 16 条连接",
          available: (_c = aria2 == null ? void 0 : aria2.available) != null ? _c : false
        },
        {
          value: "gopeed",
          title: "gopeed",
          tag: "",
          desc: "连接更多（实测约 35），但不能发自定义请求头",
          available: (_d = gopeed == null ? void 0 : gopeed.available) != null ? _d : false
        },
        {
          value: "curl",
          title: "curl",
          tag: "兜底",
          desc: "始终单连接，任何环境基本都有",
          available: (_e = curl == null ? void 0 : curl.available) != null ? _e : false
        }
      ];
    });
    const missingEngines = computed(
      () => {
        var _a, _b;
        return ((_b = (_a = engineInfo.value) == null ? void 0 : _a.items) != null ? _b : []).filter((item) => !item.available).map((item) => item.engine === "aria2" ? "aria2c" : item.engine);
      }
    );
    const threadWarningText = computed(() => {
      const info = threadInfo.value;
      if (!info) return "";
      const value = Number(globalThreadsInput.value);
      const max = effectiveMaxThreads.value;
      if (!Number.isFinite(value) || value < 1 || value > max) {
        return `全局并发需在 1 到 ${max} 之间`;
      }
      if (engineInput.value === "curl") {
        return "curl 不分片并发，无论设多少都只用 1 条连接。";
      }
      if (value >= max) {
        return engineInput.value === "gopeed" ? `已到 gopeed 实测上限 ${max} 条。并发过高时部分平台会限速。` : `已到 aria2 单服务器上限 ${max} 条。并发过高时部分平台会限速或直接拒绝。`;
      }
      return "";
    });
    const effectiveMaxThreads = computed(() => {
      var _a, _b, _c, _d;
      if (engineInput.value === "gopeed") return (_b = (_a = threadInfo.value) == null ? void 0 : _a.maxGopeed) != null ? _b : 35;
      if (engineInput.value === "curl") return 1;
      return (_d = (_c = threadInfo.value) == null ? void 0 : _c.maxConfigurable) != null ? _d : 16;
    });
    const loginMode = ref("cookie");
    const accountInput = ref("");
    const passwordInput = ref("");
    const phoneInput = ref("");
    const smsCodeInput = ref("");
    const smsHint = ref("");
    const countdown = ref(0);
    const credentialInput = ref("");
    const labelInput = ref("");
    const accountError = ref("");
    const toastText = ref("");
    const toastVisible = ref(false);
    const abilities = [
      { label: "解析分享", text: "10 家网盘都能识别，支持提取码，也能从「提取码: xxxx」这类文本里自动取" },
      { label: "浏览目录", text: "列出个人网盘目录，或按文件名搜索" },
      { label: "文件管理", text: "建文件夹、改名、移动、删除；删除前 AI 会先复述条目名与数量" },
      { label: "分享与转存", text: "为文件建分享链接；蓝奏优享没有建分享接口，蓝奏云没有转存接口" },
      { label: "上传", text: "按平台走各自的通道：OSS 分片、预签名、S3 直传或单次表单" },
      { label: "下载", text: "交给执行环境的 aria2c 多线程，不可用时退回 curl，都支持断点续传" },
      { label: "登录", text: "123 支持账号密码，迅雷与光鸭支持短信验证码，其余粘贴 Cookie" }
    ];
    const loggedCount = computed(() => platforms.value.filter((item) => item.loggedIn).length);
    const badgeText = computed(() => {
      if (busy.value) return "处理中";
      if (loggedCount.value === 0) return "未配置账号";
      return `${loggedCount.value} 个账号`;
    });
    const badgeClass = computed(() => {
      if (busy.value) return "busy";
      return loggedCount.value > 0 ? "running" : "";
    });
    const editingName = computed(
      () => {
        var _a, _b;
        return (_b = (_a = platforms.value.find((item) => item.platform === editing.value)) == null ? void 0 : _a.name) != null ? _b : "";
      }
    );
    const CREDENTIAL_HINT = {
      pan123: { label: "123 网盘令牌", placeholder: "粘贴 access_token（也可用上面的账号密码登录）" },
      baidu: { label: "百度 Cookie", placeholder: "必须包含 BDUSS=..." },
      xunlei: { label: "迅雷访问令牌", placeholder: "粘贴 access_token，或使用短信验证码登录" },
      pan115: { label: "115 Cookie", placeholder: "需含 UID / CID / SEID / KID" },
      c139: { label: "139 Cookie", placeholder: "需含 authorization 或 auth_token" },
      lanzou: { label: "蓝奏云 Cookie", placeholder: "需含 ylogin 与 phpdisk_info" },
      ilanzou: { label: "蓝奏优享凭据", placeholder: '{"appToken":"...","uuid":"..."} 或直接粘 appToken' },
      guangya: { label: "光鸭访问令牌", placeholder: "粘贴 access_token，或使用短信验证码登录" }
    };
    const credentialLabel = computed(
      () => {
        var _a, _b;
        return (_b = (_a = CREDENTIAL_HINT[editing.value]) == null ? void 0 : _a.label) != null ? _b : "Cookie 串";
      }
    );
    const credentialPlaceholder = computed(
      () => {
        var _a, _b;
        return (_b = (_a = CREDENTIAL_HINT[editing.value]) == null ? void 0 : _a.placeholder) != null ? _b : "从浏览器开发者工具复制 Cookie 请求头";
      }
    );
    const cookieHint = computed(
      () => "取法：电脑浏览器登录对应网盘后，开发者工具 → 网络 → 任一接口请求 → 复制 Cookie 请求头全部内容。灰底按钮支持已验证的登录方式（如短信验证码），不可用时才需要手动粘贴。"
    );
    function message(error) {
      return error instanceof Error ? error.message : String(error);
    }
    function onPlatformThreadInput(platform, event) {
      const raw = event.target.value.trim();
      const next = { ...platformThreadInput.value };
      if (!raw) {
        delete next[platform];
      } else {
        const num = Number(raw);
        next[platform] = Number.isFinite(num) ? Math.trunc(num) : "";
      }
      platformThreadInput.value = next;
    }
    function toast(text) {
      toastText.value = text;
      toastVisible.value = true;
      window.setTimeout(() => {
        toastVisible.value = false;
      }, 2200);
    }
    function applyStatus(status) {
      var _a, _b, _c, _d, _e, _f, _g, _h;
      platforms.value = status.platforms;
      jobs.value = status.jobs;
      effectiveDir.value = status.settings.effectiveDownloadDir || "";
      if (status.threads) {
        threadInfo.value = status.threads;
      }
      if (status.engine) {
        engineInfo.value = status.engine;
      }
      if (((_a = document.activeElement) == null ? void 0 : _a.tagName) !== "INPUT") {
        downloadDirInput.value = status.settings.downloadDir;
        notifyInput.value = status.settings.notifyOnFinish;
        globalThreadsInput.value = (_d = (_c = (_b = status.threads) == null ? void 0 : _b.global) != null ? _c : status.settings.globalThreads) != null ? _d : 16;
        platformThreadInput.value = { ...(_g = (_f = (_e = status.threads) == null ? void 0 : _e.byPlatform) != null ? _f : status.settings.threadsByPlatform) != null ? _g : {} };
        engineInput.value = (_h = status.settings.downloadEngine) != null ? _h : "auto";
      }
    }
    async function refresh() {
      try {
        const status = await api.invoke("ui.status", {});
        applyStatus(status);
        errorLine.value = "";
      } catch (error) {
        errorLine.value = "读取状态失败：" + message(error);
      }
    }
    async function saveSettings() {
      busy.value = true;
      try {
        const byPlatform = {};
        for (const [platform, value] of Object.entries(platformThreadInput.value)) {
          const num = Number(value);
          if (Number.isFinite(num) && num > 0) byPlatform[platform] = Math.trunc(num);
        }
        const result = await api.invoke("ui.saveSettings", {
          downloadDir: downloadDirInput.value.trim(),
          notifyOnFinish: notifyInput.value,
          globalThreads: Number(globalThreadsInput.value),
          threadsByPlatform: byPlatform,
          downloadEngine: engineInput.value
        });
        downloadDirInput.value = result.settings.downloadDir;
        await refresh();
        toast("设置已保存");
      } catch (error) {
        toast("保存失败：" + message(error));
      } finally {
        busy.value = false;
      }
    }
    const availableModes = computed(() => {
      const item = platforms.value.find((entry) => entry.platform === editing.value);
      if (!item) return [{ value: "cookie", label: "粘贴凭据" }];
      const modes = [];
      if (item.modes.cookie) modes.push({ value: "cookie", label: "粘贴凭据" });
      if (item.modes.password) modes.push({ value: "password", label: "账号密码" });
      if (item.modes.sms) modes.push({ value: "sms", label: "短信验证码" });
      return modes;
    });
    function useDefaultDir() {
      downloadDirInput.value = "";
    }
    function openAccount(platform) {
      editing.value = platform;
      const item = platforms.value.find((entry) => entry.platform === platform);
      loginMode.value = (item == null ? void 0 : item.modes.sms) ? "sms" : (item == null ? void 0 : item.modes.password) ? "password" : "cookie";
      credentialInput.value = "";
      labelInput.value = "";
      accountInput.value = "";
      passwordInput.value = "";
      phoneInput.value = "";
      smsCodeInput.value = "";
      smsHint.value = "";
      countdown.value = 0;
      accountError.value = "";
    }
    function switchMode(mode) {
      loginMode.value = mode;
      accountError.value = "";
    }
    function startCountdown() {
      countdown.value = 60;
      const timer2 = window.setInterval(() => {
        countdown.value -= 1;
        if (countdown.value <= 0) window.clearInterval(timer2);
      }, 1e3);
    }
    async function passwordLogin() {
      busy.value = true;
      accountError.value = "";
      try {
        await api.invoke("ui.passwordLogin", {
          platform: editing.value,
          account: accountInput.value.trim(),
          password: passwordInput.value,
          label: labelInput.value.trim()
        });
        editing.value = "";
        toast("已登录");
        await refresh();
      } catch (error) {
        accountError.value = message(error);
      } finally {
        busy.value = false;
      }
    }
    async function sendSms() {
      busy.value = true;
      accountError.value = "";
      try {
        const result = await api.invoke("ui.sendSmsCode", {
          platform: editing.value,
          phone: phoneInput.value.trim()
        });
        smsHint.value = result.message;
        startCountdown();
      } catch (error) {
        accountError.value = message(error);
      } finally {
        busy.value = false;
      }
    }
    async function verifySms() {
      busy.value = true;
      accountError.value = "";
      try {
        await api.invoke("ui.verifySmsCode", {
          platform: editing.value,
          code: smsCodeInput.value.trim(),
          label: labelInput.value.trim()
        });
        editing.value = "";
        toast("已登录");
        await refresh();
      } catch (error) {
        accountError.value = message(error);
      } finally {
        busy.value = false;
      }
    }
    async function saveAccount() {
      busy.value = true;
      accountError.value = "";
      try {
        await api.invoke("ui.saveAccount", {
          platform: editing.value,
          credential: credentialInput.value.trim(),
          label: labelInput.value.trim()
        });
        editing.value = "";
        toast("账号已保存");
        await refresh();
      } catch (error) {
        accountError.value = message(error);
      } finally {
        busy.value = false;
      }
    }
    async function removeAccount(platform) {
      busy.value = true;
      try {
        await api.invoke("ui.removeAccount", { platform });
        toast("已移除");
        await refresh();
      } catch (error) {
        toast("移除失败：" + message(error));
      } finally {
        busy.value = false;
      }
    }
    let timer = 0;
    onMounted(() => {
      void refresh();
      timer = window.setInterval(() => void refresh(), 8e3);
    });
    onUnmounted(() => {
      if (timer) window.clearInterval(timer);
    });
    return (_ctx, _cache) => {
      var _a, _b;
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createElementVNode("header", null, [
          _cache[13] || (_cache[13] = createElementVNode(
            "div",
            null,
            [
              createElementVNode("h1", null, "网盘"),
              createElementVNode("p", { class: "sub" }, "10 家网盘 · 凭据只存在宿主的加密存储里")
            ],
            -1
            /* CACHED */
          )),
          createElementVNode(
            "span",
            {
              class: normalizeClass(["badge", badgeClass.value])
            },
            toDisplayString(badgeText.value),
            3
            /* TEXT, CLASS */
          )
        ]),
        createElementVNode("section", _hoisted_2, [
          createElementVNode("div", _hoisted_3, [
            _cache[14] || (_cache[14] = createElementVNode(
              "span",
              { class: "k" },
              "已登录",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_4,
              toDisplayString(loggedCount.value) + " / " + toDisplayString(platforms.value.length),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_5, [
            _cache[15] || (_cache[15] = createElementVNode(
              "span",
              { class: "k" },
              "下载目录",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_6,
              toDisplayString(downloadDirInput.value || effectiveDir.value || "~/Downloads"),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_7, [
            _cache[16] || (_cache[16] = createElementVNode(
              "span",
              { class: "k" },
              "进行中",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_8,
              toDisplayString((_a = jobs.value.downloading) != null ? _a : 0),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_9, [
            _cache[17] || (_cache[17] = createElementVNode(
              "span",
              { class: "k" },
              "已完成",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_10,
              toDisplayString((_b = jobs.value.done) != null ? _b : 0),
              1
              /* TEXT */
            )
          ])
        ]),
        createElementVNode("section", _hoisted_11, [
          createElementVNode("button", {
            class: "btn primary",
            disabled: busy.value,
            onClick: refresh
          }, "刷新状态", 8, _hoisted_12),
          createElementVNode("button", {
            class: "btn ghost",
            disabled: busy.value,
            onClick: saveSettings
          }, "保存设置", 8, _hoisted_13)
        ]),
        errorLine.value ? (openBlock(), createElementBlock(
          "p",
          _hoisted_14,
          toDisplayString(errorLine.value),
          1
          /* TEXT */
        )) : createCommentVNode("v-if", true),
        createElementVNode("section", _hoisted_15, [
          _cache[18] || (_cache[18] = createElementVNode(
            "h2",
            null,
            "账号",
            -1
            /* CACHED */
          )),
          (openBlock(true), createElementBlock(
            Fragment,
            null,
            renderList(platforms.value, (item) => {
              return openBlock(), createElementBlock("div", {
                key: item.platform,
                class: "setting-row"
              }, [
                createElementVNode("span", null, [
                  createTextVNode(
                    toDisplayString(item.name) + " ",
                    1
                    /* TEXT */
                  ),
                  createElementVNode(
                    "span",
                    _hoisted_16,
                    toDisplayString(item.loggedIn ? item.label || "已登录" : "未登录"),
                    1
                    /* TEXT */
                  )
                ]),
                createElementVNode("span", _hoisted_17, [
                  createElementVNode("button", {
                    class: "mini",
                    onClick: ($event) => openAccount(item.platform)
                  }, toDisplayString(item.loggedIn ? "更新" : "登录"), 9, _hoisted_18),
                  item.loggedIn ? (openBlock(), createElementBlock("button", {
                    key: 0,
                    class: "mini",
                    onClick: ($event) => removeAccount(item.platform)
                  }, "移除", 8, _hoisted_19)) : createCommentVNode("v-if", true)
                ])
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          )),
          createElementVNode(
            "p",
            _hoisted_20,
            toDisplayString(cookieHint.value),
            1
            /* TEXT */
          )
        ]),
        editing.value ? (openBlock(), createElementBlock("section", _hoisted_21, [
          createElementVNode(
            "h2",
            null,
            toDisplayString(editingName.value) + " 账号",
            1
            /* TEXT */
          ),
          availableModes.value.length > 1 ? (openBlock(), createElementBlock("section", _hoisted_22, [
            (openBlock(true), createElementBlock(
              Fragment,
              null,
              renderList(availableModes.value, (mode) => {
                return openBlock(), createElementBlock("button", {
                  key: mode.value,
                  class: normalizeClass(["btn", { primary: loginMode.value === mode.value }]),
                  disabled: busy.value,
                  onClick: ($event) => switchMode(mode.value)
                }, toDisplayString(mode.label), 11, _hoisted_23);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : createCommentVNode("v-if", true),
          loginMode.value === "cookie" ? (openBlock(), createElementBlock(
            Fragment,
            { key: 1 },
            [
              createElementVNode("div", _hoisted_24, [
                createElementVNode(
                  "label",
                  null,
                  toDisplayString(credentialLabel.value),
                  1
                  /* TEXT */
                ),
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => credentialInput.value = $event),
                  class: "text-input",
                  type: "password",
                  autocomplete: "off",
                  placeholder: credentialPlaceholder.value
                }, null, 8, _hoisted_25), [
                  [vModelText, credentialInput.value]
                ])
              ]),
              createElementVNode("div", _hoisted_26, [
                _cache[19] || (_cache[19] = createElementVNode(
                  "label",
                  null,
                  "备注（可选）",
                  -1
                  /* CACHED */
                )),
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => labelInput.value = $event),
                    class: "text-input",
                    type: "text",
                    placeholder: "例如：主账号"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [vModelText, labelInput.value]
                ])
              ]),
              accountError.value ? (openBlock(), createElementBlock(
                "p",
                _hoisted_27,
                toDisplayString(accountError.value),
                1
                /* TEXT */
              )) : createCommentVNode("v-if", true),
              createElementVNode("section", _hoisted_28, [
                createElementVNode("button", {
                  class: "btn ghost",
                  disabled: busy.value,
                  onClick: _cache[2] || (_cache[2] = ($event) => editing.value = "")
                }, "取消", 8, _hoisted_29),
                createElementVNode("button", {
                  class: "btn primary",
                  disabled: busy.value,
                  onClick: saveAccount
                }, "保存并校验", 8, _hoisted_30)
              ]),
              _cache[20] || (_cache[20] = createElementVNode(
                "p",
                { class: "hint" },
                "保存前会先用它读一次根目录，读不通就不写入。",
                -1
                /* CACHED */
              ))
            ],
            64
            /* STABLE_FRAGMENT */
          )) : loginMode.value === "password" ? (openBlock(), createElementBlock(
            Fragment,
            { key: 2 },
            [
              createElementVNode("div", _hoisted_31, [
                _cache[21] || (_cache[21] = createElementVNode(
                  "label",
                  null,
                  "账号",
                  -1
                  /* CACHED */
                )),
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => accountInput.value = $event),
                    class: "text-input",
                    type: "text",
                    autocomplete: "username",
                    placeholder: "手机号或邮箱"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [vModelText, accountInput.value]
                ])
              ]),
              createElementVNode("div", _hoisted_32, [
                _cache[22] || (_cache[22] = createElementVNode(
                  "label",
                  null,
                  "密码",
                  -1
                  /* CACHED */
                )),
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => passwordInput.value = $event),
                    class: "text-input",
                    type: "password",
                    autocomplete: "current-password"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [vModelText, passwordInput.value]
                ])
              ]),
              accountError.value ? (openBlock(), createElementBlock(
                "p",
                _hoisted_33,
                toDisplayString(accountError.value),
                1
                /* TEXT */
              )) : createCommentVNode("v-if", true),
              createElementVNode("section", _hoisted_34, [
                createElementVNode("button", {
                  class: "btn ghost",
                  disabled: busy.value,
                  onClick: _cache[5] || (_cache[5] = ($event) => editing.value = "")
                }, "取消", 8, _hoisted_35),
                createElementVNode("button", {
                  class: "btn primary",
                  disabled: busy.value,
                  onClick: passwordLogin
                }, "登录", 8, _hoisted_36)
              ]),
              _cache[23] || (_cache[23] = createElementVNode(
                "p",
                { class: "hint" },
                "登录成功后会自动保存令牌；若平台要求安全验证，请改用粘贴 Cookie / 令牌。",
                -1
                /* CACHED */
              ))
            ],
            64
            /* STABLE_FRAGMENT */
          )) : (openBlock(), createElementBlock(
            Fragment,
            { key: 3 },
            [
              createElementVNode("div", _hoisted_37, [
                _cache[24] || (_cache[24] = createElementVNode(
                  "label",
                  null,
                  "手机号",
                  -1
                  /* CACHED */
                )),
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => phoneInput.value = $event),
                    class: "text-input",
                    type: "tel",
                    autocomplete: "tel",
                    placeholder: "11 位手机号"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [vModelText, phoneInput.value]
                ])
              ]),
              createElementVNode("section", _hoisted_38, [
                createElementVNode("button", {
                  class: "btn",
                  disabled: busy.value || countdown.value > 0,
                  onClick: sendSms
                }, toDisplayString(countdown.value > 0 ? `${countdown.value}s 后重发` : "发送验证码"), 9, _hoisted_39)
              ]),
              createElementVNode("div", _hoisted_40, [
                _cache[25] || (_cache[25] = createElementVNode(
                  "label",
                  null,
                  "验证码",
                  -1
                  /* CACHED */
                )),
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => smsCodeInput.value = $event),
                    class: "text-input",
                    type: "text",
                    inputmode: "numeric",
                    placeholder: "收到的短信验证码"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [vModelText, smsCodeInput.value]
                ])
              ]),
              smsHint.value ? (openBlock(), createElementBlock(
                "p",
                _hoisted_41,
                toDisplayString(smsHint.value),
                1
                /* TEXT */
              )) : createCommentVNode("v-if", true),
              accountError.value ? (openBlock(), createElementBlock(
                "p",
                _hoisted_42,
                toDisplayString(accountError.value),
                1
                /* TEXT */
              )) : createCommentVNode("v-if", true),
              createElementVNode("section", _hoisted_43, [
                createElementVNode("button", {
                  class: "btn ghost",
                  disabled: busy.value,
                  onClick: _cache[8] || (_cache[8] = ($event) => editing.value = "")
                }, "取消", 8, _hoisted_44),
                createElementVNode("button", {
                  class: "btn primary",
                  disabled: busy.value,
                  onClick: verifySms
                }, "登录", 8, _hoisted_45)
              ])
            ],
            64
            /* STABLE_FRAGMENT */
          ))
        ])) : createCommentVNode("v-if", true),
        createElementVNode("section", _hoisted_46, [
          _cache[33] || (_cache[33] = createElementVNode(
            "h2",
            null,
            "下载与上传",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_47, [
            _cache[26] || (_cache[26] = createElementVNode(
              "label",
              null,
              "下载目录（容器或服务器上的绝对路径）",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => downloadDirInput.value = $event),
              class: "text-input",
              type: "text",
              placeholder: effectiveDir.value || "~/Downloads"
            }, null, 8, _hoisted_48), [
              [vModelText, downloadDirInput.value]
            ])
          ]),
          createElementVNode("div", _hoisted_49, [
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: useDefaultDir
            }, "用默认目录", 8, _hoisted_50)
          ]),
          createElementVNode("p", _hoisted_51, [
            _cache[27] || (_cache[27] = createTextVNode(
              " 留空时自动落到 ",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "code",
              null,
              toDisplayString(effectiveDir.value || "~/Downloads"),
              1
              /* TEXT */
            ),
            _cache[28] || (_cache[28] = createTextVNode(
              "，目录不存在会自动创建。 想换位置再填绝对路径。 ",
              -1
              /* CACHED */
            ))
          ]),
          createElementVNode("div", _hoisted_52, [
            _cache[30] || (_cache[30] = createElementVNode(
              "span",
              null,
              "上传完成后发送通知",
              -1
              /* CACHED */
            )),
            createElementVNode("label", _hoisted_53, [
              withDirectives(createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => notifyInput.value = $event),
                  type: "checkbox"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vModelCheckbox, notifyInput.value]
              ]),
              _cache[29] || (_cache[29] = createElementVNode(
                "span",
                { class: "slider" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ]),
          _cache[34] || (_cache[34] = createElementVNode(
            "h3",
            { style: { "margin": "18px 0 10px", "font-size": "0.86rem" } },
            "下载引擎",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_54, [
            (openBlock(true), createElementBlock(
              Fragment,
              null,
              renderList(enginePickerOptions.value, (opt) => {
                return openBlock(), createElementBlock(
                  "label",
                  {
                    key: opt.value,
                    class: normalizeClass(["engine-option", { active: engineInput.value === opt.value, disabled: !opt.available }])
                  },
                  [
                    withDirectives(createElementVNode("input", {
                      "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => engineInput.value = $event),
                      type: "radio",
                      value: opt.value,
                      disabled: !opt.available
                    }, null, 8, _hoisted_55), [
                      [vModelRadio, engineInput.value]
                    ]),
                    createElementVNode("div", _hoisted_56, [
                      createElementVNode("span", _hoisted_57, [
                        createTextVNode(
                          toDisplayString(opt.title) + " ",
                          1
                          /* TEXT */
                        ),
                        opt.tag ? (openBlock(), createElementBlock(
                          "span",
                          _hoisted_58,
                          toDisplayString(opt.tag),
                          1
                          /* TEXT */
                        )) : createCommentVNode("v-if", true)
                      ]),
                      createElementVNode(
                        "span",
                        _hoisted_59,
                        toDisplayString(opt.desc),
                        1
                        /* TEXT */
                      )
                    ]),
                    !opt.available ? (openBlock(), createElementBlock("span", _hoisted_60, "未安装")) : createCommentVNode("v-if", true)
                  ],
                  2
                  /* CLASS */
                );
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          engineInfo.value && engineInfo.value.error ? (openBlock(), createElementBlock(
            "p",
            _hoisted_61,
            toDisplayString(engineInfo.value.error),
            1
            /* TEXT */
          )) : (openBlock(), createElementBlock("p", _hoisted_62, [..._cache[31] || (_cache[31] = [
            createTextVNode(
              " gopeed 的命令行版本",
              -1
              /* CACHED */
            ),
            createElementVNode(
              "strong",
              null,
              "不支持自定义请求头",
              -1
              /* CACHED */
            ),
            createTextVNode(
              "，需 Referer/UA/Cookie 的网盘直链会自动绕开它。 ",
              -1
              /* CACHED */
            )
          ])])),
          missingEngines.value.length > 0 ? (openBlock(), createElementBlock("details", _hoisted_63, [
            createElementVNode(
              "summary",
              null,
              "怎么安装缺失的引擎（" + toDisplayString(missingEngines.value.join("、")) + "）",
              1
              /* TEXT */
            ),
            _cache[32] || (_cache[32] = createStaticVNode('<div class="guide-body"><p class="hint"> 引擎装在<strong>执行环境</strong>里（SSH 模式下是那台服务器，不是手机）。 装完不用重启插件，重新打开本页就会重新探测（探测结果缓存 5 分钟）。 </p><p class="guide-title">方式一：自己执行命令</p><pre># aria2c（推荐，支持请求头与多线程）\napt install aria2        # Debian / Ubuntu\napk add aria2            # Alpine\nbrew install aria2       # macOS\n\n# gopeed（可选，需先有 Go 环境）\ngo install github.com/GopeedLab/gopeed/cmd/gopeed@latest</pre><p class="guide-title">方式二：让 AI 帮你装</p><p class="hint"> 直接对新开一个对话说：<br><code>在这个执行环境里安装 aria2，装好后告诉我执行 aria2c --version 的输出</code></p><p class="hint"> 也可以让我直接写进插件设置：装完用 <code>configure</code> 工具把引擎切过去， 它会先检测到引擎确实存在才允许保存。 </p></div>', 1))
          ])) : createCommentVNode("v-if", true),
          _cache[35] || (_cache[35] = createElementVNode(
            "h3",
            { style: { "margin": "18px 0 10px", "font-size": "0.86rem" } },
            "下载线程",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_64, [
            createElementVNode(
              "label",
              null,
              "全局并发上限（1–" + toDisplayString(effectiveMaxThreads.value) + "）",
              1
              /* TEXT */
            ),
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => globalThreadsInput.value = $event),
              class: "text-input",
              type: "number",
              min: "1",
              max: effectiveMaxThreads.value
            }, null, 8, _hoisted_65), [
              [
                vModelText,
                globalThreadsInput.value,
                void 0,
                { number: true }
              ]
            ])
          ]),
          threadWarningText.value ? (openBlock(), createElementBlock(
            "p",
            _hoisted_66,
            toDisplayString(threadWarningText.value),
            1
            /* TEXT */
          )) : (openBlock(), createElementBlock("p", _hoisted_67, " 并发不是越高越快：部分网盘会对高并发限速或直接拒绝（429/503）， 甚至触发账号风控。默认值已按平台做了保守限制。 ")),
          threadInfo.value ? (openBlock(), createElementBlock("div", _hoisted_68, [
            (openBlock(true), createElementBlock(
              Fragment,
              null,
              renderList(platforms.value, (item) => {
                var _a2;
                return openBlock(), createElementBlock("div", {
                  key: item.platform,
                  class: "thread-row"
                }, [
                  createElementVNode(
                    "span",
                    _hoisted_69,
                    toDisplayString(item.name),
                    1
                    /* TEXT */
                  ),
                  createElementVNode(
                    "span",
                    _hoisted_70,
                    "建议上限 " + toDisplayString(threadInfo.value.safeCaps[item.platform]),
                    1
                    /* TEXT */
                  ),
                  createElementVNode("input", {
                    class: "text-input thread-input",
                    type: "number",
                    min: "1",
                    max: threadInfo.value.maxConfigurable,
                    placeholder: `跟随全局 ${globalThreadsInput.value || threadInfo.value.global}`,
                    value: (_a2 = platformThreadInput.value[item.platform]) != null ? _a2 : "",
                    onInput: ($event) => onPlatformThreadInput(item.platform, $event)
                  }, null, 40, _hoisted_71)
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : createCommentVNode("v-if", true),
          _cache[36] || (_cache[36] = createElementVNode(
            "p",
            { class: "hint" },
            "单个平台留空表示跟随全局值；填了则优先使用填的值，但仍受该平台建议上限约束。",
            -1
            /* CACHED */
          )),
          createElementVNode("section", _hoisted_72, [
            createElementVNode("button", {
              class: "btn primary",
              disabled: busy.value,
              onClick: saveSettings
            }, "保存设置", 8, _hoisted_73)
          ])
        ]),
        createElementVNode("section", _hoisted_74, [
          _cache[37] || (_cache[37] = createElementVNode(
            "h2",
            null,
            "给 AI 的能力",
            -1
            /* CACHED */
          )),
          (openBlock(), createElementBlock(
            Fragment,
            null,
            renderList(abilities, (item) => {
              return createElementVNode("div", {
                key: item.label,
                class: "ability"
              }, [
                createElementVNode(
                  "span",
                  _hoisted_75,
                  toDisplayString(item.label),
                  1
                  /* TEXT */
                ),
                createElementVNode(
                  "span",
                  _hoisted_76,
                  toDisplayString(item.text),
                  1
                  /* TEXT */
                )
              ]);
            }),
            64
            /* STABLE_FRAGMENT */
          )),
          _cache[38] || (_cache[38] = createElementVNode(
            "p",
            { class: "hint" },
            "把分享链接或「把某个文件传到网盘」直接告诉 AI 即可，它会调用这些能力。",
            -1
            /* CACHED */
          ))
        ]),
        createElementVNode(
          "div",
          {
            class: normalizeClass(["toast", { show: toastVisible.value }])
          },
          toDisplayString(toastText.value),
          3
          /* TEXT, CLASS */
        )
      ]);
    };
  }
});
createApp(_sfc_main).mount("#app");
