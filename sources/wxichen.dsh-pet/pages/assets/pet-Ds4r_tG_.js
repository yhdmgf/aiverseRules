import { d as defineComponent, p as ref, D as DEFAULT_SETTINGS, M as MOOD_DEFAULT, y as shallowRef, f as computed, s as onMounted, z as onBeforeUnmount, o as openBlock, c as createElementBlock, m as normalizeClass, a as createElementVNode, t as toDisplayString, e as createCommentVNode, q as normalizeSettings, x as createApp } from "./settings-jyl04BlY.js";
const BODY_RATIO = 0.92;
const BOTTOM_GAP_DP = 32;
const CATALOG_CANVAS = [640, 360];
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
const CATEGORIES = ["idle", "turn", "drag", "click", "move", "random"];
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
function pickAnimation(items, options = {}) {
  var _a;
  const random = (_a = options.random) != null ? _a : Math.random;
  let pool = items;
  if (options.cat) pool = pool.filter((item) => item.cat === options.cat);
  if (options.filter) pool = pool.filter(options.filter);
  if (options.allowMirror === false) pool = pool.filter((item) => !item.noMirror);
  if (pool.length === 0) return null;
  const excluded = options.exclude ? pool.filter((item) => item.name !== options.exclude) : pool;
  const final = excluded.length > 0 ? excluded : pool;
  return final[Math.min(final.length - 1, Math.floor(random() * final.length))];
}
function paintRect(entry, canvasWidth, canvasHeight, bodyHeightPx, bottomGapPx = 0) {
  var _a;
  const [canvasW, canvasH] = CATALOG_CANVAS;
  const box = (_a = entry == null ? void 0 : entry.box) != null ? _a : [0, 0, canvasW, canvasH];
  const hasChar = Boolean(entry) && entry.char[2] > 8;
  const sx = Math.max(0, Math.min(canvasW - 1, box[0]));
  const sy = Math.max(0, Math.min(canvasH - 1, box[1]));
  const sw = Math.max(1, Math.min(canvasW - sx, box[2]));
  const sh = Math.max(1, Math.min(canvasH - sy, box[3]));
  const charH = hasChar ? entry.char[2] : sh;
  const targetBody = bodyHeightPx && bodyHeightPx > 0 ? bodyHeightPx : charH;
  const scale = targetBody / charH;
  const dw = sw * scale;
  const dh = sh * scale;
  const gapPx = Math.max(0, bottomGapPx);
  const baseline = hasChar ? entry.char[1] : sy + sh;
  const footOffset = (baseline - sy) * scale;
  const dy = Math.round(canvasHeight - gapPx - footOffset);
  const dx = hasChar ? Math.round(canvasWidth / 2 - (entry.char[0] - sx) * scale) : Math.round((canvasWidth - dw) / 2);
  return { sx, sy, sw, sh, dx, dy, dw, dh };
}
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
const WORK_PHASES = ["thinking", "working", "result", "waiting"];
const ONESHOT_PHASES = ["click", "success", "error", "turn", "sleepExit", "speak"];
const SLEEP_PHASES = ["sleep", "sleepEnter"];
function isWorking(machine) {
  return WORK_PHASES.includes(machine.phase);
}
function isSleeping(machine) {
  return SLEEP_PHASES.includes(machine.phase);
}
function isBusy(machine) {
  return machine.frozen || machine.phase === "drag" || machine.phase === "fly";
}
function isLooping(phase) {
  return ["idle", "turn", "random", "move", "drag", "sleep", "thinking", "working", "waiting"].includes(phase);
}
function enter(machine, phase, now) {
  return { ...machine, phase, since: now };
}
function transition(machine, event, now) {
  const { phase } = machine;
  if (machine.frozen && phase === "drag" && event.type !== "dragEnd") return null;
  switch (event.type) {
    case "ready":
      return phase === "boot" ? enter(machine, "idle", now) : null;
    case "dragStart":
      return { ...enter(machine, "drag", now), frozen: true };
    case "dragEnd":
      if (phase !== "drag") return null;
      if (event.settled) return { ...enter(machine, "idle", now), frozen: false };
      return { ...enter(machine, "fly", now), frozen: true };
    case "fly":
      return phase === "drag" ? enter(machine, "fly", now) : null;
    case "land":
      if (phase !== "fly") return null;
      return { ...enter(machine, "random", now), frozen: false };
    case "tap": {
      if (isSleeping(machine) || isBusy(machine)) return null;
      return enter(machine, "click", now);
    }
    case "sleep": {
      if (isSleeping(machine) || isBusy(machine)) return null;
      return enter(machine, "sleepEnter", now);
    }
    case "wake": {
      if (!isSleeping(machine)) return null;
      return enter(machine, "sleepExit", now);
    }
    case "runStarted": {
      if (isSleeping(machine)) return null;
      return {
        ...enter(machine, "thinking", now),
        // runId 只在一轮结束时递增：它标识「本轮的完成事件是否已过期」，
        // 开始时就加会让正常的一轮开始时也误伤上一轮的收尾动画。
        tools: 0
      };
    }
    case "toolStarted": {
      if (isSleeping(machine) || isBusy(machine)) return null;
      return { ...enter(machine, "working", now), tools: machine.tools + 1 };
    }
    case "toolFinished": {
      if (isSleeping(machine)) return null;
      return { ...machine, tools: Math.max(0, machine.tools - 1) };
    }
    case "notice": {
      if (isSleeping(machine)) return null;
      return enter(machine, event.phase, now);
    }
    case "runFinished": {
      if (isSleeping(machine)) {
        return { ...machine, runId: machine.runId + 1, tools: 0 };
      }
      const next = event.status === "success" ? "success" : event.status === "cancelled" ? "idle" : "error";
      return { ...enter(machine, next, now), runId: machine.runId + 1, tools: 0 };
    }
    case "say": {
      if (isSleeping(machine) || isBusy(machine)) return null;
      return enter(machine, "speak", now);
    }
    case "idleTick": {
      if (phase !== "idle") return null;
      return enter(machine, "random", now);
    }
    case "clipEnd": {
      if (phase === "sleepEnter") return enter(machine, "sleep", now);
      if (phase === "success" || phase === "error") return enter(machine, "idle", now);
      if (isWorking(machine)) {
        return machine.tools === 0 ? enter(machine, "idle", now) : null;
      }
      if (ONESHOT_PHASES.includes(phase)) {
        return enter(machine, "idle", now);
      }
      if (phase === "random" || phase === "move" || phase === "turn") {
        return enter(machine, "idle", now);
      }
      return null;
    }
    default:
      return null;
  }
}
const READY_TIMEOUT_MS = 4e3;
const END_SLACK_SEC = 0.25;
const MAX_CACHED = 12;
function createVideo() {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.style.position = "fixed";
  video.style.left = "-4000px";
  video.style.top = "-4000px";
  video.style.width = "4px";
  video.style.height = "4px";
  video.style.opacity = "0";
  video.style.pointerEvents = "none";
  return video;
}
function waitReady(video, timeoutMs = READY_TIMEOUT_MS) {
  if (video.readyState >= 2 && video.videoWidth > 0) return Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ok);
    };
    const onReady = () => finish(true);
    const onError = () => finish(false);
    const timer = window.setTimeout(() => finish(video.readyState >= 2 && video.videoWidth > 0), timeoutMs);
    function cleanup() {
      window.clearTimeout(timer);
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
    }
    video.addEventListener("canplay", onReady);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("error", onError);
    if (video.readyState >= 2 && video.videoWidth > 0) finish(true);
  });
}
class AnimationEngine {
  constructor(page, hooks = {}) {
    this.cache = /* @__PURE__ */ new Map();
    this.current = null;
    this.visible = null;
    this.mirror = false;
    this.disposed = false;
    this.seq = 0;
    this.watchdog = 0;
    this.preloadSeq = 0;
    this.page = page;
    this.hooks = hooks;
  }
  get currentName() {
    var _a, _b;
    return (_b = (_a = this.current) == null ? void 0 : _a.name) != null ? _b : "";
  }
  get isMirrored() {
    return this.mirror;
  }
  /** 已缓存的动作名，用于调试与日志。 */
  get cachedNames() {
    return [...this.cache.keys()];
  }
  setFacing(mirror) {
    this.mirror = mirror;
  }
  /** 取或创建某个素材的缓存元素。 */
  entryFor(source) {
    const existing = this.cache.get(source.name);
    if (existing && existing.url === source.url) {
      existing.usedAt = Date.now();
      existing.loop = source.loop;
      return existing;
    }
    if (existing) this.dropEntry(source.name);
    const video = createVideo();
    this.page.appendChild(video);
    const entry = {
      video,
      name: source.name,
      url: source.url,
      loop: source.loop,
      usedAt: Date.now(),
      ready: false
    };
    video.addEventListener("ended", () => this.handleEnded(entry));
    this.cache.set(source.name, entry);
    this.evictIfNeeded(source.name);
    return entry;
  }
  /** LRU 淘汰：保留当前正在播的元素，其余按最久未用释放。 */
  evictIfNeeded(keep) {
    if (this.cache.size <= MAX_CACHED) return;
    const candidates = [...this.cache.values()].filter((entry) => entry.name !== keep && entry !== this.visible).sort((a, b) => a.usedAt - b.usedAt);
    let overflow = this.cache.size - MAX_CACHED;
    for (const entry of candidates) {
      if (overflow <= 0) break;
      this.dropEntry(entry.name);
      overflow -= 1;
    }
  }
  dropEntry(name) {
    const entry = this.cache.get(name);
    if (!entry) return;
    this.cache.delete(name);
    try {
      entry.video.pause();
      entry.video.removeAttribute("src");
      entry.video.load();
    } catch (e) {
    }
    entry.video.remove();
  }
  /**
   * 加载并播放。素材已缓存且就绪时是同步级别的快（无需重新解码）。
   * `force` 为 true 时即使同名也从头开始。
   */
  async play(source, force = false) {
    var _a, _b, _c;
    if (this.disposed) return false;
    const currentEntry = this.current ? this.cache.get(this.current.name) : null;
    if (!force && ((_a = this.current) == null ? void 0 : _a.name) === source.name && currentEntry && !currentEntry.video.ended) {
      return true;
    }
    const seq = ++this.seq;
    const entry = this.entryFor(source);
    if (!entry.ready) {
      const video2 = entry.video;
      video2.loop = source.loop;
      video2.muted = true;
      if (video2.src !== source.url) {
        video2.src = source.url;
        video2.load();
      }
      try {
        video2.currentTime = 0;
      } catch (e) {
      }
      const ok = await waitReady(video2);
      if (this.disposed || seq !== this.seq) return false;
      if (!ok) {
        this.dropEntry(source.name);
        (_c = (_b = this.hooks).onError) == null ? void 0 : _c.call(_b, source.name, "素材加载失败");
        return false;
      }
      entry.ready = true;
    }
    if (this.disposed || seq !== this.seq) return false;
    const video = entry.video;
    video.loop = source.loop;
    video.muted = true;
    try {
      video.currentTime = 0;
    } catch (e) {
    }
    try {
      void video.play().catch(() => {
      });
    } catch (e) {
      return false;
    }
    const previous = this.visible;
    this.visible = entry;
    this.current = source;
    if (previous && previous !== entry) {
      window.setTimeout(() => {
        if (this.disposed) return;
        if (previous === this.visible) return;
        try {
          previous.video.pause();
        } catch (e) {
        }
      }, 120);
    }
    this.armWatchdog(video, source);
    return true;
  }
  /** 当前可见 video，供 canvas 绘制。 */
  activeVideo() {
    const entry = this.visible;
    if (!entry) return null;
    return entry.video.readyState >= 2 && entry.video.videoWidth > 0 ? entry.video : null;
  }
  /**
   * 预加载到缓存：把素材读进它自己的 video 并等到可播放。
   * 之后正式播放时无需再解码，切过去几乎无延迟。
   */
  async preload(source) {
    if (this.disposed) return;
    const seq = ++this.preloadSeq;
    const entry = this.entryFor(source);
    if (entry.ready) return;
    const video = entry.video;
    video.loop = source.loop;
    video.muted = true;
    if (video.src !== source.url) {
      video.src = source.url;
      video.load();
    }
    const ok = await waitReady(video, 6e3);
    if (this.disposed || seq > this.preloadSeq) return;
    if (!ok) {
      this.dropEntry(source.name);
      return;
    }
    entry.ready = true;
    try {
      video.pause();
      video.currentTime = 0;
    } catch (e) {
    }
  }
  /** 批量预热；串行避免同时解码太多把 CPU 打满。 */
  async preloadMany(sources) {
    for (const source of sources) {
      if (this.disposed) return;
      try {
        await this.preload(source);
      } catch (e) {
      }
    }
  }
  armWatchdog(video, source) {
    window.clearTimeout(this.watchdog);
    if (source.loop) return;
    const duration = Number.isFinite(video.duration) && video.duration > 0.2 ? video.duration : 10;
    this.watchdog = window.setTimeout(() => {
      var _a, _b, _c;
      if (this.disposed) return;
      if (((_a = this.current) == null ? void 0 : _a.name) !== source.name) return;
      (_c = (_b = this.hooks).onEnded) == null ? void 0 : _c.call(_b, source.name);
    }, duration * 1e3 + 2e3);
  }
  handleEnded(entry) {
    var _a, _b;
    if (this.disposed) return;
    if (entry !== this.visible) return;
    if (!this.current || entry.name !== this.current.name) return;
    if (this.current.loop) return;
    const video = entry.video;
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const currentTime = video.currentTime;
    if (!video.ended && duration > 0.2 && currentTime < duration - END_SLACK_SEC) return;
    window.clearTimeout(this.watchdog);
    (_b = (_a = this.hooks).onEnded) == null ? void 0 : _b.call(_a, this.current.name);
  }
  pause() {
    var _a;
    try {
      (_a = this.visible) == null ? void 0 : _a.video.pause();
    } catch (e) {
    }
  }
  resume() {
    var _a;
    if (this.disposed) return;
    try {
      void ((_a = this.visible) == null ? void 0 : _a.video.play().catch(() => {
      }));
    } catch (e) {
    }
  }
  /** 页面切到后台时彻底停解码，回来再恢复。 */
  setSuspended(suspended) {
    if (suspended) {
      this.pause();
      return;
    }
    this.resume();
  }
  dispose() {
    this.disposed = true;
    window.clearTimeout(this.watchdog);
    for (const name of [...this.cache.keys()]) this.dropEntry(name);
    this.visible = null;
    this.current = null;
  }
}
const OBJECT_URL_LIMIT = 32;
const objectUrls = /* @__PURE__ */ new Map();
const pending = /* @__PURE__ */ new Map();
function bundledUrl(file) {
  return new URL("../assets/animations/" + encodeURIComponent(file), window.location.href).href;
}
function base64ToBlobUrl(base64, mimeType) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}
function releaseUrl(name) {
  const url = objectUrls.get(name);
  if (!url) return;
  objectUrls.delete(name);
  URL.revokeObjectURL(url);
}
function cachedUrl(name) {
  return objectUrls.get(name);
}
function rememberUrl(name, url) {
  releaseUrl(name);
  objectUrls.set(name, url);
  while (objectUrls.size > OBJECT_URL_LIMIT) {
    const oldest = objectUrls.keys().next().value;
    if (!oldest || oldest === name) break;
    releaseUrl(oldest);
  }
}
function setPending(name, task) {
  pending.set(name, task);
  void task.finally(() => pending.delete(name)).catch(() => {
  });
}
function pendingUrl(name) {
  return pending.get(name);
}
async function loadJson(url) {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return await response.json();
  } catch (fetchError) {
    const text = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", url, true);
      xhr.onload = () => xhr.status === 0 || xhr.status >= 200 ? resolve(xhr.responseText) : reject(new Error("HTTP " + xhr.status));
      xhr.onerror = () => reject(new Error("网络请求失败"));
      xhr.send();
    }).catch(() => {
      throw fetchError;
    });
    return JSON.parse(text);
  }
}
async function loadCatalog() {
  const url = new URL("../assets/catalog.json", window.location.href).href;
  const raw = await loadJson(url);
  const items = normalizeCatalog(raw);
  return {
    catalog: raw != null ? raw : {},
    items,
    coreNames: new Set(items.filter((item) => item.core).map((item) => item.name))
  };
}
const _hoisted_1 = {
  key: 0,
  class: "notice"
};
const FRAME_ACTIVE_MS = 1e3 / 25;
const FRAME_IDLE_MS = 1e3 / 10;
const PAINT_INTERVAL_MS = 1e3 / 30;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "pet",
  setup(__props) {
    const rootEl = ref(null);
    const canvasEl = ref(null);
    const settings = ref(DEFAULT_SETTINGS);
    const state = ref({
      sleeping: false,
      runActive: false,
      toolsActive: 0,
      mood: MOOD_DEFAULT,
      lastAnimation: null,
      updatedAt: 0
    });
    const machine = shallowRef({
      phase: "boot",
      since: 0,
      runId: 0,
      tools: 0,
      frozen: false
    });
    let phase = "boot";
    const catalog = ref(null);
    const items = ref([]);
    const downloaded = ref(/* @__PURE__ */ new Set());
    let layoutPending = false;
    const dragActive = ref(false);
    const notice = ref("");
    const engine = shallowRef(null);
    const facing = ref(1);
    const originX = ref(0);
    const originY = ref(0);
    const windowWidth = ref(240);
    const windowHeight = ref(260);
    let ctx2d = null;
    let lastFrameAt = 0;
    let noticeTimer = null;
    let idleTimer = null;
    let quietUntil = 0;
    let offMessage = null;
    let audioCtx = null;
    let speechEl = null;
    const corePlayable = computed(() => new Set(items.value.filter((item) => item.core).map((item) => item.name)));
    function playableNames() {
      return /* @__PURE__ */ new Set([...corePlayable.value, ...downloaded.value]);
    }
    async function resolveSource(entry) {
      const cached = cachedUrl(entry.name);
      if (cached) return cached;
      const inFlight = pendingUrl(entry.name);
      if (inFlight) return inFlight;
      if (entry.core) {
        const url = bundledUrl(entry.asset);
        rememberUrl(entry.name, url);
        return url;
      }
      if (!downloaded.value.has(entry.name)) return null;
      const task = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("素材分片超时")), 15e3);
        assetWaiters.set(entry.name, {
          resolve: (base64) => {
            clearTimeout(timer);
            const url = base64ToBlobUrl(base64, "video/webm");
            rememberUrl(entry.name, url);
            resolve(url);
          },
          reject: (error) => {
            clearTimeout(timer);
            reject(error);
          }
        });
        void aicode.overlay.postMessage({ type: "asset.request", name: entry.name }).catch((error) => {
          clearTimeout(timer);
          assetWaiters.delete(entry.name);
          reject(error);
        });
      });
      setPending(entry.name, task);
      return task;
    }
    const assetWaiters = /* @__PURE__ */ new Map();
    function settleAsset(message) {
      const name = typeof message.name === "string" ? message.name : "";
      const waiter = assetWaiters.get(name);
      if (!waiter) return;
      assetWaiters.delete(name);
      if (typeof message.base64 === "string" && message.base64) waiter.resolve(message.base64);
      else waiter.reject(new Error(typeof message.error === "string" ? message.error : "素材为空"));
    }
    function flushLayout() {
      if (!layoutPending) return;
      layoutPending = false;
      window.setTimeout(() => {
        layoutPending = false;
        layout();
      }, 120);
    }
    function layout() {
      if (dragActive.value || phase === "drag" || phase === "fly") {
        layoutPending = true;
        return;
      }
      const base = maxActionSize$1(settings.value.pet.size);
      reportDiag("layout 触发 | want=" + base.width + "x" + base.height);
      void applyWindowSize(base.width, base.height);
    }
    async function applyWindowSize(targetW, targetH) {
      const applied = await resizeTo(targetW, targetH);
      if (applied.width === targetW && applied.height === targetH) {
        windowWidth.value = targetW;
        windowHeight.value = targetH;
        window.setTimeout(mountCanvas, 60);
        return;
      }
      const retry = await resizeTo(targetW, targetH);
      windowWidth.value = retry.width;
      windowHeight.value = retry.height;
      window.setTimeout(mountCanvas, 60);
      reportDiag("窗口已调整");
    }
    async function resizeTo(targetW, targetH) {
      const bridge = aicode == null ? void 0 : aicode.overlay;
      reportDiag(
        "resize 前 | hasResize=" + (typeof (bridge == null ? void 0 : bridge.resize) === "function") + " want=" + targetW + "x" + targetH
      );
      try {
        const ret = await aicode.overlay.resize(targetW, targetH);
        reportDiag("resize 返回 | " + JSON.stringify(ret != null ? ret : null));
      } catch (error) {
        reportDiag("resize 抛错：" + (error instanceof Error ? error.message : String(error)));
      }
      try {
        const self = await aicode.overlay.self();
        const width = typeof self.width === "number" && self.width > 0 ? self.width : targetW;
        const height = typeof self.height === "number" && self.height > 0 ? self.height : targetH;
        return { width, height };
      } catch (e) {
        return { width: targetW, height: targetH };
      }
    }
    function maxActionSize$1(size) {
      const pet = settings.value.pet;
      return maxActionSize(items.value, {
        size,
        areaPercent: pet.areaPercent,
        areaFineTune: pet.areaFineTune,
        areaInset: pet.areaInset
      });
    }
    function mountCanvas() {
      const canvas = canvasEl.value;
      if (!canvas) return;
      const cssW = Math.max(1, canvas.clientWidth || windowWidth.value);
      const cssH = Math.max(1, canvas.clientHeight || windowHeight.value);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      ctx2d = ctx2d != null ? ctx2d : canvas.getContext("2d");
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
        ctx2d = canvas.getContext("2d");
        ctx2d == null ? void 0 : ctx2d.clearRect(0, 0, bw, bh);
        lastFrameAt = 0;
        requestPaintNow();
      }
      updateDragRegion(cssW, cssH);
    }
    function updateDragRegion(cssW, cssH) {
      void aicode.overlay.setDragRegion({ left: 0, top: 0, width: cssW, height: cssH }).catch(() => {
      });
    }
    function fitBodyToCanvas(entry, canvasW, canvasH, sizeDp, dpr, gapPx) {
      const want = Math.round(sizeDp * dpr);
      if (!entry || entry.char[2] <= 8) return want;
      const fits = (body) => {
        const r = paintRect(entry, canvasW, canvasH, body, gapPx);
        return r.dx >= -1 && r.dy >= -1 && r.dx + r.dw <= canvasW + 1 && r.dy + r.dh <= canvasH + 1;
      };
      if (fits(want)) return want;
      let lo = 8;
      let hi = want;
      for (let i = 0; i < 12 && hi - lo > 1; i += 1) {
        const mid = Math.round((lo + hi) / 2);
        if (fits(mid)) lo = mid;
        else hi = mid;
      }
      return Math.max(8, lo);
    }
    function paint(now) {
      var _a, _b, _c, _d, _e, _f;
      const canvas = canvasEl.value;
      if (!canvas) return;
      if (!ctx2d) ctx2d = canvas.getContext("2d");
      const context = ctx2d;
      const video = (_b = (_a = engine.value) == null ? void 0 : _a.activeVideo()) != null ? _b : null;
      if (!context) return;
      const active = phase !== "idle" && phase !== "sleep" ? FRAME_ACTIVE_MS : FRAME_IDLE_MS;
      if (now - lastFrameAt < active) return;
      lastFrameAt = now;
      if (!video) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      const entry = (_e = findEntry(items.value, (_d = (_c = engine.value) == null ? void 0 : _c.currentName) != null ? _d : "")) != null ? _e : null;
      const dpr = canvas.clientHeight > 0 ? canvas.height / canvas.clientHeight : 1;
      const areaRatio = Math.max(0, Math.min(100, settings.value.pet.areaPercent)) / 100;
      const fine = settings.value.pet.areaFineTune;
      const gapPx = fine ? Math.max(0, settings.value.pet.areaInset.bottom) * dpr : BOTTOM_GAP_DP * dpr * areaRatio;
      const bodyPx = fitBodyToCanvas(
        entry,
        canvas.width,
        canvas.height,
        settings.value.pet.size,
        dpr,
        gapPx
      );
      const rect = paintRect(entry, canvas.width, canvas.height, bodyPx, gapPx);
      if (fine) {
        const inset = settings.value.pet.areaInset;
        const scale = rect.dh / rect.sh;
        const cw = canvas.width;
        const ch = canvas.height;
        const bodyH = entry && entry.char[2] > 8 ? entry.char[2] * scale : rect.dh;
        const availW = Math.max(1, cw - inset.left * dpr - inset.right * dpr);
        const availH = Math.max(1, ch - inset.top * dpr - inset.bottom * dpr);
        const extraW = Math.max(0, availW - bodyH * 0.62);
        const extraH = Math.max(0, availH - bodyH);
        const wantCenterX = inset.left * dpr + extraW / 2 + (availW - extraW) / 2;
        const curCenterX = entry ? rect.dx + (entry.char[0] - rect.sx) * scale : rect.dx + rect.dw / 2;
        rect.dx += Math.round(wantCenterX - curCenterX);
        if (entry && entry.char[2] > 8) {
          const headOffsetInBox = (entry.char[1] - entry.char[2] - rect.sy) * scale;
          rect.dy = Math.round(inset.top * dpr + extraH / 2 - headOffsetInBox);
        } else {
          rect.dy = Math.round(inset.top * dpr + extraH / 2);
        }
      }
      const mirror = facing.value < 0 && !((_f = entry == null ? void 0 : entry.noMirror) != null ? _f : false);
      context.save();
      if (mirror) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
      }
      try {
        context.drawImage(video, rect.sx, rect.sy, rect.sw, rect.sh, rect.dx, rect.dy, rect.dw, rect.dh);
      } catch (e) {
      }
      context.restore();
      if (settings.value.pet.showAreaOutline) {
        context.save();
        context.setLineDash([4, 4]);
        context.lineWidth = 1;
        context.strokeStyle = "rgba(120, 160, 255, 0.55)";
        context.strokeRect(0.5, 0.5, canvas.width - 1, canvas.height - 1);
        context.restore();
      }
    }
    let frameTimer = null;
    function requestPaintNow() {
      lastFrameAt = 0;
      try {
        paint(performance.now());
      } catch (e) {
      }
    }
    function startFrameLoop() {
      if (frameTimer) clearInterval(frameTimer);
      frameTimer = setInterval(() => {
        try {
          paint(performance.now());
        } catch (error) {
          console.warn("绘制失败", error);
        }
      }, PAINT_INTERVAL_MS);
    }
    function stopFrameLoop() {
      if (frameTimer) clearInterval(frameTimer);
      frameTimer = null;
    }
    function dispatch(event) {
      const next = transition(machine.value, event, Date.now());
      if (!next) return;
      machine.value = next;
      const changed = next.phase !== phase;
      phase = next.phase;
      if (changed) void onPhaseEntered(next.phase);
    }
    function pickForPhase(target) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i;
      const available = playableNames();
      const usable = (entry) => available.has(entry.name);
      const disabled = new Set(settings.value.behavior.disabledAnimations);
      const allowed = (entry) => usable(entry) && !disabled.has(entry.name);
      const last = (_b = (_a = engine.value) == null ? void 0 : _a.currentName) != null ? _b : null;
      const mirrorSafe = facing.value < 0;
      if (target === "idle") {
        const idle = items.value.filter((item) => item.cat === "idle" && allowed(item));
        return (_c = idle[0]) != null ? _c : null;
      }
      if (target === "random") {
        if (!settings.value.behavior.randomActions) return pickForPhase("idle");
        return pickAnimation(items.value, { cat: "random", filter: allowed });
      }
      if (target === "click") {
        return pickAnimation(items.value, { cat: "click", filter: allowed, allowMirror: !mirrorSafe });
      }
      if (target === "turn") {
        return pickAnimation(items.value, { cat: "turn", filter: allowed });
      }
      if (target === "drag" || target === "fly") {
        return pickAnimation(items.value, { cat: "drag", filter: allowed });
      }
      if (target === "success") {
        const hit = items.value.filter((item) => item.name === "工作状态-雀跃庆祝" && allowed(item));
        return (_d = hit[0]) != null ? _d : pickAnimation(items.value, { cat: "random", filter: allowed });
      }
      if (target === "error") {
        const hit = items.value.filter((item) => item.name === "工作状态-垂头叹气冒汗" && allowed(item));
        return (_e = hit[0]) != null ? _e : pickAnimation(items.value, { cat: "random", filter: allowed });
      }
      if (target === "thinking") {
        const hit = items.value.filter((item) => item.name === "工作状态-思考冒泡" && allowed(item));
        return (_f = hit[0]) != null ? _f : pickAnimation(items.value, { cat: "random", filter: allowed });
      }
      if (target === "working") {
        const pool = items.value.filter(
          (item) => allowed(item) && (item.name === "工作状态-忙碌点按" || item.name === "工作状态-清点归档" || item.name === "工作状态-原地踱步张望")
        );
        return pool.length > 0 ? pickAnimation(pool, { exclude: last }) : pickAnimation(items.value, { cat: "random", filter: allowed });
      }
      if (target === "waiting" || target === "result") {
        const hit = items.value.filter((item) => item.name === "工作状态-清点归档" && allowed(item));
        return (_g = hit[0]) != null ? _g : pickAnimation(items.value, { cat: "random", filter: allowed });
      }
      if (target === "sleep" || target === "sleepEnter") {
        const hit = items.value.filter((item) => item.name === "原地小憩沉眠" && allowed(item));
        return (_h = hit[0]) != null ? _h : null;
      }
      if (target === "sleepExit") {
        return (_i = items.value.find((item) => item.name === "打瞌睡被惊醒" && allowed(item))) != null ? _i : null;
      }
      return null;
    }
    async function playPhase(target, force = false) {
      var _a;
      const entry = pickForPhase(target);
      if (!entry) return;
      const url = await resolveSource(entry);
      if (!url) return;
      const looping = isLooping(target);
      const ok = await ((_a = engine.value) == null ? void 0 : _a.play(
        { name: entry.name, url, loop: looping, noMirror: entry.noMirror },
        force
      ));
      if (!ok) return;
      scheduleIdle();
    }
    async function onPhaseEntered(next) {
      var _a;
      if (next === "drag") {
        if (dragClip) {
          void ((_a = engine.value) == null ? void 0 : _a.play(dragClip, true));
          return;
        }
        void playPhase("drag", true);
        return;
      }
      if (next === "fly") return;
      if (next === "speak") {
        return;
      }
      await playPhase(next);
    }
    function scheduleIdle() {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = null;
      if (phase !== "idle") return;
      if (settings.value.behavior.autoSleepMinutes > 0) {
        const sleepMs = settings.value.behavior.autoSleepMinutes * 6e4;
        idleTimer = setTimeout(() => {
          idleTimer = null;
          dispatch({ type: "sleep" });
        }, sleepMs);
        return;
      }
      if (!settings.value.behavior.randomActions) return;
      const { idleMinMs, idleMaxMs } = settings.value.behavior;
      const delay = Math.max(idleMinMs, quietUntil - Date.now()) + Math.random() * Math.max(0, idleMaxMs - idleMinMs);
      idleTimer = setTimeout(() => {
        idleTimer = null;
        if (Date.now() < quietUntil) {
          scheduleIdle();
          return;
        }
        dispatch({ type: "idleTick" });
      }, Math.max(1e3, delay));
    }
    function flashNotice(text, durationMs = 2600) {
      notice.value = text;
      if (noticeTimer) clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => {
        notice.value = "";
        noticeTimer = null;
      }, durationMs);
    }
    function playClickSound() {
      if (!settings.value.pet.clickSound) return;
      try {
        audioCtx = audioCtx != null ? audioCtx : new AudioContext();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.12);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
      } catch (e) {
      }
    }
    let audioUnlocked = false;
    let unlockEl = null;
    function unlockAudio() {
      if (audioUnlocked) return;
      try {
        if (!unlockEl) {
          unlockEl = new Audio();
          unlockEl.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=";
          unlockEl.volume = 0;
        }
        void unlockEl.play().then(() => {
          audioUnlocked = true;
          unlockEl == null ? void 0 : unlockEl.pause();
        }).catch(() => {
        });
      } catch (e) {
      }
    }
    function playSpeech(audio) {
      if (!(audio == null ? void 0 : audio.url)) return;
      if (!speechEl) {
        speechEl = new Audio();
        speechEl.preload = "auto";
      }
      speechEl.pause();
      speechEl.src = audio.url;
      void speechEl.play().catch(() => {
      });
    }
    let drag = null;
    async function syncOverlayGeometry() {
      try {
        const self = await aicode.overlay.self();
        if (typeof self.x === "number") originX.value = self.x;
        if (typeof self.y === "number") originY.value = self.y;
      } catch (e) {
      }
    }
    function onImmediatePointerDown(event) {
      unlockAudio();
      if (event.button !== 0 && event.pointerType === "mouse") return;
      ensureDragClip();
      if (phase !== "drag") dispatch({ type: "dragStart" });
    }
    function onPointerDownEvent(event) {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      unlockAudio();
      ensureDragClip();
      if (phase !== "drag") dispatch({ type: "dragStart" });
      const now = performance.now() / 1e3;
      drag = {
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        startAt: now,
        moved: false,
        trail: [{ t: now, x: event.clientX, y: event.clientY }],
        pointerId: event.pointerId,
        originX: originX.value,
        originY: originY.value
      };
    }
    function onPointerMoveEvent(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;
      const now = performance.now() / 1e3;
      drag.trail.push({ t: now, x: event.clientX, y: event.clientY });
      if (drag.trail.length > 60) drag.trail.shift();
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
    }
    function onHostDragEnd(payload) {
      clearLongPressReset();
      drag = null;
      dragActive.value = false;
      flushLayout();
      if (typeof payload.x === "number") originX.value = payload.x;
      if (typeof payload.y === "number") originY.value = payload.y;
      dispatch({ type: "dragEnd", settled: true });
    }
    function onHostClick() {
      clearLongPressReset();
      drag = null;
      dragActive.value = false;
      playClickSound();
      quietUntil = Date.now() + settings.value.behavior.tapQuietMs;
      if (phase === "drag") dispatch({ type: "dragEnd", settled: true });
      dispatch({ type: "tap" });
      void aicode.overlay.postMessage({ type: "pet.tap" }).catch(() => {
      });
    }
    function parse(raw) {
      return raw && typeof raw === "object" ? raw : {};
    }
    function applySettings(raw) {
      settings.value = normalizeSettings(raw);
      void aicode.overlay.setVisibilityPolicy(settings.value.pet.alwaysOnTop ? "always" : "foreground").catch(() => {
      });
      layout();
      reportDiag("设置已应用");
    }
    function applyState(raw) {
      var _a;
      const previous = state.value;
      state.value = {
        sleeping: raw.sleeping === true,
        runActive: raw.runActive === true,
        toolsActive: typeof raw.toolsActive === "number" ? raw.toolsActive : 0,
        mood: typeof raw.mood === "number" ? raw.mood : MOOD_DEFAULT,
        lastAnimation: (_a = raw.lastAnimation) != null ? _a : null,
        updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : Date.now()
      };
      if (state.value.sleeping && !previous.sleeping) dispatch({ type: "sleep" });
      if (!state.value.sleeping && previous.sleeping) dispatch({ type: "wake" });
      if (state.value.runActive && !previous.runActive) dispatch({ type: "runStarted" });
      if (!state.value.runActive && previous.runActive) {
        dispatch({ type: "runFinished", status: "success" });
      }
      if (state.value.toolsActive > previous.toolsActive) {
        for (let i = previous.toolsActive; i < state.value.toolsActive; i += 1) {
          dispatch({ type: "toolStarted" });
        }
      } else if (state.value.toolsActive < previous.toolsActive) {
        for (let i = state.value.toolsActive; i < previous.toolsActive; i += 1) {
          dispatch({ type: "toolFinished" });
        }
      }
    }
    function onMessage(raw) {
      var _a, _b;
      const message = parse(raw);
      const type = typeof message.type === "string" ? message.type : "";
      switch (type) {
        case "pet.ping":
          void aicode.overlay.postMessage({ type: "pet.pong" }).catch(() => {
          });
          break;
        case "pet.settings":
          applySettings(message.settings);
          break;
        case "pet.state":
          if (message.state && typeof message.state === "object") {
            applyState(message.state);
          }
          break;
        case "pet.speech":
          playSpeech((_a = message.audio) != null ? _a : null);
          break;
        case "pet.assetChunk":
          settleAsset(message);
          break;
        case "pet.assets":
          downloaded.value = new Set(
            Array.isArray(message.names) ? message.names.filter((n) => typeof n === "string") : []
          );
          break;
        case "pet.play":
          if (typeof message.name === "string") {
            const entry = findEntry(items.value, message.name);
            if (entry) {
              void resolveSource(entry).then((url) => {
                var _a2;
                if (!url) return;
                void ((_a2 = engine.value) == null ? void 0 : _a2.play({ name: entry.name, url, loop: false, noMirror: entry.noMirror }, true));
              });
            }
          }
          break;
        case "dragStart":
          dragActive.value = true;
          dispatch({ type: "dragStart" });
          break;
        case "longPress":
          ensureDragClip();
          dragActive.value = true;
          if (phase !== "drag") dispatch({ type: "dragStart" });
          scheduleLongPressReset();
          break;
        case "dragEnd":
          onHostDragEnd(message);
          break;
        case "click":
          onHostClick();
          break;
        case "pet.snap":
          if (typeof message.edge === "string" && message.edge) {
            facing.value = message.edge === "left" ? 1 : message.edge === "right" ? -1 : facing.value;
            if (engine.value) engine.value.setFacing(facing.value < 0);
          }
          break;
        case "appState":
          (_b = engine.value) == null ? void 0 : _b.setSuspended(message.foreground !== true);
          break;
        case "resize":
          if (typeof message.width === "number" && typeof message.height === "number") {
            windowWidth.value = message.width;
            windowHeight.value = message.height;
            window.setTimeout(mountCanvas, 30);
            reportDiag("收到 resize 消息");
          }
          break;
      }
    }
    async function warmUp() {
      var _a;
      const ready = playableNames();
      const order = ["drag", "idle", "click", "turn"];
      const picked = [];
      for (const cat of order) {
        for (const entry of items.value) {
          if (entry.cat !== cat || !ready.has(entry.name)) continue;
          picked.push(entry);
        }
      }
      for (const entry of items.value) {
        if (entry.core && ready.has(entry.name) && !picked.includes(entry)) picked.push(entry);
      }
      const sources = [];
      for (const entry of picked) {
        try {
          const url = await resolveSource(entry);
          if (!url) continue;
          const clip = { name: entry.name, url, loop: isLoopingCat(entry.cat), noMirror: entry.noMirror };
          if (entry.cat === "drag" && !dragClip) dragClip = clip;
          sources.push(clip);
        } catch (e) {
        }
      }
      await ((_a = engine.value) == null ? void 0 : _a.preloadMany(sources));
    }
    function isLoopingCat(cat) {
      return cat === "drag" || cat === "idle" || cat === "turn";
    }
    let dragClip = null;
    async function primeDragClip() {
      var _a;
      const entry = items.value.find((item) => item.cat === "drag");
      if (!entry) return;
      try {
        const url = await resolveSource(entry);
        if (!url) return;
        dragClip = { name: entry.name, url, loop: true, noMirror: entry.noMirror };
        await ((_a = engine.value) == null ? void 0 : _a.preload(dragClip));
      } catch (e) {
      }
    }
    let longPressResetTimer = null;
    function scheduleLongPressReset() {
      if (longPressResetTimer) clearTimeout(longPressResetTimer);
      longPressResetTimer = setTimeout(() => {
        longPressResetTimer = null;
        if (phase !== "drag") return;
        dragActive.value = false;
        dispatch({ type: "dragEnd", settled: true });
      }, 2500);
    }
    function clearLongPressReset() {
      if (longPressResetTimer) clearTimeout(longPressResetTimer);
      longPressResetTimer = null;
    }
    function ensureDragClip() {
      if (dragClip) return;
      const entry = items.value.find((item) => item.cat === "drag");
      if (!entry) return;
      void resolveSource(entry).then((url) => {
        if (url) dragClip = { name: entry.name, url, loop: true, noMirror: entry.noMirror };
      }).catch(() => {
      });
    }
    async function boot() {
      const loaded = await loadCatalog();
      catalog.value = loaded.catalog;
      items.value = loaded.items;
      const canvas = canvasEl.value;
      if (canvas) {
        canvas.addEventListener("pointerdown", unlockAudio, { passive: true });
      }
      mountCanvas();
      const el = rootEl.value;
      if (el) {
        engine.value = new AnimationEngine(el, {
          onEnded: () => dispatch({ type: "clipEnd" }),
          onError: (name, reason) => flashNotice(name + "：" + reason)
        });
      }
      await syncOverlayGeometry();
      await primeDragClip();
      void warmUp();
      dispatch({ type: "ready" });
      startFrameLoop();
      window.addEventListener("resize", mountCanvas);
      void aicode.overlay.postMessage({ type: "pet.ready" }).catch(() => {
      });
      reportDiag("boot 完成");
      void pullSettings();
    }
    let pulledSignature = "";
    function reportDiag(tag) {
      var _a, _b, _c, _d;
      const canvas = canvasEl.value;
      void aicode.overlay.postMessage({
        type: "pet.diag",
        tag,
        size: settings.value.pet.size,
        areaPercent: settings.value.pet.areaPercent,
        fine: settings.value.pet.areaFineTune,
        targetW: windowWidth.value,
        targetH: windowHeight.value,
        canvasW: (_a = canvas == null ? void 0 : canvas.width) != null ? _a : 0,
        canvasH: (_b = canvas == null ? void 0 : canvas.height) != null ? _b : 0,
        cssW: (_c = canvas == null ? void 0 : canvas.clientWidth) != null ? _c : 0,
        cssH: (_d = canvas == null ? void 0 : canvas.clientHeight) != null ? _d : 0,
        deviceDpr: window.devicePixelRatio || 1
      }).catch(() => {
      });
    }
    async function pullSettings() {
      for (let attempt = 0; attempt < 20; attempt += 1) {
        try {
          const result = await aicode.invoke("ui.settings.get");
          if ((result == null ? void 0 : result.ready) === true && result.settings) {
            const signature = JSON.stringify(result.settings);
            if (signature !== pulledSignature) {
              pulledSignature = signature;
              applySettings(result.settings);
              return;
            }
            return;
          }
        } catch (e) {
        }
        await new Promise((resolve) => window.setTimeout(resolve, 200 + attempt * 100));
      }
    }
    onMounted(() => {
      offMessage = aicode.overlay.onMessage(onMessage);
      window.addEventListener("pointerdown", onImmediatePointerDown, { passive: true });
      void boot().catch((error) => {
        flashNotice("初始化失败：" + error.message, 6e3);
      });
    });
    onBeforeUnmount(() => {
      var _a;
      if (offMessage) offMessage();
      stopFrameLoop();
      if (idleTimer) clearTimeout(idleTimer);
      if (noticeTimer) clearTimeout(noticeTimer);
      clearLongPressReset();
      window.removeEventListener("resize", mountCanvas);
      (_a = engine.value) == null ? void 0 : _a.dispose();
      engine.value = null;
      void (audioCtx == null ? void 0 : audioCtx.close().catch(() => {
      }));
      audioCtx = null;
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock(
        "div",
        {
          ref_key: "rootEl",
          ref: rootEl,
          class: normalizeClass(["pet-root", { dragging: dragActive.value }])
        },
        [
          createElementVNode(
            "canvas",
            {
              ref_key: "canvasEl",
              ref: canvasEl,
              class: "pet-canvas",
              onPointerdown: onPointerDownEvent,
              onPointermove: onPointerMoveEvent
            },
            null,
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ),
          notice.value ? (openBlock(), createElementBlock(
            "div",
            _hoisted_1,
            toDisplayString(notice.value),
            1
            /* TEXT */
          )) : createCommentVNode("v-if", true)
        ],
        2
        /* CLASS */
      );
    };
  }
});
const app = createApp(_sfc_main);
if (window.AicodeUI) app.use(window.AicodeUI);
app.mount("#app");
