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
const createBlock = Vue.createBlock;
const createCommentVNode = Vue.createCommentVNode;
const createElementBlock = Vue.createElementBlock;
const createElementVNode = Vue.createElementVNode;
Vue.createHydrationRenderer;
Vue.createPropsRestProxy;
Vue.createRenderer;
Vue.createSSRApp;
Vue.createSlots;
Vue.createStaticVNode;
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
const isRef = Vue.isRef;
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
const normalizeStyle = Vue.normalizeStyle;
Vue.onActivated;
Vue.onBeforeMount;
const onBeforeUnmount = Vue.onBeforeUnmount;
Vue.onBeforeUpdate;
Vue.onDeactivated;
Vue.onErrorCaptured;
const onMounted = Vue.onMounted;
Vue.onRenderTracked;
Vue.onRenderTriggered;
Vue.onScopeDispose;
Vue.onServerPrefetch;
Vue.onUnmounted;
Vue.onUpdated;
Vue.onWatcherCleanup;
const openBlock = Vue.openBlock;
Vue.patchProp;
Vue.popScopeId;
Vue.provide;
Vue.proxyRefs;
Vue.pushScopeId;
Vue.queuePostFlushCb;
Vue.reactive;
Vue.readonly;
const ref = Vue.ref;
Vue.registerRuntimeCompiler;
Vue.render;
const renderList = Vue.renderList;
const renderSlot = Vue.renderSlot;
Vue.resolveComponent;
Vue.resolveDirective;
Vue.resolveDynamicComponent;
Vue.resolveFilter;
Vue.resolveTransitionHooks;
Vue.setBlockTracking;
Vue.setDevtoolsHook;
Vue.setTransitionHooks;
Vue.shallowReactive;
Vue.shallowReadonly;
const shallowRef = Vue.shallowRef;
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
const unref = Vue.unref;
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
Vue.vModelCheckbox;
Vue.vModelDynamic;
Vue.vModelRadio;
Vue.vModelSelect;
const vModelText = Vue.vModelText;
Vue.vShow;
Vue.version;
Vue.warn;
Vue.watch;
Vue.watchEffect;
Vue.watchPostEffect;
Vue.watchSyncEffect;
Vue.withAsyncContext;
Vue.withCtx;
Vue.withDefaults;
const withDirectives = Vue.withDirectives;
Vue.withKeys;
Vue.withMemo;
Vue.withModifiers;
Vue.withScopeId;
const MOOD_DEFAULT = 70;
const INSET_MIN = -16;
const INSET_MAX = 48;
function readInset(raw) {
  const d = DEFAULT_SETTINGS.pet.areaInset;
  if (!raw || typeof raw !== "object") return { ...d };
  const o = raw;
  const pick = (k) => clamp(Math.round(readNumber(o[k], d[k])), INSET_MIN, INSET_MAX);
  return { top: pick("top"), bottom: pick("bottom"), left: pick("left"), right: pick("right") };
}
const SIZE_MIN = 20;
const SIZE_MAX = 100;
const AREA_MIN = 0;
const DEFAULT_SETTINGS = {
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
  petName: "蓝毛小女仆",
  persona: "你是主人手机上的 Q 版蓝发小女仆桌宠。说话温柔、俏皮、简短，不提自己是 AI。",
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
function clamp(value, lo, hi) {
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
    speed: clamp(readNumber(input.speed, 1), 0.5, 2)
  };
}
function migrateSize(rawSize, alreadyNewFormat) {
  const value = readNumber(rawSize, DEFAULT_SETTINGS.pet.size);
  const mapped = alreadyNewFormat ? value : value * 0.78;
  return Math.round(clamp(mapped, SIZE_MIN, SIZE_MAX));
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
  const idleMin = clamp(
    readNumber(behaviorRaw.idleMinMs, DEFAULT_SETTINGS.behavior.idleMinMs),
    2e3,
    6e5
  );
  const idleMax = clamp(
    readNumber(behaviorRaw.idleMaxMs, DEFAULT_SETTINGS.behavior.idleMaxMs),
    idleMin,
    9e5
  );
  return {
    pet: {
      enabled: readBoolean(petRaw.enabled, DEFAULT_SETTINGS.pet.enabled),
      autoStart: readBoolean(petRaw.autoStart, DEFAULT_SETTINGS.pet.autoStart),
      size: migrateSize(petRaw.size, Object.prototype.hasOwnProperty.call(petRaw, "snap")),
      areaPercent: clamp(Math.round(readNumber(petRaw.areaPercent, DEFAULT_SETTINGS.pet.areaPercent)), AREA_MIN, 100),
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
      whisperIntervalMinutes: clamp(
        readNumber(behaviorRaw.whisperIntervalMinutes, legacyWhisperMinutes),
        1,
        720
      ),
      autoSleepMinutes: clamp(
        readNumber(behaviorRaw.autoSleepMinutes, DEFAULT_SETTINGS.behavior.autoSleepMinutes),
        0,
        600
      ),
      tapQuietMs: clamp(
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
export {
  DEFAULT_SETTINGS as D,
  Fragment as F,
  INSET_MAX as I,
  MOOD_DEFAULT as M,
  SIZE_MAX as S,
  createElementVNode as a,
  createTextVNode as b,
  createElementBlock as c,
  defineComponent as d,
  createCommentVNode as e,
  computed as f,
  createVNode as g,
  SIZE_MIN as h,
  isRef as i,
  renderList as j,
  INSET_MIN as k,
  createBlock as l,
  normalizeClass as m,
  normalizeStyle as n,
  openBlock as o,
  ref as p,
  normalizeSettings as q,
  renderSlot as r,
  onMounted as s,
  toDisplayString as t,
  unref as u,
  vModelText as v,
  withDirectives as w,
  createApp as x,
  shallowRef as y,
  onBeforeUnmount as z
};
