import { d as defineComponent, r as ref, c as computed, o as onMounted, a as onUnmounted, b as openBlock, e as createElementBlock, f as createElementVNode, t as toDisplayString, n as normalizeClass, F as Fragment, h as renderList, i as createTextVNode, g as createCommentVNode, w as withDirectives, v as vModelText, p as withKeys, q as withModifiers, l as createStaticVNode, s as normalizeStyle, m as createApp } from "./ui-DVkK4u_C.js";
function parentIdOf(breadcrumb) {
  var _a;
  return ((_a = breadcrumb[breadcrumb.length - 2]) == null ? void 0 : _a.id) || "0";
}
function parentPathOf(path) {
  const trimmed = path.replace(/\/+$/, "");
  const cut = trimmed.lastIndexOf("/");
  return cut <= 0 ? "/" : trimmed.slice(0, cut);
}
const SWIPE_THRESHOLD = 30;
function swipeDirection(dx, dy) {
  if (Math.abs(dx) < SWIPE_THRESHOLD) return "none";
  if (Math.abs(dx) <= Math.abs(dy)) return "none";
  return dx < 0 ? "left" : "right";
}
function applySwipe(state, key, direction) {
  if (direction === "left") return { swiped: key };
  if (direction === "right" && state.swiped === key) return { swiped: null };
  return state;
}
const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "sub" };
const _hoisted_3 = { class: "grid" };
const _hoisted_4 = { class: "card" };
const _hoisted_5 = { class: "v" };
const _hoisted_6 = { class: "card" };
const _hoisted_7 = { class: "v" };
const _hoisted_8 = { class: "card" };
const _hoisted_9 = { class: "v" };
const _hoisted_10 = { class: "card" };
const _hoisted_11 = { class: "v" };
const _hoisted_12 = { class: "tabs" };
const _hoisted_13 = {
  key: 0,
  class: "platform-grid"
};
const _hoisted_14 = ["disabled", "onClick"];
const _hoisted_15 = {
  key: 0,
  class: "dot"
};
const _hoisted_16 = {
  key: 1,
  class: "hint err"
};
const _hoisted_17 = {
  key: 2,
  class: "card-block clip-hint"
};
const _hoisted_18 = {
  class: "row",
  style: { "margin": "0" }
};
const _hoisted_19 = { class: "file-main" };
const _hoisted_20 = { class: "file-name" };
const _hoisted_21 = { class: "file-meta" };
const _hoisted_22 = ["disabled"];
const _hoisted_23 = ["disabled"];
const _hoisted_24 = {
  key: 3,
  class: "card-block"
};
const _hoisted_25 = { class: "field" };
const _hoisted_26 = { class: "field" };
const _hoisted_27 = {
  class: "actions",
  style: { "margin": "10px 0 0" }
};
const _hoisted_28 = ["disabled"];
const _hoisted_29 = ["disabled"];
const _hoisted_30 = {
  key: 4,
  class: "card-block"
};
const _hoisted_31 = {
  class: "row",
  style: { "margin": "0 0 12px" }
};
const _hoisted_32 = ["disabled"];
const _hoisted_33 = ["disabled"];
const _hoisted_34 = {
  key: 0,
  class: "row",
  style: { "margin": "0 0 10px" }
};
const _hoisted_35 = ["disabled"];
const _hoisted_36 = {
  key: 1,
  class: "row",
  style: { "margin": "0 0 10px" }
};
const _hoisted_37 = ["disabled"];
const _hoisted_38 = { class: "file-meta" };
const _hoisted_39 = ["disabled"];
const _hoisted_40 = ["disabled"];
const _hoisted_41 = {
  key: 2,
  class: "empty"
};
const _hoisted_42 = {
  key: 3,
  class: "file-list"
};
const _hoisted_43 = ["onTouchend"];
const _hoisted_44 = { class: "file-row-body" };
const _hoisted_45 = ["checked", "disabled", "onChange"];
const _hoisted_46 = ["onClick"];
const _hoisted_47 = ["onKeyup"];
const _hoisted_48 = { class: "file-name-row" };
const _hoisted_49 = { class: "file-name" };
const _hoisted_50 = ["disabled", "onClick"];
const _hoisted_51 = { class: "file-meta" };
const _hoisted_52 = ["disabled", "onClick"];
const _hoisted_53 = ["disabled"];
const _hoisted_54 = ["disabled", "onClick"];
const _hoisted_55 = ["disabled", "onClick"];
const _hoisted_56 = {
  key: 5,
  class: "card-block"
};
const _hoisted_57 = {
  class: "actions",
  style: { "margin": "0 0 12px" }
};
const _hoisted_58 = ["disabled"];
const _hoisted_59 = ["disabled"];
const _hoisted_60 = {
  key: 1,
  class: "empty"
};
const _hoisted_61 = {
  key: 2,
  class: "file-list"
};
const _hoisted_62 = {
  class: "row",
  style: { "margin": "0" }
};
const _hoisted_63 = { class: "file-main" };
const _hoisted_64 = { class: "file-name" };
const _hoisted_65 = { class: "file-meta" };
const _hoisted_66 = {
  key: 0,
  class: "file-meta warn-text"
};
const _hoisted_67 = ["disabled", "onClick"];
const _hoisted_68 = {
  key: 0,
  class: "progress",
  style: { "margin-top": "8px" }
};
const _hoisted_69 = { class: "bar" };
const _hoisted_70 = {
  key: 1,
  class: "hint err"
};
const _hoisted_71 = { key: 2 };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "files",
  setup(__props) {
    const api = window.aicode;
    const tab = ref("share");
    const platforms = ref([]);
    const platform = ref("quark");
    const files = ref([]);
    const jobs = ref([]);
    const parentId = ref("");
    const breadcrumb = ref([]);
    const shareContext = ref(null);
    const selected = ref(/* @__PURE__ */ new Set());
    const keywordInput = ref("");
    const linkInput = ref("");
    const passwordInput = ref("");
    const busy = ref(false);
    const errorLine = ref("");
    const toastText = ref("");
    const toastVisible = ref(false);
    const clipHint = ref(null);
    const engine = ref(null);
    const ops = ref({
      mkdir: false,
      rename: false,
      delete: false,
      move: false,
      share: false,
      transfer: false
    });
    const newFolderInput = ref("");
    const renamingKey = ref(null);
    const renameInput = ref("");
    const swipedKey = ref(null);
    let touchStartX = 0;
    let touchStartY = 0;
    let touchMoved = false;
    const platformName = computed(
      () => {
        var _a, _b;
        return (_b = (_a = platforms.value.find((item) => item.platform === platform.value)) == null ? void 0 : _a.name) != null ? _b : platform.value;
      }
    );
    const loggedIn = computed(
      () => {
        var _a;
        return ((_a = platforms.value.find((item) => item.platform === platform.value)) == null ? void 0 : _a.loggedIn) === true;
      }
    );
    const currentPath = computed(() => breadcrumb.value.map((item) => item.name).join(" / "));
    const downloadable = computed(() => files.value.filter((item) => !item.isDir));
    const selectedItems = computed(() => files.value.filter((item) => selected.value.has(item.id)));
    const selectedFiles = computed(() => selectedItems.value.filter((item) => !item.isDir));
    const selectedCount = computed(() => selected.value.size);
    const allSelected = computed(
      () => files.value.length > 0 && selected.value.size === files.value.length
    );
    const activeJobs = computed(() => jobs.value.filter((job) => job.state === "downloading").length);
    const badgeText = computed(() => {
      if (busy.value) return "处理中";
      return loggedIn.value ? "已登录" : "未登录";
    });
    const badgeClass = computed(() => {
      if (busy.value) return "busy";
      return loggedIn.value ? "running" : "error";
    });
    const subtitle = computed(() => "浏览个人网盘、解析分享链接，或把取到的直链交给下载器");
    function message(error) {
      return error instanceof Error ? error.message : String(error);
    }
    function toast(text) {
      toastText.value = text;
      toastVisible.value = true;
      window.setTimeout(() => {
        toastVisible.value = false;
      }, 2200);
    }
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
    function progressOf(job) {
      if (job.total <= 0) return 0;
      return Math.min(100, Math.round(job.received / job.total * 100));
    }
    function stateText(state) {
      return { queued: "排队中", downloading: "下载中", done: "已完成", failed: "失败", cancelled: "已取消" }[state];
    }
    async function refreshStatus() {
      var _a;
      const status = await api.invoke("ui.status", {});
      platforms.value = status.platforms;
      if (status.engine) engine.value = status.engine;
      const first = status.platforms.find((item) => item.loggedIn);
      if (first && !((_a = status.platforms.find((item) => item.platform === platform.value)) == null ? void 0 : _a.loggedIn)) {
        platform.value = first.platform;
      }
      await refreshOps();
    }
    async function refreshOps() {
      try {
        ops.value = await api.invoke("ui.ops", { platform: platform.value });
      } catch (e) {
        ops.value = { mkdir: false, rename: false, delete: false, move: false, share: false, transfer: false };
      }
    }
    async function load() {
      if (!loggedIn.value) {
        errorLine.value = `${platformName.value}还没有登录，先去设置页填写凭据`;
        return;
      }
      busy.value = true;
      errorLine.value = "";
      try {
        const result = await api.invoke("ui.list", {
          platform: platform.value,
          parentId: parentId.value || void 0,
          keyword: keywordInput.value.trim()
        });
        files.value = result.files;
        if (!parentId.value) parentId.value = platform.value === "baidu" ? "/" : "0";
      } catch (error) {
        errorLine.value = message(error);
        files.value = [];
      } finally {
        busy.value = false;
      }
    }
    function switchTab(next) {
      tab.value = next;
      if (next === "drive") void load();
      else if (next === "jobs") void refreshJobs();
    }
    function clearSelection() {
      selected.value = /* @__PURE__ */ new Set();
    }
    async function switchPlatform(next) {
      platform.value = next;
      shareContext.value = null;
      parentId.value = "";
      breadcrumb.value = [];
      keywordInput.value = "";
      files.value = [];
      newFolderInput.value = "";
      cancelRename();
      clearSelection();
      await refreshOps();
      if (tab.value === "drive") await load();
    }
    function itemKey(item) {
      return `${item.id}\0${item.name}`;
    }
    function onRowClick(item) {
      if (touchMoved) {
        touchMoved = false;
        return;
      }
      if (swipedKey.value === itemKey(item)) {
        swipedKey.value = null;
        return;
      }
      if (swipedKey.value) {
        swipedKey.value = null;
        return;
      }
      if (item.isDir && !renamingKey.value) {
        void openFolder(item);
      }
    }
    function onDocumentClick(event) {
      if (!swipedKey.value) return;
      const target = event.target;
      if (target == null ? void 0 : target.closest(".swipe-row")) return;
      swipedKey.value = null;
    }
    function onTouchStart(event) {
      const point = event.touches[0];
      if (!point) return;
      touchStartX = point.clientX;
      touchStartY = point.clientY;
      touchMoved = false;
    }
    function onTouchEnd(item, event) {
      const point = event.changedTouches[0];
      if (!point) return;
      const dx = point.clientX - touchStartX;
      const dy = point.clientY - touchStartY;
      const direction = swipeDirection(dx, dy);
      if (direction === "none") return;
      touchMoved = true;
      const next = applySwipe({ swiped: swipedKey.value }, itemKey(item), direction);
      swipedKey.value = next.swiped;
    }
    async function createFolder() {
      const name = newFolderInput.value.trim();
      if (!name) {
        toast("先填写文件夹名");
        return;
      }
      busy.value = true;
      errorLine.value = "";
      try {
        await api.invoke("ui.mkdir", {
          platform: platform.value,
          parentId: parentId.value || void 0,
          name
        });
        newFolderInput.value = "";
        toast(`已新建「${name}」`);
        await load();
      } catch (error) {
        errorLine.value = message(error);
      } finally {
        busy.value = false;
      }
    }
    function startRename(item) {
      renamingKey.value = itemKey(item);
      renameInput.value = item.name;
      swipedKey.value = null;
    }
    function cancelRename() {
      renamingKey.value = null;
      renameInput.value = "";
    }
    async function commitRename(item) {
      const next = renameInput.value.trim();
      if (!next) {
        toast("名字不能为空");
        return;
      }
      if (next === item.name) {
        cancelRename();
        return;
      }
      busy.value = true;
      errorLine.value = "";
      try {
        await api.invoke("ui.rename", {
          platform: platform.value,
          id: item.id,
          name: item.name,
          isDir: item.isDir,
          path: item.path || void 0,
          newName: next
        });
        cancelRename();
        toast(`已改名为「${next}」`);
        await load();
      } catch (error) {
        errorLine.value = message(error);
      } finally {
        busy.value = false;
      }
    }
    function confirmDelete(items) {
      if (items.length === 0) return false;
      const names = items.map((item) => `· ${item.name}${item.isDir ? "（文件夹）" : ""}`).join("\n");
      const body = items.length === 1 ? `确定删除这个条目吗？

${names}` : `确定删除这 ${items.length} 个条目吗？

${names}`;
      return window.confirm(body);
    }
    async function deleteItems(items) {
      if (!confirmDelete(items)) return;
      busy.value = true;
      errorLine.value = "";
      try {
        const result = await api.invoke("ui.delete", {
          platform: platform.value,
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            size: item.size,
            isDir: item.isDir,
            path: item.path || void 0
          }))
        });
        toast(`已删除 ${result.deleted} 个条目`);
        clearSelection();
        await load();
      } catch (error) {
        errorLine.value = message(error);
      } finally {
        busy.value = false;
      }
    }
    function deleteOne(item) {
      swipedKey.value = null;
      void deleteItems([item]);
    }
    function deleteSelected() {
      void deleteItems(selectedItems.value);
    }
    async function openFolder(item) {
      keywordInput.value = "";
      if (shareContext.value) {
        const context = shareContext.value;
        busy.value = true;
        errorLine.value = "";
        try {
          const result = await api.invoke("ui.resolve", {
            link: linkInput.value.trim(),
            password: context.password,
            parentId: item.id
          });
          context.trail.push(parentId.value || "0");
          parentId.value = item.id;
          breadcrumb.value = [...breadcrumb.value, { id: item.id, name: item.name }];
          files.value = result.files;
          clearSelection();
        } catch (error) {
          errorLine.value = message(error);
        } finally {
          busy.value = false;
        }
        return;
      }
      parentId.value = platform.value === "baidu" ? item.path || "/" : item.id;
      breadcrumb.value = [...breadcrumb.value, { id: parentId.value, name: item.name }];
      clearSelection();
      void load();
    }
    async function goUp() {
      var _a;
      if (shareContext.value) {
        const context = shareContext.value;
        const back = (_a = context.trail.pop()) != null ? _a : "0";
        busy.value = true;
        errorLine.value = "";
        try {
          const result = await api.invoke("ui.resolve", {
            link: linkInput.value.trim(),
            password: context.password,
            parentId: back
          });
          parentId.value = back === "0" ? "" : back;
          breadcrumb.value = breadcrumb.value.slice(0, -1);
          files.value = result.files;
          clearSelection();
        } catch (error) {
          errorLine.value = message(error);
        } finally {
          busy.value = false;
        }
        return;
      }
      if (platform.value === "baidu") {
        parentId.value = parentPathOf(parentId.value);
      } else {
        parentId.value = parentIdOf(breadcrumb.value);
      }
      breadcrumb.value = breadcrumb.value.slice(0, -1);
      clearSelection();
      void load();
    }
    async function resolveShare() {
      const link = linkInput.value.trim();
      if (!link) {
        errorLine.value = "先粘贴一个分享链接";
        return;
      }
      busy.value = true;
      errorLine.value = "";
      try {
        const result = await api.invoke("ui.resolve", {
          link,
          password: passwordInput.value.trim()
        });
        platform.value = result.platform;
        files.value = result.files;
        parentId.value = "";
        shareContext.value = { shareId: "", password: passwordInput.value.trim(), trail: [] };
        breadcrumb.value = [];
        clearSelection();
        await refreshStatus();
        toast(`解析到 ${result.files.length} 个条目`);
      } catch (error) {
        errorLine.value = message(error);
        files.value = [];
      } finally {
        busy.value = false;
      }
    }
    function downloadArgs(item) {
      return {
        platform: platform.value,
        id: item.id,
        name: item.name,
        size: item.size,
        path: item.path || void 0,
        token: item.token || void 0,
        shareId: item.shareId || void 0,
        shareToken: item.shareToken || void 0,
        userId: item.userId || void 0
      };
    }
    async function download(item) {
      busy.value = true;
      try {
        await api.invoke("ui.download", downloadArgs(item));
        toast("已创建下载任务");
        await refreshJobs();
      } catch (error) {
        toast("下载失败：" + message(error));
      } finally {
        busy.value = false;
      }
    }
    async function downloadSelected() {
      const targets = selectedFiles.value;
      if (targets.length === 0) {
        toast("先勾选要下载的文件");
        return;
      }
      busy.value = true;
      let ok = 0;
      const failures = [];
      try {
        for (const item of targets) {
          try {
            await api.invoke("ui.download", downloadArgs(item));
            ok += 1;
          } catch (error) {
            failures.push(`${item.name}：${message(error)}`);
          }
        }
        clearSelection();
        await refreshJobs();
        if (failures.length === 0) {
          toast(`已创建 ${ok} 个下载任务`);
        } else {
          toast(`${ok} 个已开始，${failures.length} 个失败`);
          errorLine.value = failures.join("；");
        }
      } finally {
        busy.value = false;
      }
    }
    function toggleSelect(item) {
      const next = new Set(selected.value);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      selected.value = next;
    }
    function toggleSelectAll() {
      if (allSelected.value) {
        clearSelection();
        return;
      }
      selected.value = new Set(files.value.map((item) => item.id));
    }
    async function refreshJobs() {
      try {
        const result = await api.invoke("ui.jobs", {});
        jobs.value = result.jobs;
      } catch (error) {
        errorLine.value = message(error);
      }
    }
    async function cancel(id) {
      busy.value = true;
      try {
        await api.invoke("ui.cancelJob", { id });
        await refreshJobs();
      } catch (error) {
        toast("取消失败：" + message(error));
      } finally {
        busy.value = false;
      }
    }
    async function clearJobs() {
      busy.value = true;
      try {
        const result = await api.invoke("ui.clearJobs", {});
        toast(`已清理 ${result.removed} 条记录`);
        await refreshJobs();
      } catch (error) {
        toast("清理失败：" + message(error));
      } finally {
        busy.value = false;
      }
    }
    async function readClipboard(silent) {
      var _a, _b, _c, _d;
      let raw = "";
      try {
        const result = await api.clipboard.read();
        raw = typeof (result == null ? void 0 : result.text) === "string" ? result.text : "";
      } catch (e) {
        if (!silent) toast("读不到剪贴板内容");
        return;
      }
      if (!raw.trim()) {
        if (!silent) toast("剪贴板是空的");
        return;
      }
      try {
        const detected = await api.invoke("ui.detectLink", { text: raw });
        if (!detected.matched) {
          if (!silent) toast("剪贴板里没有支持的分享链接");
          return;
        }
        clipHint.value = {
          platform: detected.platform,
          platformName: (_a = detected.platformName) != null ? _a : "",
          shareId: (_b = detected.shareId) != null ? _b : "",
          password: (_c = detected.password) != null ? _c : "",
          url: (_d = detected.url) != null ? _d : ""
        };
      } catch (error) {
        if (!silent) toast("识别失败：" + message(error));
      }
    }
    function useClipboardLink() {
      const hint = clipHint.value;
      if (!hint) return;
      tab.value = "share";
      linkInput.value = hint.password ? `${hint.url}
提取码: ${hint.password}` : hint.url;
      passwordInput.value = hint.password;
      dismissClipHint();
      toast("已填入，确认后点解析");
    }
    function dismissClipHint() {
      clipHint.value = null;
    }
    let timer = 0;
    onMounted(async () => {
      await refreshStatus();
      await refreshJobs();
      void readClipboard(true);
      document.addEventListener("click", onDocumentClick);
      timer = window.setInterval(() => {
        if (tab.value === "jobs") void refreshJobs();
      }, 2e3);
    });
    onUnmounted(() => {
      if (timer) window.clearInterval(timer);
      document.removeEventListener("click", onDocumentClick);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createElementVNode("header", null, [
          createElementVNode("div", null, [
            _cache[11] || (_cache[11] = createElementVNode(
              "h1",
              null,
              "网盘文件",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "p",
              _hoisted_2,
              toDisplayString(subtitle.value),
              1
              /* TEXT */
            )
          ]),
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
        createElementVNode("section", _hoisted_3, [
          createElementVNode("div", _hoisted_4, [
            _cache[12] || (_cache[12] = createElementVNode(
              "span",
              { class: "k" },
              "当前平台",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_5,
              toDisplayString(platformName.value),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_6, [
            _cache[13] || (_cache[13] = createElementVNode(
              "span",
              { class: "k" },
              "当前目录",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_7,
              toDisplayString(currentPath.value || "根目录"),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_8, [
            _cache[14] || (_cache[14] = createElementVNode(
              "span",
              { class: "k" },
              "条目",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_9,
              toDisplayString(files.value.length),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_10, [
            _cache[15] || (_cache[15] = createElementVNode(
              "span",
              { class: "k" },
              "下载中",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_11,
              toDisplayString(activeJobs.value),
              1
              /* TEXT */
            )
          ])
        ]),
        createElementVNode("section", _hoisted_12, [
          createElementVNode(
            "button",
            {
              class: normalizeClass(["tab", { active: tab.value === "drive" }]),
              onClick: _cache[0] || (_cache[0] = ($event) => switchTab("drive"))
            },
            "个人网盘",
            2
            /* CLASS */
          ),
          createElementVNode(
            "button",
            {
              class: normalizeClass(["tab", { active: tab.value === "share" }]),
              onClick: _cache[1] || (_cache[1] = ($event) => switchTab("share"))
            },
            "分享链接",
            2
            /* CLASS */
          ),
          createElementVNode(
            "button",
            {
              class: normalizeClass(["tab", { active: tab.value === "jobs" }]),
              onClick: _cache[2] || (_cache[2] = ($event) => switchTab("jobs"))
            },
            "下载任务",
            2
            /* CLASS */
          )
        ]),
        tab.value !== "jobs" ? (openBlock(), createElementBlock("section", _hoisted_13, [
          (openBlock(true), createElementBlock(
            Fragment,
            null,
            renderList(platforms.value, (item) => {
              return openBlock(), createElementBlock("button", {
                key: item.platform,
                class: normalizeClass(["btn", { primary: item.platform === platform.value }]),
                disabled: busy.value,
                onClick: ($event) => switchPlatform(item.platform)
              }, [
                createTextVNode(
                  toDisplayString(item.name),
                  1
                  /* TEXT */
                ),
                !item.loggedIn ? (openBlock(), createElementBlock("span", _hoisted_15, " ·未登录")) : createCommentVNode("v-if", true)
              ], 10, _hoisted_14);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])) : createCommentVNode("v-if", true),
        errorLine.value ? (openBlock(), createElementBlock(
          "p",
          _hoisted_16,
          toDisplayString(errorLine.value),
          1
          /* TEXT */
        )) : createCommentVNode("v-if", true),
        clipHint.value ? (openBlock(), createElementBlock("section", _hoisted_17, [
          createElementVNode("div", _hoisted_18, [
            createElementVNode("div", _hoisted_19, [
              createElementVNode(
                "span",
                _hoisted_20,
                "剪贴板里有" + toDisplayString(clipHint.value.platformName) + "分享链接",
                1
                /* TEXT */
              ),
              createElementVNode(
                "span",
                _hoisted_21,
                toDisplayString(clipHint.value.url),
                1
                /* TEXT */
              )
            ]),
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: useClipboardLink
            }, "用这个链接", 8, _hoisted_22),
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: dismissClipHint
            }, "忽略", 8, _hoisted_23)
          ])
        ])) : createCommentVNode("v-if", true),
        tab.value === "share" ? (openBlock(), createElementBlock("section", _hoisted_24, [
          _cache[18] || (_cache[18] = createElementVNode(
            "h2",
            null,
            "解析分享",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_25, [
            _cache[16] || (_cache[16] = createElementVNode(
              "label",
              null,
              "分享链接（可带「提取码: xxxx」）",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => linkInput.value = $event),
                class: "text-input",
                type: "text",
                placeholder: "https://pan.quark.cn/s/xxxx 提取码: abcd"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vModelText, linkInput.value]
            ])
          ]),
          createElementVNode("div", _hoisted_26, [
            _cache[17] || (_cache[17] = createElementVNode(
              "label",
              null,
              "提取码（链接里没有时填这里）",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => passwordInput.value = $event),
                class: "text-input",
                type: "text",
                placeholder: "可选"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vModelText, passwordInput.value]
            ])
          ]),
          createElementVNode("section", _hoisted_27, [
            createElementVNode("button", {
              class: "btn primary",
              disabled: busy.value,
              onClick: resolveShare
            }, "解析并列文件", 8, _hoisted_28),
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: _cache[5] || (_cache[5] = ($event) => readClipboard(false))
            }, "读剪贴板", 8, _hoisted_29)
          ])
        ])) : createCommentVNode("v-if", true),
        tab.value !== "jobs" ? (openBlock(), createElementBlock("section", _hoisted_30, [
          createElementVNode("div", _hoisted_31, [
            parentId.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "mini",
              disabled: busy.value,
              onClick: goUp
            }, "上一级", 8, _hoisted_32)) : createCommentVNode("v-if", true),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => keywordInput.value = $event),
                class: "text-input",
                style: { "flex": "1 1 140px" },
                type: "text",
                placeholder: "搜索文件名"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vModelText, keywordInput.value]
            ]),
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: load
            }, "搜索 / 刷新", 8, _hoisted_33)
          ]),
          ops.value.mkdir && !shareContext.value ? (openBlock(), createElementBlock("div", _hoisted_34, [
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => newFolderInput.value = $event),
                class: "text-input",
                style: { "flex": "1 1 140px" },
                type: "text",
                placeholder: "新建文件夹名称",
                onKeyup: withKeys(createFolder, ["enter"])
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [vModelText, newFolderInput.value]
            ]),
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value || !newFolderInput.value.trim(),
              onClick: createFolder
            }, " 新建文件夹 ", 8, _hoisted_35)
          ])) : createCommentVNode("v-if", true),
          downloadable.value.length > 0 ? (openBlock(), createElementBlock("div", _hoisted_36, [
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: toggleSelectAll
            }, toDisplayString(allSelected.value ? "取消全选" : "全选"), 9, _hoisted_37),
            createElementVNode(
              "span",
              _hoisted_38,
              "已选 " + toDisplayString(selectedCount.value) + " 个",
              1
              /* TEXT */
            ),
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value || selectedCount.value === 0,
              onClick: downloadSelected
            }, " 下载选中 ", 8, _hoisted_39),
            ops.value.delete && !shareContext.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "mini danger",
              disabled: busy.value || selectedCount.value === 0,
              onClick: deleteSelected
            }, " 删除选中 ", 8, _hoisted_40)) : createCommentVNode("v-if", true)
          ])) : createCommentVNode("v-if", true),
          files.value.length === 0 ? (openBlock(), createElementBlock(
            "div",
            _hoisted_41,
            toDisplayString(busy.value ? "加载中…" : "这里没有文件"),
            1
            /* TEXT */
          )) : (openBlock(), createElementBlock("div", _hoisted_42, [
            (openBlock(true), createElementBlock(
              Fragment,
              null,
              renderList(files.value, (item) => {
                return openBlock(), createElementBlock("div", {
                  key: item.id + item.name,
                  class: normalizeClass(["file-row swipe-row", { swiped: swipedKey.value === itemKey(item) }]),
                  onTouchstartPassive: onTouchStart,
                  onTouchend: ($event) => onTouchEnd(item, $event)
                }, [
                  createElementVNode("div", _hoisted_44, [
                    createElementVNode("label", {
                      class: "pick",
                      onClick: _cache[8] || (_cache[8] = withModifiers(() => {
                      }, ["stop"]))
                    }, [
                      createElementVNode("input", {
                        type: "checkbox",
                        checked: selected.value.has(item.id),
                        disabled: busy.value,
                        onChange: ($event) => toggleSelect(item)
                      }, null, 40, _hoisted_45)
                    ]),
                    createElementVNode("div", {
                      class: normalizeClass(["file-main", { tappable: item.isDir && !renamingKey.value }]),
                      onClick: ($event) => onRowClick(item)
                    }, [
                      renamingKey.value === itemKey(item) ? withDirectives((openBlock(), createElementBlock("input", {
                        key: 0,
                        "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => renameInput.value = $event),
                        class: "text-input",
                        style: { "width": "100%" },
                        type: "text",
                        onClick: _cache[10] || (_cache[10] = withModifiers(() => {
                        }, ["stop"])),
                        onKeyup: [
                          withKeys(($event) => commitRename(item), ["enter"]),
                          withKeys(cancelRename, ["esc"])
                        ]
                      }, null, 40, _hoisted_47)), [
                        [vModelText, renameInput.value]
                      ]) : (openBlock(), createElementBlock(
                        Fragment,
                        { key: 1 },
                        [
                          createElementVNode("span", _hoisted_48, [
                            createElementVNode(
                              "span",
                              _hoisted_49,
                              toDisplayString(item.isDir ? "📁" : "📄") + " " + toDisplayString(item.name),
                              1
                              /* TEXT */
                            ),
                            ops.value.rename && !shareContext.value ? (openBlock(), createElementBlock("button", {
                              key: 0,
                              class: "rename-icon",
                              disabled: busy.value,
                              title: "改名",
                              onClick: withModifiers(($event) => startRename(item), ["stop"])
                            }, " ✎ ", 8, _hoisted_50)) : createCommentVNode("v-if", true)
                          ]),
                          createElementVNode(
                            "span",
                            _hoisted_51,
                            toDisplayString(item.isDir ? "文件夹" : item.sizeText),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      ))
                    ], 10, _hoisted_46),
                    renamingKey.value === itemKey(item) ? (openBlock(), createElementBlock(
                      Fragment,
                      { key: 0 },
                      [
                        createElementVNode("button", {
                          class: "mini",
                          disabled: busy.value,
                          onClick: withModifiers(($event) => commitRename(item), ["stop"])
                        }, "确定", 8, _hoisted_52),
                        createElementVNode("button", {
                          class: "mini",
                          disabled: busy.value,
                          onClick: withModifiers(cancelRename, ["stop"])
                        }, "取消", 8, _hoisted_53)
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : !item.isDir ? (openBlock(), createElementBlock("button", {
                      key: 1,
                      class: "mini",
                      disabled: busy.value,
                      onClick: withModifiers(($event) => download(item), ["stop"])
                    }, " 下载 ", 8, _hoisted_54)) : createCommentVNode("v-if", true)
                  ]),
                  ops.value.delete && !shareContext.value && renamingKey.value !== itemKey(item) ? (openBlock(), createElementBlock("button", {
                    key: 0,
                    class: "swipe-delete",
                    disabled: busy.value,
                    title: "删除",
                    onClick: withModifiers(($event) => deleteOne(item), ["stop"])
                  }, [..._cache[19] || (_cache[19] = [
                    createStaticVNode('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v5M14 11v5"></path></svg><span>删除</span>', 2)
                  ])], 8, _hoisted_55)) : createCommentVNode("v-if", true)
                ], 42, _hoisted_43);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))
        ])) : createCommentVNode("v-if", true),
        tab.value === "jobs" ? (openBlock(), createElementBlock("section", _hoisted_56, [
          _cache[20] || (_cache[20] = createElementVNode(
            "h2",
            null,
            "下载任务",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_57, [
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: refreshJobs
            }, "刷新", 8, _hoisted_58),
            createElementVNode("button", {
              class: "mini",
              disabled: busy.value,
              onClick: clearJobs
            }, "清空已完成", 8, _hoisted_59)
          ]),
          engine.value ? (openBlock(), createElementBlock(
            "p",
            {
              key: 0,
              class: normalizeClass(["hint", { warn: engine.value.suggestAria2 }])
            },
            [
              engine.value.error ? (openBlock(), createElementBlock(
                Fragment,
                { key: 0 },
                [
                  createTextVNode(
                    " 下载引擎：" + toDisplayString(engine.value.label) + "。" + toDisplayString(engine.value.error) + "，请先装好 curl 或 aria2c。 ",
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : engine.value.suggestAria2 ? (openBlock(), createElementBlock(
                Fragment,
                { key: 1 },
                [
                  createTextVNode(
                    " 下载引擎：" + toDisplayString(engine.value.label) + "。执行环境里没有 aria2c，大文件会慢很多； 装上 aria2c 后重新打开本页即可自动启用多线程。 ",
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : (openBlock(), createElementBlock(
                Fragment,
                { key: 2 },
                [
                  createTextVNode(
                    " 下载引擎：" + toDisplayString(engine.value.label) + "。 ",
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              ))
            ],
            2
            /* CLASS */
          )) : createCommentVNode("v-if", true),
          jobs.value.length === 0 ? (openBlock(), createElementBlock("div", _hoisted_60, "还没有下载任务")) : (openBlock(), createElementBlock("div", _hoisted_61, [
            (openBlock(true), createElementBlock(
              Fragment,
              null,
              renderList(jobs.value, (job) => {
                return openBlock(), createElementBlock("div", {
                  key: job.id,
                  class: "file-row",
                  style: { "flex-direction": "column", "align-items": "stretch" }
                }, [
                  createElementVNode("div", _hoisted_62, [
                    createElementVNode("div", _hoisted_63, [
                      createElementVNode(
                        "span",
                        _hoisted_64,
                        toDisplayString(job.name),
                        1
                        /* TEXT */
                      ),
                      createElementVNode("span", _hoisted_65, [
                        createTextVNode(
                          toDisplayString(stateText(job.state)) + " · " + toDisplayString(formatSize(job.received)) + " ",
                          1
                          /* TEXT */
                        ),
                        job.total > 0 ? (openBlock(), createElementBlock(
                          Fragment,
                          { key: 0 },
                          [
                            createTextVNode(
                              " / " + toDisplayString(formatSize(job.total)),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : createCommentVNode("v-if", true),
                        job.speed > 0 ? (openBlock(), createElementBlock(
                          Fragment,
                          { key: 1 },
                          [
                            createTextVNode(
                              " · " + toDisplayString(formatSize(job.speed)) + "/s",
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : createCommentVNode("v-if", true),
                        job.engine ? (openBlock(), createElementBlock(
                          Fragment,
                          { key: 2 },
                          [
                            createTextVNode(
                              " · " + toDisplayString(job.engine),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : createCommentVNode("v-if", true),
                        job.connections ? (openBlock(), createElementBlock(
                          Fragment,
                          { key: 3 },
                          [
                            createTextVNode(
                              " · " + toDisplayString(job.connections) + " 连接",
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : createCommentVNode("v-if", true)
                      ]),
                      job.queuedReason ? (openBlock(), createElementBlock(
                        "span",
                        _hoisted_66,
                        " 排队中：" + toDisplayString(job.queuedReason),
                        1
                        /* TEXT */
                      )) : createCommentVNode("v-if", true)
                    ]),
                    job.state === "downloading" || job.state === "queued" ? (openBlock(), createElementBlock("button", {
                      key: 0,
                      class: "mini",
                      disabled: busy.value,
                      onClick: ($event) => cancel(job.id)
                    }, " 取消 ", 8, _hoisted_67)) : createCommentVNode("v-if", true)
                  ]),
                  job.state === "downloading" ? (openBlock(), createElementBlock("div", _hoisted_68, [
                    createElementVNode("div", _hoisted_69, [
                      createElementVNode(
                        "i",
                        {
                          style: normalizeStyle({ width: progressOf(job) + "%" })
                        },
                        null,
                        4
                        /* STYLE */
                      )
                    ])
                  ])) : createCommentVNode("v-if", true),
                  job.error ? (openBlock(), createElementBlock(
                    "p",
                    _hoisted_70,
                    toDisplayString(job.error),
                    1
                    /* TEXT */
                  )) : createCommentVNode("v-if", true),
                  job.state === "done" ? (openBlock(), createElementBlock(
                    "code",
                    _hoisted_71,
                    toDisplayString(job.targetPath),
                    1
                    /* TEXT */
                  )) : createCommentVNode("v-if", true)
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))
        ])) : createCommentVNode("v-if", true),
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
