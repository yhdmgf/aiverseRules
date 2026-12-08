(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const Vue = window.Vue;
if (!Vue) throw new Error("Aicode page requires /__aicode/vue.global.prod.js");
Vue.BaseTransition;
Vue.BaseTransitionPropsValidators;
Vue.Comment;
Vue.DeprecationTypes;
Vue.EffectScope;
Vue.ErrorCodes;
Vue.ErrorTypeStrings;
const Fragment = Vue.Fragment;
Vue.KeepAlive;
Vue.ReactiveEffect;
Vue.Static;
Vue.Suspense;
Vue.Teleport;
Vue.Text;
Vue.TrackOpTypes;
Vue.Transition;
Vue.TransitionGroup;
Vue.TriggerOpTypes;
Vue.VueElement;
Vue.__esModule;
Vue.assertNumber;
Vue.callWithAsyncErrorHandling;
Vue.callWithErrorHandling;
Vue.camelize;
Vue.capitalize;
Vue.cloneVNode;
Vue.compatUtils;
Vue.compile;
const computed = Vue.computed;
const createApp = Vue.createApp;
Vue.createBlock;
const createCommentVNode = Vue.createCommentVNode;
const createElementBlock = Vue.createElementBlock;
const createElementVNode = Vue.createElementVNode;
Vue.createHydrationRenderer;
Vue.createPropsRestProxy;
Vue.createRenderer;
Vue.createSSRApp;
Vue.createSlots;
const createStaticVNode = Vue.createStaticVNode;
const createTextVNode = Vue.createTextVNode;
const createVNode = Vue.createVNode;
Vue.customRef;
Vue.defineAsyncComponent;
const defineComponent = Vue.defineComponent;
Vue.defineCustomElement;
Vue.defineEmits;
Vue.defineExpose;
Vue.defineModel;
Vue.defineOptions;
Vue.defineProps;
Vue.defineSSRCustomElement;
Vue.defineSlots;
Vue.devtools;
Vue.effect;
Vue.effectScope;
Vue.getCurrentInstance;
Vue.getCurrentScope;
Vue.getCurrentWatcher;
Vue.getTransitionRawChildren;
Vue.guardReactiveProps;
Vue.h;
Vue.handleError;
Vue.hasInjectionContext;
Vue.hydrate;
Vue.hydrateOnIdle;
Vue.hydrateOnInteraction;
Vue.hydrateOnMediaQuery;
Vue.hydrateOnVisible;
Vue.initCustomFormatter;
Vue.initDirectivesForSSR;
Vue.inject;
Vue.isMemoSame;
Vue.isProxy;
Vue.isReactive;
Vue.isReadonly;
Vue.isRef;
Vue.isRuntimeOnly;
Vue.isShallow;
Vue.isVNode;
Vue.markRaw;
Vue.mergeDefaults;
Vue.mergeModels;
Vue.mergeProps;
Vue.nextTick;
Vue.nodeOps;
const normalizeClass = Vue.normalizeClass;
Vue.normalizeProps;
Vue.normalizeStyle;
Vue.onActivated;
Vue.onBeforeMount;
Vue.onBeforeUnmount;
Vue.onBeforeUpdate;
Vue.onDeactivated;
Vue.onErrorCaptured;
const onMounted = Vue.onMounted;
Vue.onRenderTracked;
Vue.onRenderTriggered;
Vue.onScopeDispose;
Vue.onServerPrefetch;
const onUnmounted = Vue.onUnmounted;
Vue.onUpdated;
Vue.onWatcherCleanup;
const openBlock = Vue.openBlock;
Vue.patchProp;
Vue.popScopeId;
Vue.provide;
Vue.proxyRefs;
Vue.pushScopeId;
Vue.queuePostFlushCb;
const reactive = Vue.reactive;
Vue.readonly;
const ref = Vue.ref;
Vue.registerRuntimeCompiler;
Vue.render;
const renderList = Vue.renderList;
Vue.renderSlot;
const resolveComponent = Vue.resolveComponent;
Vue.resolveDirective;
Vue.resolveDynamicComponent;
Vue.resolveFilter;
Vue.resolveTransitionHooks;
Vue.setBlockTracking;
Vue.setDevtoolsHook;
Vue.setTransitionHooks;
Vue.shallowReactive;
Vue.shallowReadonly;
Vue.shallowRef;
Vue.ssrContextKey;
Vue.ssrUtils;
Vue.stop;
const toDisplayString = Vue.toDisplayString;
Vue.toHandlerKey;
Vue.toHandlers;
Vue.toRaw;
Vue.toRef;
Vue.toRefs;
Vue.toValue;
Vue.transformVNodeArgs;
Vue.triggerRef;
Vue.unref;
Vue.useAttrs;
Vue.useCssModule;
Vue.useCssVars;
Vue.useHost;
Vue.useId;
Vue.useModel;
Vue.useSSRContext;
Vue.useShadowRoot;
Vue.useSlots;
Vue.useTemplateRef;
Vue.useTransitionState;
const vModelCheckbox = Vue.vModelCheckbox;
Vue.vModelDynamic;
const vModelRadio = Vue.vModelRadio;
Vue.vModelSelect;
Vue.vModelText;
Vue.vShow;
Vue.version;
Vue.warn;
Vue.watch;
Vue.watchEffect;
Vue.watchPostEffect;
Vue.watchSyncEffect;
Vue.withAsyncContext;
const withCtx = Vue.withCtx;
Vue.withDefaults;
const withDirectives = Vue.withDirectives;
Vue.withKeys;
Vue.withMemo;
Vue.withModifiers;
Vue.withScopeId;
const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "hero" };
const _hoisted_3 = { class: "statusbar" };
const _hoisted_4 = { class: "stat" };
const _hoisted_5 = { class: "stat-value" };
const _hoisted_6 = { class: "stat" };
const _hoisted_7 = { class: "stat wide" };
const _hoisted_8 = { class: "stat-value mono" };
const _hoisted_9 = {
  key: 0,
  class: "error"
};
const _hoisted_10 = { class: "card" };
const _hoisted_11 = { class: "head-left" };
const _hoisted_12 = { class: "head-state" };
const _hoisted_13 = {
  key: 0,
  class: "body"
};
const _hoisted_14 = { class: "actions" };
const _hoisted_15 = { class: "card" };
const _hoisted_16 = { class: "actions" };
const _hoisted_17 = ["disabled"];
const _hoisted_18 = ["disabled"];
const _hoisted_19 = ["disabled"];
const _hoisted_20 = { class: "card" };
const _hoisted_21 = { class: "head-left" };
const _hoisted_22 = {
  key: 0,
  class: "body"
};
const _hoisted_23 = { class: "row-toggle" };
const _hoisted_24 = { class: "switch" };
const _hoisted_25 = { class: "picker" };
const _hoisted_26 = {
  key: 0,
  class: "picker-list"
};
const _hoisted_27 = ["onClick"];
const _hoisted_28 = {
  key: 0,
  class: "tick"
};
const _hoisted_29 = {
  key: 0,
  class: "empty"
};
const _hoisted_30 = { class: "picker" };
const _hoisted_31 = {
  key: 0,
  class: "picker-list"
};
const _hoisted_32 = ["onClick"];
const _hoisted_33 = { class: "opt-main" };
const _hoisted_34 = { class: "opt-title" };
const _hoisted_35 = { class: "opt-sub" };
const _hoisted_36 = {
  key: 0,
  class: "tick"
};
const _hoisted_37 = {
  key: 0,
  class: "empty"
};
const _hoisted_38 = {
  key: 0,
  class: "status-line ok"
};
const _hoisted_39 = {
  key: 1,
  class: "status-line warn"
};
const _hoisted_40 = {
  key: 2,
  class: "hint"
};
const _hoisted_41 = { class: "card" };
const _hoisted_42 = { class: "head-left" };
const _hoisted_43 = { class: "head-state" };
const _hoisted_44 = {
  key: 0,
  class: "body"
};
const _hoisted_45 = { class: "grid" };
const _hoisted_46 = { class: "row-toggle" };
const _hoisted_47 = { class: "switch" };
const _hoisted_48 = { class: "card" };
const _hoisted_49 = { class: "head-left" };
const _hoisted_50 = { class: "head-state" };
const _hoisted_51 = {
  key: 0,
  class: "body"
};
const _hoisted_52 = { class: "actions" };
const _hoisted_53 = ["disabled"];
const _hoisted_54 = { class: "card" };
const _hoisted_55 = { class: "head-left" };
const _hoisted_56 = { class: "head-state" };
const _hoisted_57 = {
  key: 0,
  class: "body"
};
const _hoisted_58 = { class: "cmd-group" };
const _hoisted_59 = { class: "cmds" };
const _hoisted_60 = { class: "cmd-group" };
const _hoisted_61 = { class: "cmds" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "bridge",
  setup(__props) {
    const status = reactive({
      running: false,
      status: "idle",
      error: "",
      appId: "",
      botName: "",
      botId: "",
      lastSenderOpenId: "",
      connectedAt: 0,
      lastMessageAt: 0,
      pendingApprovals: 0
    });
    const config = reactive({
      replyMode: "complete",
      autoAllowTools: [],
      maxChunkChars: 1800,
      streamIntervalMs: 2500,
      typingHint: false
    });
    const appId = ref("");
    const appSecret = ref("");
    const busy = ref(false);
    const allowText = ref("");
    const routerEnabled = ref(false);
    const routerProvider = ref("");
    const routerModel = ref("");
    const routerHint = ref("");
    const providers = ref([]);
    const openPicker = ref(null);
    const routerReady = computed(() => Boolean(routerProvider.value && routerModel.value));
    const models = ref([]);
    const open = reactive({ guide: false, router: false, reply: false, allow: false, commands: false });
    function openGuide(url) {
      aicode.ui.openUrl(url);
    }
    function toggle(key) {
      open[key] = !open[key];
    }
    const isConnected = computed(() => status.status === "connected");
    const statusLabel = computed(() => {
      if (status.status === "connected") return "已连接";
      if (status.status === "connecting") return "连接中";
      if (status.status === "error") return "连接失败";
      if (status.status === "disconnected") return "已断开";
      return "未连接";
    });
    const statusClass = computed(() => {
      if (status.status === "connected") return "ok";
      if (status.status === "error" || status.status === "disconnected") return "warn";
      return "muted";
    });
    const routerStateText = computed(() => {
      if (!routerEnabled.value) return "关闭";
      if (!routerReady.value) return "待配置";
      return "已开启";
    });
    const bridgeCommands = [
      { cmd: "直接发文字", desc: "交给当前绑定的会话执行" },
      { cmd: "/new [标题]", desc: "新建会话并绑定" },
      { cmd: "/list", desc: "列出当前工作区会话" },
      { cmd: "/use <序号>", desc: "绑定到已有会话" },
      { cmd: "/stop", desc: "停止当前执行" },
      { cmd: "/status", desc: "查看执行进度与待审批" },
      { cmd: "/allow [序号]", desc: "允许一次工具调用" },
      { cmd: "/deny [序号]", desc: "拒绝一次工具调用" },
      { cmd: "/plan", desc: "切到 PLAN 模式（只出方案）" },
      { cmd: "/build", desc: "切回 BUILD 模式（可改文件）" },
      { cmd: "/send <路径>", desc: "把工作区文件发回 QQ" },
      { cmd: "/answer <序号>", desc: "回答 AI 的提问" },
      { cmd: "/approve", desc: "批准 AI 的执行计划" },
      { cmd: "/refine", desc: "让 AI 继续调整计划" },
      { cmd: "/mode", desc: "查看或切换回复模式" },
      { cmd: "/unbind", desc: "解除绑定" },
      { cmd: "/help", desc: "显示用法说明" }
    ];
    const hostCommands = [
      { cmd: "/compress", desc: "压缩当前会话上下文" },
      { cmd: "/init", desc: "分析代码库并生成项目规则" },
      { cmd: "/usage", desc: "查看调用次数与 token 用量" },
      { cmd: "/goal", desc: "查看或设定持续目标" },
      { cmd: "/技能名", desc: "触发已启用的技能" }
    ];
    const commands = [...bridgeCommands, ...hostCommands];
    const currentModel = computed(() => models.value.find((m) => m.id === routerModel.value));
    const providerLabel = computed(() => {
      const p = providers.value.find((x) => x.id === routerProvider.value);
      return p ? p.name || p.id : "未选择";
    });
    const modelDisplay = computed(() => {
      var _a;
      if (!routerModel.value) return models.value.length === 0 ? "请先选择供应商" : "未选择";
      return ((_a = currentModel.value) == null ? void 0 : _a.displayName) || routerModel.value;
    });
    let timer;
    async function invoke(handler, args) {
      return await aicode.invoke(handler, args != null ? args : {});
    }
    async function refresh() {
      try {
        const next = await invoke("ui.status");
        Object.assign(status, next);
      } catch (error) {
        status.error = error instanceof Error ? error.message : String(error);
      }
    }
    async function loadConfig() {
      var _a, _b, _c, _d, _e, _f, _g, _h;
      try {
        const next = await invoke("ui.getConfig");
        Object.assign(config, next);
        allowText.value = ((_a = next.autoAllowTools) != null ? _a : []).join(", ");
        appId.value = (_c = (_b = next.qqbot) == null ? void 0 : _b.appId) != null ? _c : "";
        routerEnabled.value = ((_d = next.modelRouter) == null ? void 0 : _d.enabled) === true;
        routerProvider.value = (_f = (_e = next.modelRouter) == null ? void 0 : _e.providerId) != null ? _f : "";
        routerModel.value = (_h = (_g = next.modelRouter) == null ? void 0 : _g.model) != null ? _h : "";
        status.hasSecret = Boolean(next.hasSecret);
        if (routerProvider.value) await loadModelsFor(routerProvider.value);
      } catch (e) {
      }
    }
    async function withBusy(fn) {
      if (busy.value) return;
      busy.value = true;
      try {
        await fn();
      } catch (error) {
        aicode.toast(error instanceof Error ? error.message : String(error));
      } finally {
        busy.value = false;
        await refresh();
      }
    }
    async function saveConnection() {
      await withBusy(async () => {
        const payload = { appId: appId.value };
        if (appSecret.value.trim()) payload.appSecret = appSecret.value.trim();
        const saved = await invoke("ui.saveConfig", payload);
        status.hasSecret = Boolean(saved == null ? void 0 : saved.hasSecret);
        appSecret.value = "";
        aicode.toast("凭证已保存");
      });
    }
    function connect() {
      return withBusy(async () => {
        await invoke("ui.saveConfig", {
          appId: appId.value,
          ...appSecret.value.trim() ? { appSecret: appSecret.value.trim() } : {}
        });
        appSecret.value = "";
        const result = await invoke("ui.connect");
        aicode.toast(result.message);
      });
    }
    function disconnect() {
      return withBusy(async () => {
        const result = await invoke("ui.disconnect");
        aicode.toast(result.message);
      });
    }
    function togglePicker(which) {
      openPicker.value = openPicker.value === which ? null : which;
    }
    async function pickProvider(id) {
      routerProvider.value = id;
      openPicker.value = null;
      await onProviderChange();
    }
    async function pickModel(id) {
      routerModel.value = id;
      openPicker.value = null;
      await saveRouter();
    }
    function modelMeta(m) {
      const parts = [];
      const ctx = formatContext(m.contextTokens);
      if (ctx) parts.push(ctx);
      if (m.supportsTools) parts.push("支持工具");
      if (m.inputCostUsdPerM != null) parts.push(`入 $${m.inputCostUsdPerM}/M`);
      if (m.outputCostUsdPerM != null) parts.push(`出 $${m.outputCostUsdPerM}/M`);
      return parts.join(" · ");
    }
    function formatContext(tokens) {
      if (!tokens || tokens <= 0) return "";
      if (tokens >= 1e6) return `${Math.round(tokens / 1e6)}M 上下文`;
      if (tokens >= 1e3) return `${Math.round(tokens / 1e3)}K 上下文`;
      return `${tokens} 上下文`;
    }
    async function loadProviders() {
      var _a;
      try {
        const result = await invoke(
          "ui.listProviders"
        );
        providers.value = (_a = result.providers) != null ? _a : [];
        if (providers.value.length === 0) {
          routerHint.value = "AiCode 里还没有配置任何模型供应商，请先在设置里添加。";
        }
      } catch (error) {
        routerHint.value = `读取供应商失败：${error instanceof Error ? error.message : ""}`;
      }
    }
    async function loadModelsFor(providerId) {
      var _a;
      try {
        const result = await invoke("ui.listModels", { providerId });
        models.value = (_a = result.models) != null ? _a : [];
        routerHint.value = models.value.length === 0 ? "该供应商下没有可用模型。" : "";
      } catch (error) {
        routerHint.value = `读取模型失败：${error instanceof Error ? error.message : ""}`;
      }
    }
    async function onProviderChange() {
      routerModel.value = "";
      models.value = [];
      if (!routerProvider.value) {
        routerHint.value = "";
        await saveRouter();
        return;
      }
      await loadModelsFor(routerProvider.value);
      await saveRouter();
    }
    async function saveRouter() {
      await withBusy(async () => {
        await invoke("ui.saveConfig", {
          modelRouterEnabled: routerEnabled.value,
          modelProviderId: routerProvider.value,
          modelName: routerModel.value
        });
        if (routerEnabled.value && (!routerProvider.value || !routerModel.value)) {
          routerHint.value = "已启用但还没选模型，此时不生效，消息仍直接进会话。";
        }
      });
    }
    function onChunkChange(value) {
      const next = Number.parseInt(value, 10);
      if (Number.isFinite(next)) {
        config.maxChunkChars = next;
        void save();
      }
    }
    function onIntervalChange(value) {
      const next = Number.parseInt(value, 10);
      if (Number.isFinite(next)) {
        config.streamIntervalMs = next;
        void save();
      }
    }
    async function save() {
      try {
        await invoke("ui.saveConfig", {
          replyMode: config.replyMode,
          maxChunkChars: config.maxChunkChars,
          streamIntervalMs: config.streamIntervalMs,
          typingHint: config.typingHint
        });
      } catch (error) {
        aicode.toast(error instanceof Error ? error.message : String(error));
      }
    }
    async function saveAllow() {
      await withBusy(async () => {
        const list = allowText.value.split(/[,，\s]+/).map((item) => item.trim()).filter(Boolean);
        await invoke("ui.saveConfig", { autoAllowTools: list });
        allowText.value = list.join(", ");
        config.autoAllowTools = list;
        aicode.toast("白名单已保存");
      });
    }
    onMounted(async () => {
      await Promise.all([refresh(), loadConfig()]);
      await loadProviders();
      timer = window.setInterval(refresh, 3e3);
    });
    onUnmounted(() => {
      if (timer) window.clearInterval(timer);
    });
    return (_ctx, _cache) => {
      const _component_aicode_input = resolveComponent("aicode-input");
      const _component_aicode_field = resolveComponent("aicode-field");
      const _component_aicode_textarea = resolveComponent("aicode-textarea");
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createElementVNode("header", _hoisted_2, [
          _cache[17] || (_cache[17] = createElementVNode(
            "div",
            null,
            [
              createElementVNode("h1", null, "QQ 桥接"),
              createElementVNode("p", { class: "sub" }, "在 QQ 私聊里发消息，让 AiCode 执行任务并把结果发回来。")
            ],
            -1
            /* CACHED */
          )),
          createElementVNode(
            "span",
            {
              class: normalizeClass(["badge", statusClass.value])
            },
            [
              _cache[16] || (_cache[16] = createElementVNode(
                "span",
                { class: "dot" },
                null,
                -1
                /* CACHED */
              )),
              createTextVNode(
                toDisplayString(statusLabel.value),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          )
        ]),
        createElementVNode("section", _hoisted_3, [
          createElementVNode("div", _hoisted_4, [
            _cache[18] || (_cache[18] = createElementVNode(
              "span",
              { class: "stat-label" },
              "机器人",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_5,
              toDisplayString(status.botName || "—"),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_6, [
            _cache[19] || (_cache[19] = createElementVNode(
              "span",
              { class: "stat-label" },
              "待审批",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              {
                class: normalizeClass(["stat-value", { hot: status.pendingApprovals > 0 }])
              },
              toDisplayString(status.pendingApprovals),
              3
              /* TEXT, CLASS */
            )
          ]),
          createElementVNode("div", _hoisted_7, [
            _cache[20] || (_cache[20] = createElementVNode(
              "span",
              { class: "stat-label" },
              "最近来源",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_8,
              toDisplayString(status.lastSenderOpenId || "—"),
              1
              /* TEXT */
            )
          ])
        ]),
        status.error ? (openBlock(), createElementBlock(
          "p",
          _hoisted_9,
          toDisplayString(status.error),
          1
          /* TEXT */
        )) : createCommentVNode("v-if", true),
        createElementVNode("section", _hoisted_10, [
          createElementVNode("button", {
            class: "card-head",
            onClick: _cache[0] || (_cache[0] = ($event) => toggle("guide"))
          }, [
            createElementVNode("span", _hoisted_11, [
              _cache[21] || (_cache[21] = createElementVNode(
                "h2",
                null,
                "怎么弄到 AppID 和 AppSecret",
                -1
                /* CACHED */
              )),
              createElementVNode(
                "span",
                _hoisted_12,
                toDisplayString(status.hasSecret ? "已配置" : "约 3 分钟"),
                1
                /* TEXT */
              )
            ]),
            createElementVNode(
              "span",
              {
                class: normalizeClass(["chev", { open: open.guide }])
              },
              "›",
              2
              /* CLASS */
            )
          ]),
          open.guide ? (openBlock(), createElementBlock("div", _hoisted_13, [
            _cache[22] || (_cache[22] = createStaticVNode('<ol class="steps"><li><span class="step-title">打开 QQ 开放平台</span><span class="step-body"> 浏览器访问 <code>q.qq.com</code>，用手机 QQ 扫码登录。 首次登录会自动完成注册并绑定你的 QQ 号。 </span></li><li><span class="step-title">创建机器人</span><span class="step-body"> 进入「我的机器人」→ 点「创建机器人」→ 填头像、昵称、简介。 个人账号可创建 5 个。 </span></li><li><span class="step-title">复制凭证</span><span class="step-body"> 进机器人管理页 →「开发设置」，复制 <strong>AppID</strong> 和 <strong>AppSecret</strong>，填到上面的输入框。 </span><span class="step-warn"> AppSecret 只显示一次，关掉页面就看不到了，务必当场保存。 </span></li><li><span class="step-title">配置沙箱（否则收不到消息）</span><span class="step-body"> 新机器人默认只有沙箱环境可用。到「沙箱配置」→「消息列表配置」→ 添加你的 QQ 号为测试成员，然后扫码进入对话。 </span></li><li><span class="step-title">连上并测试</span><span class="step-body"> 回到这里点「连接」，状态变成「已连接」后， 在 QQ 里给机器人发一句话试试。 </span></li></ol><p class="hint"> 收不到消息时先查两处：沙箱成员有没有加你自己；凭证是不是复制时带了空格。 </p>', 2)),
            createElementVNode("div", _hoisted_14, [
              createElementVNode("button", {
                class: "btn",
                onClick: _cache[1] || (_cache[1] = ($event) => openGuide("https://q.qq.com/qqbot"))
              }, "打开开放平台"),
              createElementVNode("button", {
                class: "btn",
                onClick: _cache[2] || (_cache[2] = ($event) => openGuide("https://bot.q.qq.com/wiki"))
              }, "官方文档")
            ])
          ])) : createCommentVNode("v-if", true)
        ]),
        createElementVNode("section", _hoisted_15, [
          _cache[23] || (_cache[23] = createElementVNode(
            "h2",
            null,
            "连接设置",
            -1
            /* CACHED */
          )),
          _cache[24] || (_cache[24] = createElementVNode(
            "p",
            { class: "hint" },
            " 在 QQ 开放平台（q.qq.com）创建机器人，填入 AppID 与 AppSecret。 插件自己连网关，不需要其它程序，也不需要公网 IP。 ",
            -1
            /* CACHED */
          )),
          createVNode(_component_aicode_field, { label: "AppID" }, {
            default: withCtx(() => [
              createVNode(_component_aicode_input, {
                modelValue: appId.value,
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => appId.value = $event),
                placeholder: "如 102012345"
              }, null, 8, ["modelValue"])
            ]),
            _: 1
            /* STABLE */
          }),
          createVNode(_component_aicode_field, {
            label: status.hasSecret ? "AppSecret（已保存，留空不改）" : "AppSecret"
          }, {
            default: withCtx(() => [
              createVNode(_component_aicode_input, {
                modelValue: appSecret.value,
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => appSecret.value = $event),
                type: "password",
                placeholder: "开放平台「开发设置」里的 AppSecret"
              }, null, 8, ["modelValue"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["label"]),
          createElementVNode("div", _hoisted_16, [
            createElementVNode("button", {
              class: "btn primary",
              disabled: busy.value,
              onClick: connect
            }, toDisplayString(isConnected.value ? "重新连接" : "连接"), 9, _hoisted_17),
            createElementVNode("button", {
              class: "btn",
              disabled: busy.value,
              onClick: saveConnection
            }, "仅保存", 8, _hoisted_18),
            isConnected.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "btn ghost",
              disabled: busy.value,
              onClick: disconnect
            }, " 断开 ", 8, _hoisted_19)) : createCommentVNode("v-if", true)
          ]),
          _cache[25] || (_cache[25] = createElementVNode(
            "p",
            { class: "hint" },
            "只处理私聊，群聊消息直接忽略。",
            -1
            /* CACHED */
          ))
        ]),
        createElementVNode("section", _hoisted_20, [
          createElementVNode("button", {
            class: "card-head",
            onClick: _cache[5] || (_cache[5] = ($event) => toggle("router"))
          }, [
            createElementVNode("span", _hoisted_21, [
              _cache[26] || (_cache[26] = createElementVNode(
                "h2",
                null,
                "智能路由",
                -1
                /* CACHED */
              )),
              _cache[27] || (_cache[27] = createElementVNode(
                "span",
                { class: "rec" },
                "推荐",
                -1
                /* CACHED */
              )),
              createElementVNode(
                "span",
                {
                  class: normalizeClass(["head-state", routerEnabled.value && routerReady.value ? "on" : "off"])
                },
                toDisplayString(routerStateText.value),
                3
                /* TEXT, CLASS */
              )
            ]),
            createElementVNode(
              "span",
              {
                class: normalizeClass(["chev", { open: open.router }])
              },
              "›",
              2
              /* CLASS */
            )
          ]),
          open.router ? (openBlock(), createElementBlock("div", _hoisted_22, [
            _cache[32] || (_cache[32] = createElementVNode(
              "p",
              { class: "hint" },
              " 开启后消息先由插件模型判断：会话管理、问进度、闲聊直接处理，不写进会话上下文； 真要干活才交给 AiCode。模型用你已在 AiCode 配置的供应商。 ",
              -1
              /* CACHED */
            )),
            createElementVNode("div", _hoisted_23, [
              _cache[29] || (_cache[29] = createElementVNode(
                "span",
                null,
                "启用智能路由",
                -1
                /* CACHED */
              )),
              createElementVNode("label", _hoisted_24, [
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => routerEnabled.value = $event),
                    type: "checkbox",
                    onChange: saveRouter
                  },
                  null,
                  544
                  /* NEED_HYDRATION, NEED_PATCH */
                ), [
                  [vModelCheckbox, routerEnabled.value]
                ]),
                _cache[28] || (_cache[28] = createElementVNode(
                  "span",
                  { class: "switch-track" },
                  [
                    createElementVNode("span", { class: "switch-thumb" })
                  ],
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            createElementVNode("div", _hoisted_25, [
              createElementVNode("button", {
                class: "picker-trigger",
                onClick: _cache[7] || (_cache[7] = ($event) => togglePicker("provider"))
              }, [
                _cache[30] || (_cache[30] = createElementVNode(
                  "span",
                  { class: "picker-role" },
                  "供应商",
                  -1
                  /* CACHED */
                )),
                createElementVNode(
                  "span",
                  {
                    class: normalizeClass(["picker-value", { placeholder: !routerProvider.value }])
                  },
                  toDisplayString(providerLabel.value),
                  3
                  /* TEXT, CLASS */
                ),
                createElementVNode(
                  "span",
                  {
                    class: normalizeClass(["chev sm", { open: openPicker.value === "provider" }])
                  },
                  "›",
                  2
                  /* CLASS */
                )
              ]),
              openPicker.value === "provider" ? (openBlock(), createElementBlock("ul", _hoisted_26, [
                (openBlock(true), createElementBlock(
                  Fragment,
                  null,
                  renderList(providers.value, (p) => {
                    return openBlock(), createElementBlock("li", {
                      key: p.id,
                      class: normalizeClass({ active: p.id === routerProvider.value }),
                      onClick: ($event) => pickProvider(p.id)
                    }, [
                      createElementVNode(
                        "span",
                        null,
                        toDisplayString(p.name || p.id),
                        1
                        /* TEXT */
                      ),
                      p.id === routerProvider.value ? (openBlock(), createElementBlock("span", _hoisted_28, "✓")) : createCommentVNode("v-if", true)
                    ], 10, _hoisted_27);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                )),
                providers.value.length === 0 ? (openBlock(), createElementBlock("li", _hoisted_29, "没有可用供应商")) : createCommentVNode("v-if", true)
              ])) : createCommentVNode("v-if", true)
            ]),
            createElementVNode("div", _hoisted_30, [
              createElementVNode(
                "button",
                {
                  class: normalizeClass(["picker-trigger", { disabled: models.value.length === 0 }]),
                  onClick: _cache[8] || (_cache[8] = ($event) => models.value.length > 0 && togglePicker("model"))
                },
                [
                  _cache[31] || (_cache[31] = createElementVNode(
                    "span",
                    { class: "picker-role" },
                    "模型",
                    -1
                    /* CACHED */
                  )),
                  createElementVNode(
                    "span",
                    {
                      class: normalizeClass(["picker-value", { placeholder: !routerModel.value }])
                    },
                    toDisplayString(modelDisplay.value),
                    3
                    /* TEXT, CLASS */
                  ),
                  createElementVNode(
                    "span",
                    {
                      class: normalizeClass(["chev sm", { open: openPicker.value === "model" }])
                    },
                    "›",
                    2
                    /* CLASS */
                  )
                ],
                2
                /* CLASS */
              ),
              openPicker.value === "model" ? (openBlock(), createElementBlock("ul", _hoisted_31, [
                (openBlock(true), createElementBlock(
                  Fragment,
                  null,
                  renderList(models.value, (m) => {
                    return openBlock(), createElementBlock("li", {
                      key: m.id,
                      class: normalizeClass({ active: m.id === routerModel.value }),
                      onClick: ($event) => pickModel(m.id)
                    }, [
                      createElementVNode("div", _hoisted_33, [
                        createElementVNode(
                          "span",
                          _hoisted_34,
                          toDisplayString(m.displayName || m.id),
                          1
                          /* TEXT */
                        ),
                        createElementVNode(
                          "span",
                          _hoisted_35,
                          toDisplayString(modelMeta(m)),
                          1
                          /* TEXT */
                        )
                      ]),
                      m.id === routerModel.value ? (openBlock(), createElementBlock("span", _hoisted_36, "✓")) : createCommentVNode("v-if", true)
                    ], 10, _hoisted_32);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                )),
                models.value.length === 0 ? (openBlock(), createElementBlock("li", _hoisted_37, "请先选择供应商")) : createCommentVNode("v-if", true)
              ])) : createCommentVNode("v-if", true)
            ]),
            routerEnabled.value && routerReady.value ? (openBlock(), createElementBlock(
              "div",
              _hoisted_38,
              " 已生效：" + toDisplayString(providerLabel.value) + " · " + toDisplayString(modelDisplay.value),
              1
              /* TEXT */
            )) : routerEnabled.value ? (openBlock(), createElementBlock("div", _hoisted_39, " 未生效：请选择供应商和模型 ")) : createCommentVNode("v-if", true),
            routerHint.value ? (openBlock(), createElementBlock(
              "p",
              _hoisted_40,
              toDisplayString(routerHint.value),
              1
              /* TEXT */
            )) : createCommentVNode("v-if", true)
          ])) : createCommentVNode("v-if", true)
        ]),
        createElementVNode("section", _hoisted_41, [
          createElementVNode("button", {
            class: "card-head",
            onClick: _cache[9] || (_cache[9] = ($event) => toggle("reply"))
          }, [
            createElementVNode("span", _hoisted_42, [
              _cache[33] || (_cache[33] = createElementVNode(
                "h2",
                null,
                "回传与提示",
                -1
                /* CACHED */
              )),
              createElementVNode(
                "span",
                _hoisted_43,
                toDisplayString(config.replyMode === "complete" ? "整段回传" : "增量回传"),
                1
                /* TEXT */
              )
            ]),
            createElementVNode(
              "span",
              {
                class: normalizeClass(["chev", { open: open.reply }])
              },
              "›",
              2
              /* CLASS */
            )
          ]),
          open.reply ? (openBlock(), createElementBlock("div", _hoisted_44, [
            _cache[38] || (_cache[38] = createElementVNode(
              "p",
              { class: "hint" },
              " QQ 官方机器人对同一条消息最多只能回 4 条。增量回传会把额度提前用光， 长任务可能导致最终结果发不出去，所以推荐整段回传。 ",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "label",
              {
                class: normalizeClass(["opt", { active: config.replyMode === "complete" }])
              },
              [
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => config.replyMode = $event),
                    type: "radio",
                    value: "complete",
                    onChange: save
                  },
                  null,
                  544
                  /* NEED_HYDRATION, NEED_PATCH */
                ), [
                  [vModelRadio, config.replyMode]
                ]),
                _cache[34] || (_cache[34] = createElementVNode(
                  "span",
                  null,
                  [
                    createElementVNode("strong", null, "完成后整段回传"),
                    createElementVNode("em", null, "一轮结束后一次性发出完整结果")
                  ],
                  -1
                  /* CACHED */
                ))
              ],
              2
              /* CLASS */
            ),
            createElementVNode(
              "label",
              {
                class: normalizeClass(["opt", { active: config.replyMode === "stream" }])
              },
              [
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => config.replyMode = $event),
                    type: "radio",
                    value: "stream",
                    onChange: save
                  },
                  null,
                  544
                  /* NEED_HYDRATION, NEED_PATCH */
                ), [
                  [vModelRadio, config.replyMode]
                ]),
                _cache[35] || (_cache[35] = createElementVNode(
                  "span",
                  null,
                  [
                    createElementVNode("strong", null, "增量回传"),
                    createElementVNode("em", null, "边跑边推，消耗被动回复额度")
                  ],
                  -1
                  /* CACHED */
                ))
              ],
              2
              /* CLASS */
            ),
            createElementVNode("div", _hoisted_45, [
              createVNode(_component_aicode_field, { label: "单条最大字数" }, {
                default: withCtx(() => [
                  createVNode(_component_aicode_input, {
                    "model-value": String(config.maxChunkChars),
                    type: "number",
                    "onUpdate:modelValue": onChunkChange
                  }, null, 8, ["model-value"])
                ]),
                _: 1
                /* STABLE */
              }),
              createVNode(_component_aicode_field, { label: "增量间隔（毫秒）" }, {
                default: withCtx(() => [
                  createVNode(_component_aicode_input, {
                    "model-value": String(config.streamIntervalMs),
                    type: "number",
                    "onUpdate:modelValue": onIntervalChange
                  }, null, 8, ["model-value"])
                ]),
                _: 1
                /* STABLE */
              })
            ]),
            createElementVNode("div", _hoisted_46, [
              _cache[37] || (_cache[37] = createElementVNode(
                "span",
                null,
                [
                  createTextVNode(" 收到消息先回「正在处理」 "),
                  createElementVNode("em", { class: "row-note" }, "会占用一条回复额度，长任务时建议关闭")
                ],
                -1
                /* CACHED */
              )),
              createElementVNode("label", _hoisted_47, [
                withDirectives(createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => config.typingHint = $event),
                    type: "checkbox",
                    onChange: save
                  },
                  null,
                  544
                  /* NEED_HYDRATION, NEED_PATCH */
                ), [
                  [vModelCheckbox, config.typingHint]
                ]),
                _cache[36] || (_cache[36] = createElementVNode(
                  "span",
                  { class: "switch-track" },
                  [
                    createElementVNode("span", { class: "switch-thumb" })
                  ],
                  -1
                  /* CACHED */
                ))
              ])
            ])
          ])) : createCommentVNode("v-if", true)
        ]),
        createElementVNode("section", _hoisted_48, [
          createElementVNode("button", {
            class: "card-head",
            onClick: _cache[13] || (_cache[13] = ($event) => toggle("allow"))
          }, [
            createElementVNode("span", _hoisted_49, [
              _cache[39] || (_cache[39] = createElementVNode(
                "h2",
                null,
                "自动放行的工具",
                -1
                /* CACHED */
              )),
              createElementVNode(
                "span",
                _hoisted_50,
                toDisplayString(config.autoAllowTools.length) + " 项",
                1
                /* TEXT */
              )
            ]),
            createElementVNode(
              "span",
              {
                class: normalizeClass(["chev", { open: open.allow }])
              },
              "›",
              2
              /* CLASS */
            )
          ]),
          open.allow ? (openBlock(), createElementBlock("div", _hoisted_51, [
            _cache[40] || (_cache[40] = createElementVNode(
              "p",
              { class: "hint" },
              [
                createTextVNode(" 这些工具不弹审批直接执行。其余工具（写文件、跑命令等）会推到 QQ， 等你回 "),
                createElementVNode("code", null, "/allow"),
                createTextVNode(" 或 "),
                createElementVNode("code", null, "/deny"),
                createTextVNode("。 ")
              ],
              -1
              /* CACHED */
            )),
            createVNode(_component_aicode_textarea, {
              modelValue: allowText.value,
              "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => allowText.value = $event),
              rows: 3,
              placeholder: "readFile, list, search"
            }, null, 8, ["modelValue"]),
            createElementVNode("div", _hoisted_52, [
              createElementVNode("button", {
                class: "btn",
                disabled: busy.value,
                onClick: saveAllow
              }, "保存白名单", 8, _hoisted_53)
            ])
          ])) : createCommentVNode("v-if", true)
        ]),
        createElementVNode("section", _hoisted_54, [
          createElementVNode("button", {
            class: "card-head",
            onClick: _cache[15] || (_cache[15] = ($event) => toggle("commands"))
          }, [
            createElementVNode("span", _hoisted_55, [
              _cache[41] || (_cache[41] = createElementVNode(
                "h2",
                null,
                "可用的指令",
                -1
                /* CACHED */
              )),
              createElementVNode(
                "span",
                _hoisted_56,
                toDisplayString(commands.length) + " 项",
                1
                /* TEXT */
              )
            ]),
            createElementVNode(
              "span",
              {
                class: normalizeClass(["chev", { open: open.commands }])
              },
              "›",
              2
              /* CLASS */
            )
          ]),
          open.commands ? (openBlock(), createElementBlock("div", _hoisted_57, [
            _cache[44] || (_cache[44] = createElementVNode(
              "p",
              { class: "hint" },
              " 桥接指令由插件自己执行；AiCode 内置指令会原样转给当前会话。 不想记指令也行，用自然语言说就行。 ",
              -1
              /* CACHED */
            )),
            createElementVNode("div", _hoisted_58, [
              _cache[42] || (_cache[42] = createElementVNode(
                "div",
                { class: "cmd-group-title" },
                "桥接指令",
                -1
                /* CACHED */
              )),
              createElementVNode("ul", _hoisted_59, [
                (openBlock(), createElementBlock(
                  Fragment,
                  null,
                  renderList(bridgeCommands, (item) => {
                    return createElementVNode("li", {
                      key: item.cmd
                    }, [
                      createElementVNode(
                        "code",
                        null,
                        toDisplayString(item.cmd),
                        1
                        /* TEXT */
                      ),
                      createElementVNode(
                        "span",
                        null,
                        toDisplayString(item.desc),
                        1
                        /* TEXT */
                      )
                    ]);
                  }),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ])
            ]),
            createElementVNode("div", _hoisted_60, [
              _cache[43] || (_cache[43] = createElementVNode(
                "div",
                { class: "cmd-group-title" },
                "AiCode 内置（转给会话）",
                -1
                /* CACHED */
              )),
              createElementVNode("ul", _hoisted_61, [
                (openBlock(), createElementBlock(
                  Fragment,
                  null,
                  renderList(hostCommands, (item) => {
                    return createElementVNode("li", {
                      key: item.cmd
                    }, [
                      createElementVNode(
                        "code",
                        null,
                        toDisplayString(item.cmd),
                        1
                        /* TEXT */
                      ),
                      createElementVNode(
                        "span",
                        null,
                        toDisplayString(item.desc),
                        1
                        /* TEXT */
                      )
                    ]);
                  }),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ])
            ])
          ])) : createCommentVNode("v-if", true)
        ])
      ]);
    };
  }
});
const app = createApp(_sfc_main);
if (window.AicodeUI) app.use(window.AicodeUI);
app.mount("#app");
