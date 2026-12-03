import { d as defineComponent, r as resolveComponent, h, a as ref, n as normalizeSettings, M as MOOD_DEFAULT, c as computed, o as onMounted, b as openBlock, e as createElementBlock, f as createElementVNode, g as createVNode, F as Fragment, w as withCtx, u as unref, t as toDisplayString, i as withDirectives, S as SIZE_MAX, j as SIZE_MIN, v as vModelText, k as renderList, I as INSET_MAX, l as INSET_MIN, m as createCommentVNode, p as createTextVNode, q as createBlock, s as normalizeStyle, x as normalizeClass, D as DEFAULT_SETTINGS, y as createApp } from "./settings-uv11G3DP.js";
const _hoisted_1 = { class: "aicode-page" };
const _hoisted_2 = { class: "aicode-page-header" };
const _hoisted_3 = { class: "slider-row" };
const _hoisted_4 = { class: "slider-head" };
const _hoisted_5 = { class: "value" };
const _hoisted_6 = ["min", "max"];
const _hoisted_7 = { class: "slider-row" };
const _hoisted_8 = { class: "slider-head" };
const _hoisted_9 = { class: "value" };
const _hoisted_10 = { class: "slider-head" };
const _hoisted_11 = { class: "value" };
const _hoisted_12 = ["onUpdate:modelValue", "min", "max"];
const _hoisted_13 = { class: "dual-input" };
const _hoisted_14 = {
  key: 0,
  class: "hint"
};
const _hoisted_15 = { class: "actions" };
const _hoisted_16 = { class: "actions" };
const _hoisted_17 = {
  key: 0,
  class: "hint"
};
const _hoisted_18 = { class: "quick-actions" };
const _hoisted_19 = { class: "hint" };
const _hoisted_20 = { class: "progress-row" };
const _hoisted_21 = { key: 0 };
const _hoisted_22 = {
  key: 0,
  class: "progress-bar"
};
const _hoisted_23 = { class: "actions" };
const _hoisted_24 = {
  key: 1,
  class: "hint"
};
const _hoisted_25 = { class: "anim-title" };
const _hoisted_26 = { class: "anim-list" };
const _hoisted_27 = ["title", "onClick"];
const _hoisted_28 = { class: "quick-actions" };
const _hoisted_29 = { class: "footer-actions" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "config",
  setup(__props) {
    const SettingSwitch = defineComponent({
      props: { title: String, subtitle: String, modelValue: Boolean },
      emits: ["update:modelValue"],
      setup(props, { emit }) {
        const Switch = resolveComponent("AicodeSwitch");
        return () => {
          var _a;
          return h("div", { class: "setting-line" }, [
            h("span", { class: "setting-text" }, [
              h("span", { class: "setting-title" }, (_a = props.title) != null ? _a : ""),
              props.subtitle ? h("span", { class: "setting-subtitle" }, props.subtitle) : null
            ]),
            h(Switch, {
              modelValue: props.modelValue,
              "onUpdate:modelValue": (value) => emit("update:modelValue", value)
            })
          ]);
        };
      }
    });
    const tab = ref("look");
    const tabs = [
      { label: "外观", value: "look" },
      { label: "行为", value: "behavior" },
      { label: "台词", value: "voice" },
      { label: "动画", value: "assets" }
    ];
    const settings = ref(normalizeSettings(DEFAULT_SETTINGS));
    const state = ref({ sleeping: false, mood: MOOD_DEFAULT });
    const installed = ref([]);
    const catalogCount = ref(0);
    const coreCount = ref(0);
    const dataDir = ref("");
    const version = ref("unknown");
    const saving = ref(false);
    const busy = ref(false);
    const status = ref("");
    const assetHint = ref("");
    const downloading = ref(false);
    const progress = ref({ total: 0, done: 0, ok: 0, failed: 0, current: "" });
    const voiceDraft = ref({ providerId: "", model: "" });
    const voiceHint = ref("");
    const voiceProviders = ref([]);
    const ttsHasKey = ref(false);
    const ttsKeyInput = ref("");
    const ttsHint = ref("");
    const ttsDraft = ref({
      provider: "openai",
      providerId: "",
      baseUrl: "",
      model: "",
      voice: "",
      hasKey: false,
      speed: 1
    });
    const ttsProviderOptions = [
      { label: "不启用", value: "none" },
      { label: "OpenAI 兼容", value: "openai" },
      { label: "Gemini", value: "gemini" }
    ];
    const assetSources = [
      { label: "官方 Release", value: "auto" },
      { label: "自建镜像", value: "custom" }
    ];
    const idleMinSec = computed({
      get: () => Math.round(settings.value.behavior.idleMinMs / 1e3),
      set: (value) => {
        const seconds = Math.max(2, Math.min(600, Number(value) || 18));
        settings.value.behavior.idleMinMs = seconds * 1e3;
        if (settings.value.behavior.idleMaxMs < settings.value.behavior.idleMinMs) {
          settings.value.behavior.idleMaxMs = settings.value.behavior.idleMinMs;
        }
      }
    });
    const idleMaxSec = computed({
      get: () => Math.round(settings.value.behavior.idleMaxMs / 1e3),
      set: (value) => {
        const seconds = Math.max(2, Math.min(900, Number(value) || 45));
        settings.value.behavior.idleMaxMs = Math.max(seconds * 1e3, settings.value.behavior.idleMinMs);
      }
    });
    const tapQuietSec = computed({
      get: () => Math.round(settings.value.behavior.tapQuietMs / 1e3),
      set: (value) => {
        settings.value.behavior.tapQuietMs = Math.max(0, Math.min(60, Number(value) || 0)) * 1e3;
      }
    });
    const overlayText = computed(() => {
      if (settings.value.pet.enabled === false) return "已关闭";
      return status.value || "运行中";
    });
    const providerOptions = computed(() => {
      var _a;
      return [
        { label: "自动选择", value: "" },
        ...((_a = voiceProviders.value) != null ? _a : []).map((item) => ({ label: item.name, value: item.id }))
      ];
    });
    const modelOptions = computed(() => {
      var _a, _b;
      const provider = ((_a = voiceProviders.value) != null ? _a : []).find((item) => item.id === voiceDraft.value.providerId);
      const models = (_b = provider == null ? void 0 : provider.models) != null ? _b : [];
      return models.length === 0 ? [{ label: "使用默认模型", value: "" }] : [{ label: "使用默认模型", value: "" }, ...models.map((m) => ({ label: m.displayName || m.id, value: m.id }))];
    });
    const availableCount = computed(() => installed.value.length);
    const totalCount = computed(() => catalogCount.value);
    const missingCount = computed(() => Math.max(0, catalogCount.value - installed.value.length));
    const progressPercent = computed(
      () => progress.value.total === 0 ? 0 : Math.round(progress.value.done / progress.value.total * 100)
    );
    const animationRows = ref([]);
    const CATEGORY_LABELS = {
      idle: "待机",
      turn: "转向",
      drag: "拖拽",
      click: "点击回应",
      move: "移动",
      random: "随机动作"
    };
    const animationGroups = computed(() => {
      const groups = /* @__PURE__ */ new Map();
      for (const row of animationRows.value) {
        if (!groups.has(row.cat)) groups.set(row.cat, []);
        groups.get(row.cat).push(row);
      }
      return [...groups.entries()].map(([cat, items]) => {
        var _a;
        return {
          cat,
          label: (_a = CATEGORY_LABELS[cat]) != null ? _a : cat,
          items
        };
      });
    });
    async function load() {
      var _a, _b, _c, _d;
      try {
        const context = await aicode.context();
        dataDir.value = typeof context === "object" && context && "dataDir" in context ? String(context.dataDir) : "";
        version.value = String((_a = context.version) != null ? _a : "");
      } catch (e) {
        version.value = "";
      }
      try {
        const result = await aicode.invoke("ui.pet.state");
        settings.value = normalizeSettings((_b = result == null ? void 0 : result.settings) != null ? _b : DEFAULT_SETTINGS);
        state.value = {
          sleeping: ((_c = result == null ? void 0 : result.state) == null ? void 0 : _c.sleeping) === true,
          mood: typeof ((_d = result == null ? void 0 : result.state) == null ? void 0 : _d.mood) === "number" ? result.state.mood : MOOD_DEFAULT
        };
        installed.value = Array.isArray(result == null ? void 0 : result.assets) ? result.assets : [];
        status.value = (result == null ? void 0 : result.overlayOpen) ? "运行中" : (result == null ? void 0 : result.launchError) ? "未显示（" + result.launchError + "）" : "未显示";
      } catch (error) {
        status.value = "读取失败：" + error.message;
      }
      await Promise.all([loadVoiceOptions(), loadAnimations(), loadAssets()]);
      syncVoiceDraft();
    }
    async function loadVoiceOptions() {
      var _a;
      try {
        const result = await aicode.invoke("ui.voice.options");
        voiceProviders.value = (_a = result == null ? void 0 : result.providers) != null ? _a : [];
        voiceHint.value = (result == null ? void 0 : result.error) ? String(result.error) : "";
      } catch (error) {
        voiceHint.value = "读取供应商失败：" + error.message;
      }
    }
    async function loadAnimations() {
      var _a;
      try {
        const result = await aicode.invoke("ui.pet.animations");
        const items = (_a = result == null ? void 0 : result.items) != null ? _a : [];
        catalogCount.value = items.length;
        coreCount.value = items.filter((item) => item.core).length;
        const disabled = new Set(settings.value.behavior.disabledAnimations);
        animationRows.value = items.map((item) => ({
          name: item.name,
          cat: item.cat,
          core: item.core,
          noMirror: item.noMirror,
          available: item.available,
          disabled: disabled.has(item.name),
          coresHint: item.core ? "随插件包分发" : item.available ? "已下载" : "未下载"
        }));
      } catch (e) {
        animationRows.value = [];
      }
    }
    async function loadAssets() {
      try {
        const result = await aicode.invoke("ui.assets.status");
        downloading.value = (result == null ? void 0 : result.running) === true;
        if (result == null ? void 0 : result.progress) progress.value = result.progress;
      } catch (e) {
      }
    }
    function syncVoiceDraft() {
      voiceDraft.value = {
        providerId: settings.value.voice.providerId,
        model: settings.value.voice.model
      };
      ttsDraft.value = { ...settings.value.voice.tts, provider: settings.value.voice.tts.provider };
      ttsHasKey.value = settings.value.voice.tts.hasKey;
    }
    function onProviderChange() {
      var _a, _b, _c;
      const provider = ((_a = voiceProviders.value) != null ? _a : []).find((item) => item.id === voiceDraft.value.providerId);
      voiceDraft.value.model = (_c = (_b = provider == null ? void 0 : provider.models[0]) == null ? void 0 : _b.id) != null ? _c : "";
      settings.value.voice = {
        ...settings.value.voice,
        providerId: voiceDraft.value.providerId,
        model: voiceDraft.value.model
      };
      void save();
    }
    async function save() {
      if (saving.value) return;
      saving.value = true;
      try {
        const result = await aicode.invoke("ui.settings.save", { settings: settings.value });
        if (result == null ? void 0 : result.settings) settings.value = normalizeSettings(result.settings);
        status.value = (result == null ? void 0 : result.overlayOpen) ? "运行中" : "未显示";
        installed.value = Array.isArray(result == null ? void 0 : result.assets) ? result.assets : installed.value;
        await loadAnimations();
      } catch (error) {
        status.value = "保存失败：" + error.message;
      } finally {
        saving.value = false;
      }
    }
    function toggleVoice(enabled) {
      settings.value.voice = { ...settings.value.voice, mode: enabled ? "auto" : "canned" };
      void save();
    }
    function onTtsProviderPick(value) {
      const provider = value === "none" ? "none" : value === "gemini" ? "gemini" : "openai";
      ttsDraft.value.provider = provider;
    }
    async function saveTts() {
      busy.value = true;
      ttsHint.value = "";
      try {
        if (ttsKeyInput.value.trim()) {
          const keyResult = await aicode.invoke("ui.tts.saveKey", {
            apiKey: ttsKeyInput.value.trim()
          });
          ttsHasKey.value = (keyResult == null ? void 0 : keyResult.hasKey) === true;
          ttsKeyInput.value = "";
        }
        settings.value.voice = {
          ...settings.value.voice,
          tts: {
            ...settings.value.voice.tts,
            provider: ttsDraft.value.provider,
            providerId: ttsDraft.value.providerId,
            baseUrl: ttsDraft.value.baseUrl.trim(),
            model: ttsDraft.value.model.trim(),
            voice: ttsDraft.value.voice.trim(),
            hasKey: ttsHasKey.value,
            speed: ttsDraft.value.speed
          }
        };
        await save();
        ttsHint.value = "已保存";
      } catch (error) {
        ttsHint.value = "保存失败：" + error.message;
      } finally {
        busy.value = false;
      }
    }
    async function previewTts() {
      busy.value = true;
      ttsHint.value = "正在合成…";
      try {
        const result = await aicode.invoke("ui.tts.preview");
        ttsHint.value = (result == null ? void 0 : result.ok) ? "已发送到桌宠播放" : (result == null ? void 0 : result.reason) || "试听失败";
      } catch (error) {
        ttsHint.value = "试听失败：" + error.message;
      } finally {
        busy.value = false;
      }
    }
    async function sayHello() {
      busy.value = true;
      try {
        await aicode.invoke("ui.pet.say");
      } catch (error) {
        status.value = "说话失败：" + error.message;
      } finally {
        busy.value = false;
      }
    }
    async function interact(kind) {
      busy.value = true;
      try {
        await aicode.invoke("ui.pet.interact", { kind });
      } finally {
        busy.value = false;
      }
    }
    async function toggleSleep() {
      busy.value = true;
      try {
        await aicode.invoke("tools.sleep", { action: "toggle" });
        state.value = { ...state.value, sleeping: !state.value.sleeping };
      } finally {
        busy.value = false;
      }
    }
    async function hidePet() {
      busy.value = true;
      try {
        const result = await aicode.invoke("ui.pet.hide");
        if (result == null ? void 0 : result.settings) settings.value = normalizeSettings(result.settings);
        status.value = "未显示";
      } finally {
        busy.value = false;
      }
    }
    async function showPet() {
      busy.value = true;
      try {
        const result = await aicode.invoke("ui.pet.show");
        if (result == null ? void 0 : result.settings) settings.value = normalizeSettings(result.settings);
        status.value = (result == null ? void 0 : result.overlayOpen) ? "运行中" : "未显示";
      } finally {
        busy.value = false;
      }
    }
    async function downloadAssets() {
      downloading.value = true;
      assetHint.value = "";
      try {
        const result = await aicode.invoke("ui.assets.download");
        if (result == null ? void 0 : result.message) assetHint.value = result.message;
        await watchDownload();
        await loadAnimations();
      } catch (error) {
        assetHint.value = "下载失败：" + error.message;
      } finally {
        downloading.value = false;
        downloadWatchTimer = null;
      }
    }
    let downloadWatchTimer = null;
    function watchDownload() {
      return new Promise((resolve) => {
        const tick = async () => {
          await loadAssets();
          if (!downloading.value) {
            if (downloadWatchTimer) clearInterval(downloadWatchTimer);
            downloadWatchTimer = null;
            assetHint.value = assetHint.value || "下载已结束";
            resolve();
          }
        };
        if (downloadWatchTimer) clearInterval(downloadWatchTimer);
        downloadWatchTimer = setInterval(() => void tick(), 700);
        void tick();
      });
    }
    async function cancelDownload() {
      assetHint.value = "正在取消…";
      downloading.value = false;
      if (downloadWatchTimer) {
        clearInterval(downloadWatchTimer);
        downloadWatchTimer = null;
      }
      try {
        const result = await aicode.invoke("ui.assets.cancel");
        assetHint.value = (result == null ? void 0 : result.message) || "已取消，已下载的部分会保留";
      } catch (error) {
        assetHint.value = "取消失败：" + error.message;
      }
      await loadAssets();
      await loadAnimations();
    }
    function toggleAnimation(name) {
      const list = new Set(settings.value.behavior.disabledAnimations);
      if (list.has(name)) list.delete(name);
      else list.add(name);
      settings.value.behavior = { ...settings.value.behavior, disabledAnimations: [...list] };
      const row = animationRows.value.find((item) => item.name === name);
      if (row) row.disabled = !row.disabled;
      void save();
    }
    async function saveArea() {
      await save();
    }
    const INSET_DIRS = [
      { key: "top", label: "上边留白" },
      { key: "bottom", label: "下边留白" },
      { key: "left", label: "左边留白" },
      { key: "right", label: "右边留白" }
    ];
    async function reset() {
      if (saving.value) return;
      saving.value = true;
      try {
        const result = await aicode.invoke("ui.settings.reset");
        if (result == null ? void 0 : result.settings) settings.value = normalizeSettings(result.settings);
        syncVoiceDraft();
        await loadAnimations();
        status.value = (result == null ? void 0 : result.overlayOpen) ? "运行中" : "未显示";
      } finally {
        saving.value = false;
      }
    }
    onMounted(() => {
      void load();
    });
    return (_ctx, _cache) => {
      const _component_aicode_badge = resolveComponent("aicode-badge");
      const _component_aicode_segmented = resolveComponent("aicode-segmented");
      const _component_aicode_divider = resolveComponent("aicode-divider");
      const _component_aicode_group = resolveComponent("aicode-group");
      const _component_aicode_info_row = resolveComponent("aicode-info-row");
      const _component_aicode_field = resolveComponent("aicode-field");
      const _component_aicode_input = resolveComponent("aicode-input");
      const _component_aicode_textarea = resolveComponent("aicode-textarea");
      const _component_aicode_select = resolveComponent("aicode-select");
      const _component_aicode_button = resolveComponent("aicode-button");
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createElementVNode("header", _hoisted_2, [
          _cache[33] || (_cache[33] = createElementVNode(
            "h1",
            { class: "aicode-page-title" },
            "桌宠设置",
            -1
            /* CACHED */
          )),
          createVNode(_component_aicode_badge, {
            text: `v${version.value}`,
            kind: "plugin"
          }, null, 8, ["text"])
        ]),
        createVNode(_component_aicode_segmented, {
          modelValue: tab.value,
          "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => tab.value = $event),
          options: tabs
        }, null, 8, ["modelValue"]),
        tab.value === "look" ? (openBlock(), createElementBlock(
          Fragment,
          { key: 0 },
          [
            createVNode(_component_aicode_group, { title: "显示" }, {
              default: withCtx(() => [
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.pet.enabled,
                  "onUpdate:modelValue": [
                    _cache[1] || (_cache[1] = ($event) => settings.value.pet.enabled = $event),
                    save
                  ],
                  title: "启用桌宠",
                  subtitle: "关闭会移除系统悬浮窗，配置保留"
                }, null, 8, ["modelValue"]),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.pet.autoStart,
                  "onUpdate:modelValue": [
                    _cache[2] || (_cache[2] = ($event) => settings.value.pet.autoStart = $event),
                    save
                  ],
                  title: "随 App 启动",
                  subtitle: "打开 AiCode 时自动创建桌宠浮层"
                }, null, 8, ["modelValue"]),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.pet.alwaysOnTop,
                  "onUpdate:modelValue": [
                    _cache[3] || (_cache[3] = ($event) => settings.value.pet.alwaysOnTop = $event),
                    save
                  ],
                  title: "始终置顶",
                  subtitle: "关闭后只在 AiCode 位于前台时显示"
                }, null, 8, ["modelValue"]),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.pet.snap,
                  "onUpdate:modelValue": [
                    _cache[4] || (_cache[4] = ($event) => settings.value.pet.snap = $event),
                    save
                  ],
                  title: "贴边吸附",
                  subtitle: "拖到屏幕边缘 40dp 内自动贴边"
                }, null, 8, ["modelValue"]),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.pet.clickSound,
                  "onUpdate:modelValue": [
                    _cache[5] || (_cache[5] = ($event) => settings.value.pet.clickSound = $event),
                    save
                  ],
                  title: "点击音效",
                  subtitle: "点一下桌宠时播放合成的提示音"
                }, null, 8, ["modelValue"])
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "大小" }, {
              default: withCtx(() => [
                createElementVNode("div", _hoisted_3, [
                  createElementVNode("div", _hoisted_4, [
                    _cache[34] || (_cache[34] = createElementVNode(
                      "span",
                      null,
                      "角色大小",
                      -1
                      /* CACHED */
                    )),
                    createElementVNode(
                      "span",
                      _hoisted_5,
                      toDisplayString(settings.value.pet.size) + " dp",
                      1
                      /* TEXT */
                    )
                  ]),
                  withDirectives(createElementVNode("input", {
                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => settings.value.pet.size = $event),
                    type: "range",
                    min: unref(SIZE_MIN),
                    max: unref(SIZE_MAX),
                    step: "4",
                    onChange: save
                  }, null, 40, _hoisted_6), [
                    [
                      vModelText,
                      settings.value.pet.size,
                      void 0,
                      { number: true }
                    ]
                  ]),
                  _cache[35] || (_cache[35] = createElementVNode(
                    "p",
                    { class: "hint" },
                    "角色本体的大小（dp）。切换动作时保持不变。",
                    -1
                    /* CACHED */
                  ))
                ])
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "显示面积" }, {
              default: withCtx(() => [
                createElementVNode("div", _hoisted_7, [
                  createElementVNode("div", _hoisted_8, [
                    _cache[36] || (_cache[36] = createElementVNode(
                      "span",
                      null,
                      "悬浮窗完整度",
                      -1
                      /* CACHED */
                    )),
                    createElementVNode(
                      "span",
                      _hoisted_9,
                      toDisplayString(settings.value.pet.areaPercent) + "%",
                      1
                      /* TEXT */
                    )
                  ]),
                  withDirectives(createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => settings.value.pet.areaPercent = $event),
                      type: "range",
                      min: "0",
                      max: "100",
                      step: "5",
                      onChange: saveArea
                    },
                    null,
                    544
                    /* NEED_HYDRATION, NEED_PATCH */
                  ), [
                    [
                      vModelText,
                      settings.value.pet.areaPercent,
                      void 0,
                      { number: true }
                    ]
                  ]),
                  _cache[37] || (_cache[37] = createElementVNode(
                    "p",
                    { class: "hint" },
                    " 100% 完整显示所有动作；0% 只保留角色本体，超出部分会被裁掉。 ",
                    -1
                    /* CACHED */
                  ))
                ]),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.pet.areaFineTune,
                  "onUpdate:modelValue": [
                    _cache[8] || (_cache[8] = ($event) => settings.value.pet.areaFineTune = $event),
                    saveArea
                  ],
                  title: "精细调整四边",
                  subtitle: "关闭时用上面的完整度；打开后按角色本体单独设置上下左右留白"
                }, null, 8, ["modelValue"]),
                settings.value.pet.areaFineTune ? (openBlock(), createElementBlock(
                  Fragment,
                  { key: 0 },
                  [
                    createVNode(_component_aicode_divider),
                    (openBlock(), createElementBlock(
                      Fragment,
                      null,
                      renderList(INSET_DIRS, (dir) => {
                        return createElementVNode("div", {
                          key: dir.key,
                          class: "slider-row"
                        }, [
                          createElementVNode("div", _hoisted_10, [
                            createElementVNode(
                              "span",
                              null,
                              toDisplayString(dir.label),
                              1
                              /* TEXT */
                            ),
                            createElementVNode(
                              "span",
                              _hoisted_11,
                              toDisplayString(settings.value.pet.areaInset[dir.key]) + " dp",
                              1
                              /* TEXT */
                            )
                          ]),
                          withDirectives(createElementVNode("input", {
                            "onUpdate:modelValue": ($event) => settings.value.pet.areaInset[dir.key] = $event,
                            type: "range",
                            min: unref(INSET_MIN),
                            max: unref(INSET_MAX),
                            step: "2",
                            onChange: saveArea
                          }, null, 40, _hoisted_12), [
                            [
                              vModelText,
                              settings.value.pet.areaInset[dir.key],
                              void 0,
                              { number: true }
                            ]
                          ])
                        ]);
                      }),
                      64
                      /* STABLE_FRAGMENT */
                    )),
                    _cache[38] || (_cache[38] = createElementVNode(
                      "p",
                      { class: "hint" },
                      " 以角色本体为基准向四个方向扩出留白；负值表示收进本体（会裁到本体边缘）。 ",
                      -1
                      /* CACHED */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : createCommentVNode("v-if", true),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.pet.showAreaOutline,
                  "onUpdate:modelValue": [
                    _cache[9] || (_cache[9] = ($event) => settings.value.pet.showAreaOutline = $event),
                    save
                  ],
                  title: "显示悬浮窗范围",
                  subtitle: "在悬浮窗边缘画一圈淡虚线，方便确认可点击区域"
                }, null, 8, ["modelValue"])
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "当前状态" }, {
              default: withCtx(() => [
                createVNode(_component_aicode_info_row, {
                  label: "浮层",
                  value: overlayText.value
                }, null, 8, ["value"]),
                createVNode(_component_aicode_divider),
                createVNode(_component_aicode_info_row, {
                  label: "心情值",
                  value: `${state.value.mood} / 100`
                }, null, 8, ["value"]),
                createVNode(_component_aicode_divider),
                createVNode(_component_aicode_info_row, {
                  label: "已安装素材",
                  value: `${availableCount.value} / ${totalCount.value}`
                }, null, 8, ["value"])
              ]),
              _: 1
              /* STABLE */
            })
          ],
          64
          /* STABLE_FRAGMENT */
        )) : tab.value === "behavior" ? (openBlock(), createElementBlock(
          Fragment,
          { key: 1 },
          [
            createVNode(_component_aicode_group, { title: "AI 运行联动" }, {
              default: withCtx(() => [
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.workStatusEnabled,
                  "onUpdate:modelValue": [
                    _cache[10] || (_cache[10] = ($event) => settings.value.workStatusEnabled = $event),
                    save
                  ],
                  title: "跟随运行状态",
                  subtitle: "思考、执行工具、完成或出错时切换动作"
                }, null, 8, ["modelValue"]),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.notifyOnRunFinished,
                  "onUpdate:modelValue": [
                    _cache[11] || (_cache[11] = ($event) => settings.value.notifyOnRunFinished = $event),
                    save
                  ],
                  title: "完成时通知",
                  subtitle: "一轮对话成功结束后发送系统通知"
                }, null, 8, ["modelValue"]),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.notifyOnToolError,
                  "onUpdate:modelValue": [
                    _cache[12] || (_cache[12] = ($event) => settings.value.notifyOnToolError = $event),
                    save
                  ],
                  title: "异常时通知",
                  subtitle: "失败或取消时发送系统通知"
                }, null, 8, ["modelValue"])
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "空闲行为" }, {
              default: withCtx(() => [
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.behavior.randomActions,
                  "onUpdate:modelValue": [
                    _cache[13] || (_cache[13] = ($event) => settings.value.behavior.randomActions = $event),
                    save
                  ],
                  title: "随机小动作",
                  subtitle: "空闲时随机播放一段动作，关闭后只播待机循环"
                }, null, 8, ["modelValue"]),
                createVNode(_component_aicode_divider),
                createVNode(_component_aicode_field, { label: "动作间隔（秒）" }, {
                  default: withCtx(() => [
                    createElementVNode("div", _hoisted_13, [
                      withDirectives(createElementVNode(
                        "input",
                        {
                          "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => idleMinSec.value = $event),
                          class: "num-input",
                          type: "number",
                          min: "2",
                          max: "600",
                          onChange: save
                        },
                        null,
                        544
                        /* NEED_HYDRATION, NEED_PATCH */
                      ), [
                        [
                          vModelText,
                          idleMinSec.value,
                          void 0,
                          { number: true }
                        ]
                      ]),
                      _cache[39] || (_cache[39] = createElementVNode(
                        "span",
                        { class: "dash" },
                        "~",
                        -1
                        /* CACHED */
                      )),
                      withDirectives(createElementVNode(
                        "input",
                        {
                          "onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => idleMaxSec.value = $event),
                          class: "num-input",
                          type: "number",
                          min: "2",
                          max: "900",
                          onChange: save
                        },
                        null,
                        544
                        /* NEED_HYDRATION, NEED_PATCH */
                      ), [
                        [
                          vModelText,
                          idleMaxSec.value,
                          void 0,
                          { number: true }
                        ]
                      ])
                    ])
                  ]),
                  _: 1
                  /* STABLE */
                }),
                createVNode(_component_aicode_divider),
                createVNode(unref(SettingSwitch), {
                  modelValue: settings.value.behavior.idleWhisper,
                  "onUpdate:modelValue": [
                    _cache[16] || (_cache[16] = ($event) => settings.value.behavior.idleWhisper = $event),
                    save
                  ],
                  title: "自动碎碎念",
                  subtitle: "空闲时按固定间隔说一句话"
                }, null, 8, ["modelValue"]),
                settings.value.behavior.idleWhisper ? (openBlock(), createElementBlock(
                  Fragment,
                  { key: 0 },
                  [
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "碎碎念间隔（分钟）" }, {
                      default: withCtx(() => [
                        withDirectives(createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": _cache[17] || (_cache[17] = ($event) => settings.value.behavior.whisperIntervalMinutes = $event),
                            class: "num-input",
                            type: "number",
                            min: "1",
                            max: "720",
                            onChange: save
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [
                            vModelText,
                            settings.value.behavior.whisperIntervalMinutes,
                            void 0,
                            { number: true }
                          ]
                        ])
                      ]),
                      _: 1
                      /* STABLE */
                    })
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : createCommentVNode("v-if", true),
                createVNode(_component_aicode_divider),
                createVNode(_component_aicode_field, { label: "自动入睡（分钟）" }, {
                  default: withCtx(() => [
                    withDirectives(createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": _cache[18] || (_cache[18] = ($event) => settings.value.behavior.autoSleepMinutes = $event),
                        class: "num-input",
                        type: "number",
                        min: "0",
                        max: "600",
                        placeholder: "0 表示不自动",
                        onChange: save
                      },
                      null,
                      544
                      /* NEED_HYDRATION, NEED_PATCH */
                    ), [
                      [
                        vModelText,
                        settings.value.behavior.autoSleepMinutes,
                        void 0,
                        { number: true }
                      ]
                    ])
                  ]),
                  _: 1
                  /* STABLE */
                })
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "手感" }, {
              default: withCtx(() => [
                createVNode(_component_aicode_field, { label: "点击后安静（秒）" }, {
                  default: withCtx(() => [
                    withDirectives(createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": _cache[19] || (_cache[19] = ($event) => tapQuietSec.value = $event),
                        class: "num-input",
                        type: "number",
                        min: "0",
                        max: "60",
                        onChange: save
                      },
                      null,
                      544
                      /* NEED_HYDRATION, NEED_PATCH */
                    ), [
                      [
                        vModelText,
                        tapQuietSec.value,
                        void 0,
                        { number: true }
                      ]
                    ])
                  ]),
                  _: 1
                  /* STABLE */
                })
              ]),
              _: 1
              /* STABLE */
            })
          ],
          64
          /* STABLE_FRAGMENT */
        )) : tab.value === "voice" ? (openBlock(), createElementBlock(
          Fragment,
          { key: 2 },
          [
            createVNode(_component_aicode_group, { title: "身份" }, {
              default: withCtx(() => [
                createVNode(_component_aicode_field, { label: "桌宠名字" }, {
                  default: withCtx(() => [
                    createVNode(_component_aicode_input, {
                      modelValue: settings.value.petName,
                      "onUpdate:modelValue": _cache[20] || (_cache[20] = ($event) => settings.value.petName = $event),
                      placeholder: "蓝毛小女仆",
                      onBlur: save
                    }, null, 8, ["modelValue"])
                  ]),
                  _: 1
                  /* STABLE */
                }),
                createVNode(_component_aicode_divider),
                createVNode(_component_aicode_field, { label: "人设" }, {
                  default: withCtx(() => [
                    createVNode(_component_aicode_textarea, {
                      modelValue: settings.value.persona,
                      "onUpdate:modelValue": _cache[21] || (_cache[21] = ($event) => settings.value.persona = $event),
                      placeholder: "决定桌宠用什么口吻说话",
                      onBlur: save
                    }, null, 8, ["modelValue"])
                  ]),
                  _: 1
                  /* STABLE */
                })
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "台词" }, {
              default: withCtx(() => [
                createVNode(unref(SettingSwitch), {
                  "model-value": settings.value.voice.mode === "auto",
                  title: "用模型生成台词",
                  subtitle: "按人设生成状态反馈；关闭后只用内置语料",
                  "onUpdate:modelValue": toggleVoice
                }, null, 8, ["model-value"]),
                settings.value.voice.mode === "auto" ? (openBlock(), createElementBlock(
                  Fragment,
                  { key: 0 },
                  [
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "供应商" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_select, {
                          modelValue: voiceDraft.value.providerId,
                          "onUpdate:modelValue": [
                            _cache[22] || (_cache[22] = ($event) => voiceDraft.value.providerId = $event),
                            onProviderChange
                          ],
                          options: providerOptions.value
                        }, null, 8, ["modelValue", "options"])
                      ]),
                      _: 1
                      /* STABLE */
                    }),
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "模型" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_select, {
                          modelValue: voiceDraft.value.model,
                          "onUpdate:modelValue": _cache[23] || (_cache[23] = ($event) => voiceDraft.value.model = $event),
                          options: modelOptions.value
                        }, null, 8, ["modelValue", "options"])
                      ]),
                      _: 1
                      /* STABLE */
                    }),
                    voiceHint.value ? (openBlock(), createElementBlock(
                      "p",
                      _hoisted_14,
                      toDisplayString(voiceHint.value),
                      1
                      /* TEXT */
                    )) : createCommentVNode("v-if", true)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : createCommentVNode("v-if", true),
                createElementVNode("div", _hoisted_15, [
                  createVNode(_component_aicode_button, {
                    disabled: saving.value,
                    onClick: sayHello
                  }, {
                    default: withCtx(() => [..._cache[40] || (_cache[40] = [
                      createTextVNode(
                        "让它说句话",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"])
                ])
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "语音（说出台词）" }, {
              default: withCtx(() => [
                _cache[43] || (_cache[43] = createElementVNode(
                  "p",
                  { class: "hint" },
                  " 桌宠没有文字气泡，台词一律用语音念出来。不配置语音时桌宠只会做动作，不会说话。 ",
                  -1
                  /* CACHED */
                )),
                createVNode(_component_aicode_divider),
                (openBlock(), createElementBlock(
                  Fragment,
                  { key: 0 },
                  [
                    createVNode(_component_aicode_field, { label: "供应商" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_select, {
                          modelValue: ttsDraft.value.providerId,
                          "onUpdate:modelValue": [
                            _cache[24] || (_cache[24] = ($event) => ttsDraft.value.providerId = $event),
                            onTtsProviderPick
                          ],
                          options: ttsProviderOptions
                        }, null, 8, ["modelValue"])
                      ]),
                      _: 1
                      /* STABLE */
                    }),
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "模型" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_input, {
                          modelValue: ttsDraft.value.model,
                          "onUpdate:modelValue": _cache[25] || (_cache[25] = ($event) => ttsDraft.value.model = $event),
                          placeholder: "gpt-4o-mini-tts"
                        }, null, 8, ["modelValue"])
                      ]),
                      _: 1
                      /* STABLE */
                    }),
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "音色" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_input, {
                          modelValue: ttsDraft.value.voice,
                          "onUpdate:modelValue": _cache[26] || (_cache[26] = ($event) => ttsDraft.value.voice = $event),
                          placeholder: "alloy"
                        }, null, 8, ["modelValue"])
                      ]),
                      _: 1
                      /* STABLE */
                    }),
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "API 地址（可留空）" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_input, {
                          modelValue: ttsDraft.value.baseUrl,
                          "onUpdate:modelValue": _cache[27] || (_cache[27] = ($event) => ttsDraft.value.baseUrl = $event),
                          placeholder: "https://api.openai.com/v1"
                        }, null, 8, ["modelValue"])
                      ]),
                      _: 1
                      /* STABLE */
                    }),
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "API Key" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_input, {
                          modelValue: ttsKeyInput.value,
                          "onUpdate:modelValue": _cache[28] || (_cache[28] = ($event) => ttsKeyInput.value = $event),
                          type: "password",
                          placeholder: ttsHasKey.value ? "已保存，留空则不修改" : "填入后保存"
                        }, null, 8, ["modelValue", "placeholder"])
                      ]),
                      _: 1
                      /* STABLE */
                    }),
                    createElementVNode("div", _hoisted_16, [
                      createVNode(_component_aicode_button, {
                        disabled: saving.value,
                        onClick: saveTts
                      }, {
                        default: withCtx(() => [..._cache[41] || (_cache[41] = [
                          createTextVNode(
                            "保存语音设置",
                            -1
                            /* CACHED */
                          )
                        ])]),
                        _: 1
                        /* STABLE */
                      }, 8, ["disabled"]),
                      createVNode(_component_aicode_button, {
                        disabled: busy.value,
                        onClick: previewTts
                      }, {
                        default: withCtx(() => [..._cache[42] || (_cache[42] = [
                          createTextVNode(
                            "试听",
                            -1
                            /* CACHED */
                          )
                        ])]),
                        _: 1
                        /* STABLE */
                      }, 8, ["disabled"])
                    ]),
                    ttsHint.value ? (openBlock(), createElementBlock(
                      "p",
                      _hoisted_17,
                      toDisplayString(ttsHint.value),
                      1
                      /* TEXT */
                    )) : createCommentVNode("v-if", true)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                ))
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "快捷操作" }, {
              default: withCtx(() => [
                createElementVNode("div", _hoisted_18, [
                  createVNode(_component_aicode_button, {
                    disabled: busy.value,
                    onClick: _cache[29] || (_cache[29] = ($event) => interact("headpat"))
                  }, {
                    default: withCtx(() => [..._cache[44] || (_cache[44] = [
                      createTextVNode(
                        "摸摸头",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"]),
                  createVNode(_component_aicode_button, {
                    disabled: busy.value,
                    onClick: _cache[30] || (_cache[30] = ($event) => interact("feed"))
                  }, {
                    default: withCtx(() => [..._cache[45] || (_cache[45] = [
                      createTextVNode(
                        "喂点心",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"]),
                  createVNode(_component_aicode_button, {
                    disabled: busy.value,
                    onClick: toggleSleep
                  }, {
                    default: withCtx(() => [
                      createTextVNode(
                        toDisplayString(state.value.sleeping ? "叫醒桌宠" : "哄它睡觉"),
                        1
                        /* TEXT */
                      )
                    ]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"]),
                  settings.value.pet.enabled ? (openBlock(), createBlock(_component_aicode_button, {
                    key: 0,
                    disabled: busy.value,
                    onClick: hidePet
                  }, {
                    default: withCtx(() => [..._cache[46] || (_cache[46] = [
                      createTextVNode(
                        "隐藏桌宠",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"])) : (openBlock(), createBlock(_component_aicode_button, {
                    key: 1,
                    disabled: busy.value,
                    onClick: showPet
                  }, {
                    default: withCtx(() => [..._cache[47] || (_cache[47] = [
                      createTextVNode(
                        "显示桌宠",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"]))
                ])
              ]),
              _: 1
              /* STABLE */
            })
          ],
          64
          /* STABLE_FRAGMENT */
        )) : (openBlock(), createElementBlock(
          Fragment,
          { key: 3 },
          [
            createVNode(_component_aicode_group, { title: "扩充动画" }, {
              default: withCtx(() => [
                createElementVNode(
                  "p",
                  _hoisted_19,
                  " 插件包自带 " + toDisplayString(coreCount.value) + " 个核心动画，保证开箱可用。其余 " + toDisplayString(missingCount.value) + " 个可按需下载到本机， 不会同步、不占插件包体积。 ",
                  1
                  /* TEXT */
                ),
                createElementVNode("div", _hoisted_20, [
                  createElementVNode(
                    "span",
                    null,
                    "已安装 " + toDisplayString(availableCount.value) + " / " + toDisplayString(totalCount.value),
                    1
                    /* TEXT */
                  ),
                  downloading.value ? (openBlock(), createElementBlock(
                    "span",
                    _hoisted_21,
                    toDisplayString(progress.value.done) + " / " + toDisplayString(progress.value.total),
                    1
                    /* TEXT */
                  )) : createCommentVNode("v-if", true)
                ]),
                downloading.value ? (openBlock(), createElementBlock("div", _hoisted_22, [
                  createElementVNode(
                    "span",
                    {
                      style: normalizeStyle({ width: progressPercent.value + "%" })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ])) : createCommentVNode("v-if", true),
                createElementVNode("div", _hoisted_23, [
                  createVNode(_component_aicode_button, {
                    variant: "primary",
                    disabled: downloading.value || missingCount.value === 0,
                    onClick: downloadAssets
                  }, {
                    default: withCtx(() => [
                      createTextVNode(
                        toDisplayString(missingCount.value === 0 ? "已全部安装" : downloading.value ? "下载中…" : "下载全部动画"),
                        1
                        /* TEXT */
                      )
                    ]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"]),
                  downloading.value ? (openBlock(), createBlock(_component_aicode_button, {
                    key: 0,
                    disabled: busy.value,
                    onClick: cancelDownload
                  }, {
                    default: withCtx(() => [..._cache[48] || (_cache[48] = [
                      createTextVNode(
                        "取消",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"])) : createCommentVNode("v-if", true)
                ]),
                assetHint.value ? (openBlock(), createElementBlock(
                  "p",
                  _hoisted_24,
                  toDisplayString(assetHint.value),
                  1
                  /* TEXT */
                )) : createCommentVNode("v-if", true),
                createVNode(_component_aicode_divider),
                createVNode(_component_aicode_field, { label: "下载源" }, {
                  default: withCtx(() => [
                    createVNode(_component_aicode_select, {
                      modelValue: settings.value.assetSource.provider,
                      "onUpdate:modelValue": [
                        _cache[31] || (_cache[31] = ($event) => settings.value.assetSource.provider = $event),
                        save
                      ],
                      options: assetSources
                    }, null, 8, ["modelValue"])
                  ]),
                  _: 1
                  /* STABLE */
                }),
                settings.value.assetSource.provider === "custom" ? (openBlock(), createElementBlock(
                  Fragment,
                  { key: 2 },
                  [
                    createVNode(_component_aicode_divider),
                    createVNode(_component_aicode_field, { label: "自建地址" }, {
                      default: withCtx(() => [
                        createVNode(_component_aicode_input, {
                          modelValue: settings.value.assetSource.baseUrl,
                          "onUpdate:modelValue": _cache[32] || (_cache[32] = ($event) => settings.value.assetSource.baseUrl = $event),
                          placeholder: "https://example.com/pet-assets",
                          onBlur: save
                        }, null, 8, ["modelValue"])
                      ]),
                      _: 1
                      /* STABLE */
                    })
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : createCommentVNode("v-if", true)
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "动画清单" }, {
              default: withCtx(() => [
                (openBlock(true), createElementBlock(
                  Fragment,
                  null,
                  renderList(animationGroups.value, (group) => {
                    return openBlock(), createElementBlock("div", {
                      key: group.cat,
                      class: "anim-group"
                    }, [
                      createElementVNode(
                        "div",
                        _hoisted_25,
                        toDisplayString(group.label) + "（" + toDisplayString(group.items.length) + "）",
                        1
                        /* TEXT */
                      ),
                      createElementVNode("div", _hoisted_26, [
                        (openBlock(true), createElementBlock(
                          Fragment,
                          null,
                          renderList(group.items, (item) => {
                            return openBlock(), createElementBlock("button", {
                              key: item.name,
                              type: "button",
                              class: normalizeClass(["anim-chip", { off: item.disabled, core: item.core, missing: !item.available }]),
                              title: item.coresHint,
                              onClick: ($event) => toggleAnimation(item.name)
                            }, toDisplayString(item.name), 11, _hoisted_27);
                          }),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                )),
                _cache[49] || (_cache[49] = createElementVNode(
                  "p",
                  { class: "hint" },
                  "点击可禁用某个动画；灰色空心表示尚未下载。",
                  -1
                  /* CACHED */
                ))
              ]),
              _: 1
              /* STABLE */
            }),
            createVNode(_component_aicode_group, { title: "维护" }, {
              default: withCtx(() => [
                createElementVNode("div", _hoisted_28, [
                  createVNode(_component_aicode_button, {
                    disabled: busy.value,
                    onClick: reset
                  }, {
                    default: withCtx(() => [..._cache[50] || (_cache[50] = [
                      createTextVNode(
                        "恢复默认设置",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"]),
                  createVNode(_component_aicode_button, {
                    disabled: busy.value || !settings.value.pet.enabled,
                    onClick: hidePet
                  }, {
                    default: withCtx(() => [..._cache[51] || (_cache[51] = [
                      createTextVNode(
                        "关闭浮层",
                        -1
                        /* CACHED */
                      )
                    ])]),
                    _: 1
                    /* STABLE */
                  }, 8, ["disabled"])
                ]),
                createVNode(_component_aicode_divider),
                createVNode(_component_aicode_info_row, {
                  label: "插件数据",
                  value: dataDir.value || "加载中…"
                }, null, 8, ["value"])
              ]),
              _: 1
              /* STABLE */
            })
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        createElementVNode("div", _hoisted_29, [
          createVNode(_component_aicode_button, {
            variant: "primary",
            disabled: saving.value,
            onClick: save
          }, {
            default: withCtx(() => [
              createTextVNode(
                toDisplayString(saving.value ? "保存中…" : "保存设置"),
                1
                /* TEXT */
              )
            ]),
            _: 1
            /* STABLE */
          }, 8, ["disabled"])
        ])
      ]);
    };
  }
});
const app = createApp(_sfc_main);
if (window.AicodeUI) app.use(window.AicodeUI);
app.mount("#app");
