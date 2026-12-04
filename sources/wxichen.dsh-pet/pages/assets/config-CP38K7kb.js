import { d as defineComponent, o as openBlock, c as createElementBlock, a as createElementVNode, r as renderSlot, b as createTextVNode, t as toDisplayString, e as createCommentVNode, f as computed, g as createVNode, i as isRef, u as unref, w as withDirectives, S as SIZE_MAX, h as SIZE_MIN, v as vModelText, F as Fragment, j as renderList, I as INSET_MAX, k as INSET_MIN, n as normalizeStyle, l as createBlock, m as normalizeClass, p as ref, q as normalizeSettings, M as MOOD_DEFAULT, s as onMounted, D as DEFAULT_SETTINGS, x as createApp } from "./settings-jyl04BlY.js";
const _hoisted_1$5 = { class: "sp-row" };
const _hoisted_2$5 = { class: "sp-row-text" };
const _hoisted_3$5 = { class: "sp-row-title" };
const _hoisted_4$5 = {
  key: 0,
  class: "sp-row-sub"
};
const _hoisted_5$5 = { class: "sp-switch" };
const _hoisted_6$5 = ["checked", "disabled"];
const _sfc_main$5 = /* @__PURE__ */ defineComponent({
  __name: "switch-row",
  props: {
    title: {},
    subtitle: {},
    modelValue: { type: Boolean },
    disabled: { type: Boolean }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    function onChange(event) {
      emit("update:modelValue", event.target.checked);
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("label", _hoisted_1$5, [
        createElementVNode("span", _hoisted_2$5, [
          createElementVNode("span", _hoisted_3$5, [
            renderSlot(_ctx.$slots, "default", {}, () => [
              createTextVNode(
                toDisplayString(__props.title),
                1
                /* TEXT */
              )
            ])
          ]),
          __props.subtitle ? (openBlock(), createElementBlock(
            "span",
            _hoisted_4$5,
            toDisplayString(__props.subtitle),
            1
            /* TEXT */
          )) : createCommentVNode("v-if", true)
        ]),
        createElementVNode("span", _hoisted_5$5, [
          createElementVNode("input", {
            type: "checkbox",
            checked: __props.modelValue,
            disabled: __props.disabled,
            onChange
          }, null, 40, _hoisted_6$5),
          _cache[0] || (_cache[0] = createElementVNode(
            "span",
            { class: "sp-slider-bar" },
            null,
            -1
            /* CACHED */
          ))
        ])
      ]);
    };
  }
});
const _hoisted_1$4 = { class: "sp-grid" };
const _hoisted_2$4 = { class: "sp-card" };
const _hoisted_3$4 = { class: "sp-v" };
const _hoisted_4$4 = { class: "sp-card" };
const _hoisted_5$4 = { class: "sp-v" };
const _hoisted_6$4 = { class: "sp-card" };
const _hoisted_7$4 = { class: "sp-v" };
const _hoisted_8$4 = { class: "sp-card" };
const _hoisted_9$3 = { class: "sp-v" };
const _hoisted_10$3 = { class: "sp-block" };
const _hoisted_11$3 = { class: "sp-block" };
const _hoisted_12$3 = { class: "sp-field" };
const _hoisted_13$3 = { class: "sp-slider-head" };
const _hoisted_14$3 = { class: "sp-value" };
const _hoisted_15$2 = ["min", "max"];
const _hoisted_16$2 = { class: "sp-field" };
const _hoisted_17$2 = { class: "sp-slider-head" };
const _hoisted_18$2 = { class: "sp-value" };
const _hoisted_19$2 = { class: "sp-slider-head" };
const _hoisted_20$2 = { class: "sp-value" };
const _hoisted_21$2 = ["value", "min", "max", "onInput"];
const _sfc_main$4 = /* @__PURE__ */ defineComponent({
  __name: "tab-look",
  props: {
    settings: {},
    overlayText: {},
    mood: {}
  },
  emits: ["save", "saveArea"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    function flag(key) {
      return computed({
        get: () => props.settings.pet[key],
        set: (value) => {
          props.settings.pet[key] = value;
        }
      });
    }
    const enabled = flag("enabled");
    const autoStart = flag("autoStart");
    const alwaysOnTop = flag("alwaysOnTop");
    const snap = flag("snap");
    const clickSound = flag("clickSound");
    const showAreaOutline = flag("showAreaOutline");
    const areaFineTune = flag("areaFineTune");
    const size = computed(() => props.settings.pet.size);
    const areaPercent = computed(() => props.settings.pet.areaPercent);
    const sizeValue = computed({
      get: () => props.settings.pet.size,
      set: (value) => {
        props.settings.pet.size = value;
      }
    });
    const areaValue = computed({
      get: () => props.settings.pet.areaPercent,
      set: (value) => {
        props.settings.pet.areaPercent = value;
      }
    });
    const INSET_DIRS = [
      { key: "top", label: "上边留白" },
      { key: "bottom", label: "下边留白" },
      { key: "left", label: "左边留白" },
      { key: "right", label: "右边留白" }
    ];
    function onInset(key, event) {
      const value = Number(event.target.value);
      props.settings.pet.areaInset[key] = value;
    }
    function emitSave() {
      emit("save");
    }
    function emitSaveArea() {
      emit("saveArea");
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createElementVNode("div", _hoisted_1$4, [
          createElementVNode("div", _hoisted_2$4, [
            _cache[9] || (_cache[9] = createElementVNode(
              "span",
              { class: "sp-k" },
              "角色大小",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_3$4,
              toDisplayString(size.value) + " dp",
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_4$4, [
            _cache[10] || (_cache[10] = createElementVNode(
              "span",
              { class: "sp-k" },
              "显示面积",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_5$4,
              toDisplayString(areaPercent.value) + "%",
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_6$4, [
            _cache[11] || (_cache[11] = createElementVNode(
              "span",
              { class: "sp-k" },
              "浮层",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_7$4,
              toDisplayString(__props.overlayText),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_8$4, [
            _cache[12] || (_cache[12] = createElementVNode(
              "span",
              { class: "sp-k" },
              "心情值",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_9$3,
              toDisplayString(__props.mood) + " / 100",
              1
              /* TEXT */
            )
          ])
        ]),
        createElementVNode("div", _hoisted_10$3, [
          _cache[13] || (_cache[13] = createElementVNode(
            "h2",
            null,
            "显示",
            -1
            /* CACHED */
          )),
          createVNode(_sfc_main$5, {
            modelValue: unref(enabled),
            "onUpdate:modelValue": [
              _cache[0] || (_cache[0] = ($event) => isRef(enabled) ? enabled.value = $event : null),
              emitSave
            ],
            title: "启用桌宠",
            subtitle: "关闭会移除系统悬浮窗，配置保留"
          }, null, 8, ["modelValue"]),
          createVNode(_sfc_main$5, {
            modelValue: unref(autoStart),
            "onUpdate:modelValue": [
              _cache[1] || (_cache[1] = ($event) => isRef(autoStart) ? autoStart.value = $event : null),
              emitSave
            ],
            title: "随 App 启动",
            subtitle: "打开 AiCode 时自动创建桌宠浮层"
          }, null, 8, ["modelValue"]),
          createVNode(_sfc_main$5, {
            modelValue: unref(alwaysOnTop),
            "onUpdate:modelValue": [
              _cache[2] || (_cache[2] = ($event) => isRef(alwaysOnTop) ? alwaysOnTop.value = $event : null),
              emitSave
            ],
            title: "始终置顶",
            subtitle: "关闭后只在 AiCode 位于前台时显示"
          }, null, 8, ["modelValue"]),
          createVNode(_sfc_main$5, {
            modelValue: unref(snap),
            "onUpdate:modelValue": [
              _cache[3] || (_cache[3] = ($event) => isRef(snap) ? snap.value = $event : null),
              emitSave
            ],
            title: "贴边吸附",
            subtitle: "拖到屏幕边缘 40dp 内自动贴边"
          }, null, 8, ["modelValue"]),
          createVNode(_sfc_main$5, {
            modelValue: unref(clickSound),
            "onUpdate:modelValue": [
              _cache[4] || (_cache[4] = ($event) => isRef(clickSound) ? clickSound.value = $event : null),
              emitSave
            ],
            title: "点击音效",
            subtitle: "点一下桌宠时播放合成的提示音"
          }, null, 8, ["modelValue"])
        ]),
        createElementVNode("div", _hoisted_11$3, [
          _cache[19] || (_cache[19] = createElementVNode(
            "h2",
            null,
            "大小与取景",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_12$3, [
            createElementVNode("div", _hoisted_13$3, [
              _cache[14] || (_cache[14] = createElementVNode(
                "span",
                null,
                "角色大小",
                -1
                /* CACHED */
              )),
              createElementVNode(
                "span",
                _hoisted_14$3,
                toDisplayString(size.value) + " dp",
                1
                /* TEXT */
              )
            ]),
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => sizeValue.value = $event),
              class: "sp-slider",
              type: "range",
              min: unref(SIZE_MIN),
              max: unref(SIZE_MAX),
              step: "4",
              onChange: emitSave
            }, null, 40, _hoisted_15$2), [
              [
                vModelText,
                sizeValue.value,
                void 0,
                { number: true }
              ]
            ]),
            _cache[15] || (_cache[15] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "角色本体的大小（dp）。切换动作时保持不变。",
              -1
              /* CACHED */
            ))
          ]),
          createElementVNode("div", _hoisted_16$2, [
            createElementVNode("div", _hoisted_17$2, [
              _cache[16] || (_cache[16] = createElementVNode(
                "span",
                null,
                "悬浮窗完整度",
                -1
                /* CACHED */
              )),
              createElementVNode(
                "span",
                _hoisted_18$2,
                toDisplayString(areaPercent.value) + "%",
                1
                /* TEXT */
              )
            ]),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => areaValue.value = $event),
                class: "sp-slider",
                type: "range",
                min: "0",
                max: "100",
                step: "5",
                onChange: emitSaveArea
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [
                vModelText,
                areaValue.value,
                void 0,
                { number: true }
              ]
            ]),
            _cache[17] || (_cache[17] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "100% 完整显示所有动作；0% 只保留角色本体，超出部分会被裁掉。",
              -1
              /* CACHED */
            ))
          ]),
          createVNode(_sfc_main$5, {
            modelValue: unref(areaFineTune),
            "onUpdate:modelValue": [
              _cache[7] || (_cache[7] = ($event) => isRef(areaFineTune) ? areaFineTune.value = $event : null),
              emitSaveArea
            ],
            title: "精细调整四边",
            subtitle: "关闭时用上面的完整度；打开后按角色本体单独设置上下左右留白"
          }, null, 8, ["modelValue"]),
          unref(areaFineTune) ? (openBlock(), createElementBlock(
            Fragment,
            { key: 0 },
            [
              (openBlock(), createElementBlock(
                Fragment,
                null,
                renderList(INSET_DIRS, (dir) => {
                  return createElementVNode("div", {
                    key: dir.key,
                    class: "sp-field"
                  }, [
                    createElementVNode("div", _hoisted_19$2, [
                      createElementVNode(
                        "span",
                        null,
                        toDisplayString(dir.label),
                        1
                        /* TEXT */
                      ),
                      createElementVNode(
                        "span",
                        _hoisted_20$2,
                        toDisplayString(props.settings.pet.areaInset[dir.key]) + " dp",
                        1
                        /* TEXT */
                      )
                    ]),
                    createCommentVNode(" 直接 v-model 到 props 是非法的；用事件回写到父组件持有的对象。 "),
                    createElementVNode("input", {
                      value: props.settings.pet.areaInset[dir.key],
                      class: "sp-slider",
                      type: "range",
                      min: unref(INSET_MIN),
                      max: unref(INSET_MAX),
                      step: "2",
                      onInput: ($event) => onInset(dir.key, $event),
                      onChange: emitSaveArea
                    }, null, 40, _hoisted_21$2)
                  ]);
                }),
                64
                /* STABLE_FRAGMENT */
              )),
              _cache[18] || (_cache[18] = createElementVNode(
                "p",
                { class: "sp-hint" },
                "以角色本体为基准向四个方向扩出留白；负值表示收进本体（会裁到本体边缘）。",
                -1
                /* CACHED */
              ))
            ],
            64
            /* STABLE_FRAGMENT */
          )) : createCommentVNode("v-if", true),
          createVNode(_sfc_main$5, {
            modelValue: unref(showAreaOutline),
            "onUpdate:modelValue": [
              _cache[8] || (_cache[8] = ($event) => isRef(showAreaOutline) ? showAreaOutline.value = $event : null),
              emitSave
            ],
            title: "显示悬浮窗范围",
            subtitle: "在悬浮窗边缘画一圈淡虚线，方便确认可点击区域"
          }, null, 8, ["modelValue"])
        ])
      ]);
    };
  }
});
const _hoisted_1$3 = { class: "sp-block" };
const _hoisted_2$3 = { class: "sp-block" };
const _hoisted_3$3 = { class: "sp-field" };
const _hoisted_4$3 = { class: "sp-pair" };
const _hoisted_5$3 = {
  key: 0,
  class: "sp-field"
};
const _hoisted_6$3 = { class: "sp-field" };
const _hoisted_7$3 = { class: "sp-block" };
const _hoisted_8$3 = { class: "sp-field" };
const _sfc_main$3 = /* @__PURE__ */ defineComponent({
  __name: "tab-behavior",
  props: {
    settings: {}
  },
  emits: ["save"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    function flag(key) {
      return computed({
        get: () => props.settings[key],
        set: (value) => {
          props.settings[key] = value;
        }
      });
    }
    function bflag(key) {
      return computed({
        get: () => props.settings.behavior[key],
        set: (value) => {
          props.settings.behavior[key] = value;
        }
      });
    }
    function bnum(key) {
      return computed({
        get: () => props.settings.behavior[key],
        set: (value) => {
          props.settings.behavior[key] = value;
        }
      });
    }
    const workStatusEnabled = flag("workStatusEnabled");
    const notifyOnRunFinished = flag("notifyOnRunFinished");
    const notifyOnToolError = flag("notifyOnToolError");
    const randomActions = bflag("randomActions");
    const idleWhisper = bflag("idleWhisper");
    const whisperIntervalMinutes = bnum("whisperIntervalMinutes");
    const autoSleepMinutes = bnum("autoSleepMinutes");
    const idleMinSec = computed({
      get: () => Math.round(props.settings.behavior.idleMinMs / 1e3),
      set: (value) => {
        const seconds = Math.max(2, Math.min(600, Number(value) || 18));
        props.settings.behavior.idleMinMs = seconds * 1e3;
        if (props.settings.behavior.idleMaxMs < props.settings.behavior.idleMinMs) {
          props.settings.behavior.idleMaxMs = props.settings.behavior.idleMinMs;
        }
      }
    });
    const idleMaxSec = computed({
      get: () => Math.round(props.settings.behavior.idleMaxMs / 1e3),
      set: (value) => {
        const seconds = Math.max(2, Math.min(900, Number(value) || 45));
        props.settings.behavior.idleMaxMs = Math.max(seconds * 1e3, props.settings.behavior.idleMinMs);
      }
    });
    const tapQuietSec = computed({
      get: () => Math.round(props.settings.behavior.tapQuietMs / 1e3),
      set: (value) => {
        props.settings.behavior.tapQuietMs = Math.max(0, Math.min(60, Number(value) || 0)) * 1e3;
      }
    });
    function emitSave() {
      emit("save");
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createElementVNode("div", _hoisted_1$3, [
          _cache[10] || (_cache[10] = createElementVNode(
            "h2",
            null,
            "AI 运行联动",
            -1
            /* CACHED */
          )),
          createVNode(_sfc_main$5, {
            modelValue: unref(workStatusEnabled),
            "onUpdate:modelValue": [
              _cache[0] || (_cache[0] = ($event) => isRef(workStatusEnabled) ? workStatusEnabled.value = $event : null),
              emitSave
            ],
            title: "跟随运行状态",
            subtitle: "思考、执行工具、完成或出错时切换动作"
          }, null, 8, ["modelValue"]),
          createVNode(_sfc_main$5, {
            modelValue: unref(notifyOnRunFinished),
            "onUpdate:modelValue": [
              _cache[1] || (_cache[1] = ($event) => isRef(notifyOnRunFinished) ? notifyOnRunFinished.value = $event : null),
              emitSave
            ],
            title: "完成时通知",
            subtitle: "一轮对话成功结束后发送系统通知"
          }, null, 8, ["modelValue"]),
          createVNode(_sfc_main$5, {
            modelValue: unref(notifyOnToolError),
            "onUpdate:modelValue": [
              _cache[2] || (_cache[2] = ($event) => isRef(notifyOnToolError) ? notifyOnToolError.value = $event : null),
              emitSave
            ],
            title: "异常时通知",
            subtitle: "失败或取消时发送系统通知"
          }, null, 8, ["modelValue"])
        ]),
        createElementVNode("div", _hoisted_2$3, [
          _cache[17] || (_cache[17] = createElementVNode(
            "h2",
            null,
            "空闲行为",
            -1
            /* CACHED */
          )),
          createVNode(_sfc_main$5, {
            modelValue: unref(randomActions),
            "onUpdate:modelValue": [
              _cache[3] || (_cache[3] = ($event) => isRef(randomActions) ? randomActions.value = $event : null),
              emitSave
            ],
            title: "随机小动作",
            subtitle: "空闲时随机播放一段动作，关闭后只播待机循环"
          }, null, 8, ["modelValue"]),
          createElementVNode("div", _hoisted_3$3, [
            _cache[12] || (_cache[12] = createElementVNode(
              "label",
              null,
              "动作间隔（秒）",
              -1
              /* CACHED */
            )),
            createElementVNode("div", _hoisted_4$3, [
              withDirectives(createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => idleMinSec.value = $event),
                  class: "sp-input num",
                  type: "number",
                  min: "2",
                  max: "600",
                  onChange: emitSave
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
              _cache[11] || (_cache[11] = createElementVNode(
                "span",
                { class: "sp-dash" },
                "~",
                -1
                /* CACHED */
              )),
              withDirectives(createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => idleMaxSec.value = $event),
                  class: "sp-input num",
                  type: "number",
                  min: "2",
                  max: "900",
                  onChange: emitSave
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
            ]),
            _cache[13] || (_cache[13] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "两次随机动作之间的等待区间，实际间隔在这个范围内随机。",
              -1
              /* CACHED */
            ))
          ]),
          createVNode(_sfc_main$5, {
            modelValue: unref(idleWhisper),
            "onUpdate:modelValue": [
              _cache[6] || (_cache[6] = ($event) => isRef(idleWhisper) ? idleWhisper.value = $event : null),
              emitSave
            ],
            title: "自动碎碎念",
            subtitle: "空闲时按固定间隔说一句话"
          }, null, 8, ["modelValue"]),
          unref(idleWhisper) ? (openBlock(), createElementBlock("div", _hoisted_5$3, [
            _cache[14] || (_cache[14] = createElementVNode(
              "label",
              null,
              "碎碎念间隔（分钟）",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => isRef(whisperIntervalMinutes) ? whisperIntervalMinutes.value = $event : null),
                class: "sp-input num",
                type: "number",
                min: "1",
                max: "720",
                onChange: emitSave
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [
                vModelText,
                unref(whisperIntervalMinutes),
                void 0,
                { number: true }
              ]
            ])
          ])) : createCommentVNode("v-if", true),
          createElementVNode("div", _hoisted_6$3, [
            _cache[15] || (_cache[15] = createElementVNode(
              "label",
              null,
              "自动入睡（分钟）",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => isRef(autoSleepMinutes) ? autoSleepMinutes.value = $event : null),
                class: "sp-input num",
                type: "number",
                min: "0",
                max: "600",
                placeholder: "0 表示不自动",
                onChange: emitSave
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [
                vModelText,
                unref(autoSleepMinutes),
                void 0,
                { number: true }
              ]
            ]),
            _cache[16] || (_cache[16] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "无操作超过这个时长后自动入睡；0 表示不自动睡。",
              -1
              /* CACHED */
            ))
          ])
        ]),
        createElementVNode("div", _hoisted_7$3, [
          _cache[20] || (_cache[20] = createElementVNode(
            "h2",
            null,
            "手感",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_8$3, [
            _cache[18] || (_cache[18] = createElementVNode(
              "label",
              null,
              "点击后安静（秒）",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => tapQuietSec.value = $event),
                class: "sp-input num",
                type: "number",
                min: "0",
                max: "60",
                onChange: emitSave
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
            ]),
            _cache[19] || (_cache[19] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "点一下之后这段时间内不抽随机动作，避免刚点完就自己跑开。",
              -1
              /* CACHED */
            ))
          ])
        ])
      ]);
    };
  }
});
const _hoisted_1$2 = { class: "sp-block" };
const _hoisted_2$2 = { class: "sp-field" };
const _hoisted_3$2 = { class: "sp-field" };
const _hoisted_4$2 = { class: "sp-block" };
const _hoisted_5$2 = { class: "sp-field" };
const _hoisted_6$2 = ["value"];
const _hoisted_7$2 = ["value"];
const _hoisted_8$2 = { class: "sp-field" };
const _hoisted_9$2 = ["value"];
const _hoisted_10$2 = ["value"];
const _hoisted_11$2 = {
  key: 0,
  class: "sp-hint"
};
const _hoisted_12$2 = { class: "sp-actions" };
const _hoisted_13$2 = ["disabled"];
const _hoisted_14$2 = { class: "sp-block" };
const _hoisted_15$1 = { class: "sp-field" };
const _hoisted_16$1 = ["value"];
const _hoisted_17$1 = ["value"];
const _hoisted_18$1 = { class: "sp-field" };
const _hoisted_19$1 = { class: "sp-field" };
const _hoisted_20$1 = { class: "sp-field" };
const _hoisted_21$1 = { class: "sp-field" };
const _hoisted_22$1 = ["placeholder"];
const _hoisted_23$1 = { class: "sp-hint" };
const _hoisted_24$1 = { class: "sp-actions" };
const _hoisted_25 = ["disabled"];
const _hoisted_26 = ["disabled"];
const _hoisted_27 = {
  key: 0,
  class: "sp-hint"
};
const _hoisted_28 = { class: "sp-block" };
const _hoisted_29 = { class: "sp-actions" };
const _hoisted_30 = ["disabled"];
const _hoisted_31 = ["disabled"];
const _hoisted_32 = ["disabled"];
const _hoisted_33 = ["disabled"];
const _hoisted_34 = ["disabled"];
const _sfc_main$2 = /* @__PURE__ */ defineComponent({
  __name: "tab-voice",
  props: {
    settings: {},
    providerOptions: {},
    modelOptions: {},
    ttsProviderOptions: {},
    ttsDraft: {},
    ttsKeyInput: {},
    ttsHasKey: { type: Boolean },
    voiceHint: {},
    ttsHint: {},
    saving: { type: Boolean },
    busy: { type: Boolean },
    sleeping: { type: Boolean }
  },
  emits: ["save", "toggleVoice", "pickProvider", "pickModel", "saveTts", "previewTts", "sayHello", "interact", "toggleSleep", "hide", "show", "update:ttsKeyInput"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const nameValue = computed({
      get: () => props.settings.petName,
      set: (value) => {
        props.settings.petName = value;
      }
    });
    const personaValue = computed({
      get: () => props.settings.persona,
      set: (value) => {
        props.settings.persona = value;
      }
    });
    const ttsKeyInputValue = computed({
      get: () => props.ttsKeyInput,
      set: (value) => emit("update:ttsKeyInput", value)
    });
    const voiceProviderId = computed(() => props.settings.voice.providerId);
    const voiceModel = computed(() => props.settings.voice.model);
    const enabled = computed(() => props.settings.pet.enabled !== false);
    function emitSave() {
      emit("save");
    }
    function emitToggleVoice(value) {
      emit("toggleVoice", value);
    }
    function emitSaveTts() {
      emit("saveTts");
    }
    function emitPreviewTts() {
      emit("previewTts");
    }
    function emitSayHello() {
      emit("sayHello");
    }
    function emitInteract(kind) {
      emit("interact", kind);
    }
    function emitToggleSleep() {
      emit("toggleSleep");
    }
    function emitHide() {
      emit("hide");
    }
    function emitShow() {
      emit("show");
    }
    function onProviderPick(event) {
      emit("pickProvider", event.target.value);
    }
    function onModelPick(event) {
      emit("pickModel", event.target.value);
    }
    function onTtsProviderPick(event) {
      const value = event.target.value;
      props.ttsDraft.providerId = value;
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createElementVNode("div", _hoisted_1$2, [
          _cache[12] || (_cache[12] = createElementVNode(
            "h2",
            null,
            "身份",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_2$2, [
            _cache[8] || (_cache[8] = createElementVNode(
              "label",
              null,
              "桌宠名字",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => nameValue.value = $event),
                class: "sp-input",
                placeholder: "蓝毛小女仆",
                onChange: emitSave
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [vModelText, nameValue.value]
            ]),
            _cache[9] || (_cache[9] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "没有文字气泡，名字只用于通知与语音的自我介绍。",
              -1
              /* CACHED */
            ))
          ]),
          createElementVNode("div", _hoisted_3$2, [
            _cache[10] || (_cache[10] = createElementVNode(
              "label",
              null,
              "人设",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "textarea",
              {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => personaValue.value = $event),
                class: "sp-input",
                rows: "4",
                placeholder: "决定桌宠用什么口吻说话",
                onChange: emitSave
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [vModelText, personaValue.value]
            ]),
            _cache[11] || (_cache[11] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "模型生成台词时按这段描述决定语气，越具体越稳定。",
              -1
              /* CACHED */
            ))
          ])
        ]),
        createElementVNode("div", _hoisted_4$2, [
          _cache[15] || (_cache[15] = createElementVNode(
            "h2",
            null,
            "台词",
            -1
            /* CACHED */
          )),
          createVNode(_sfc_main$5, {
            "model-value": __props.settings.voice.mode === "auto",
            title: "用模型生成台词",
            subtitle: "按人设生成状态反馈；关闭后只用内置语料",
            "onUpdate:modelValue": emitToggleVoice
          }, null, 8, ["model-value"]),
          __props.settings.voice.mode === "auto" ? (openBlock(), createElementBlock(
            Fragment,
            { key: 0 },
            [
              createElementVNode("div", _hoisted_5$2, [
                _cache[13] || (_cache[13] = createElementVNode(
                  "label",
                  null,
                  "供应商",
                  -1
                  /* CACHED */
                )),
                createElementVNode("select", {
                  class: "sp-input",
                  value: voiceProviderId.value,
                  onChange: onProviderPick
                }, [
                  (openBlock(true), createElementBlock(
                    Fragment,
                    null,
                    renderList(__props.providerOptions, (item) => {
                      return openBlock(), createElementBlock("option", {
                        key: item.value,
                        value: item.value
                      }, toDisplayString(item.label), 9, _hoisted_7$2);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, _hoisted_6$2)
              ]),
              createElementVNode("div", _hoisted_8$2, [
                _cache[14] || (_cache[14] = createElementVNode(
                  "label",
                  null,
                  "模型",
                  -1
                  /* CACHED */
                )),
                createElementVNode("select", {
                  class: "sp-input",
                  value: voiceModel.value,
                  onChange: onModelPick
                }, [
                  (openBlock(true), createElementBlock(
                    Fragment,
                    null,
                    renderList(__props.modelOptions, (item) => {
                      return openBlock(), createElementBlock("option", {
                        key: item.value,
                        value: item.value
                      }, toDisplayString(item.label), 9, _hoisted_10$2);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, _hoisted_9$2)
              ]),
              __props.voiceHint ? (openBlock(), createElementBlock(
                "p",
                _hoisted_11$2,
                toDisplayString(__props.voiceHint),
                1
                /* TEXT */
              )) : createCommentVNode("v-if", true)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : createCommentVNode("v-if", true),
          createElementVNode("div", _hoisted_12$2, [
            createElementVNode("button", {
              class: "sp-btn",
              disabled: __props.saving,
              onClick: emitSayHello
            }, "让它说句话", 8, _hoisted_13$2)
          ])
        ]),
        createElementVNode("div", _hoisted_14$2, [
          _cache[21] || (_cache[21] = createElementVNode(
            "h2",
            null,
            "语音（说出台词）",
            -1
            /* CACHED */
          )),
          _cache[22] || (_cache[22] = createElementVNode(
            "p",
            { class: "sp-hint" },
            "桌宠没有文字气泡，台词一律用语音念出来。不配置语音时桌宠只会做动作，不会说话。",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_15$1, [
            _cache[16] || (_cache[16] = createElementVNode(
              "label",
              null,
              "供应商",
              -1
              /* CACHED */
            )),
            createElementVNode("select", {
              class: "sp-input",
              value: __props.ttsDraft.providerId,
              onChange: onTtsProviderPick
            }, [
              (openBlock(true), createElementBlock(
                Fragment,
                null,
                renderList(__props.ttsProviderOptions, (item) => {
                  return openBlock(), createElementBlock("option", {
                    key: item.value,
                    value: item.value
                  }, toDisplayString(item.label), 9, _hoisted_17$1);
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, _hoisted_16$1)
          ]),
          createElementVNode("div", _hoisted_18$1, [
            _cache[17] || (_cache[17] = createElementVNode(
              "label",
              null,
              "模型",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => __props.ttsDraft.model = $event),
                class: "sp-input",
                placeholder: "gpt-4o-mini-tts"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vModelText, __props.ttsDraft.model]
            ])
          ]),
          createElementVNode("div", _hoisted_19$1, [
            _cache[18] || (_cache[18] = createElementVNode(
              "label",
              null,
              "音色",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => __props.ttsDraft.voice = $event),
                class: "sp-input",
                placeholder: "alloy"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vModelText, __props.ttsDraft.voice]
            ])
          ]),
          createElementVNode("div", _hoisted_20$1, [
            _cache[19] || (_cache[19] = createElementVNode(
              "label",
              null,
              "API 地址（可留空）",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => __props.ttsDraft.baseUrl = $event),
                class: "sp-input",
                placeholder: "https://api.openai.com/v1"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vModelText, __props.ttsDraft.baseUrl]
            ])
          ]),
          createElementVNode("div", _hoisted_21$1, [
            _cache[20] || (_cache[20] = createElementVNode(
              "label",
              null,
              "API Key",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => ttsKeyInputValue.value = $event),
              class: "sp-input",
              type: "password",
              placeholder: __props.ttsHasKey ? "已保存，留空则不修改" : "填入后保存"
            }, null, 8, _hoisted_22$1), [
              [vModelText, ttsKeyInputValue.value]
            ]),
            createElementVNode(
              "p",
              _hoisted_23$1,
              toDisplayString(__props.ttsHasKey ? "已保存密钥，不会在界面上回显。" : "未保存密钥。"),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_24$1, [
            createElementVNode("button", {
              class: "sp-btn primary",
              disabled: __props.saving,
              onClick: emitSaveTts
            }, "保存语音设置", 8, _hoisted_25),
            createElementVNode("button", {
              class: "sp-btn",
              disabled: __props.busy,
              onClick: emitPreviewTts
            }, "试听", 8, _hoisted_26)
          ]),
          __props.ttsHint ? (openBlock(), createElementBlock(
            "p",
            _hoisted_27,
            toDisplayString(__props.ttsHint),
            1
            /* TEXT */
          )) : createCommentVNode("v-if", true)
        ]),
        createElementVNode("div", _hoisted_28, [
          _cache[23] || (_cache[23] = createElementVNode(
            "h2",
            null,
            "快捷操作",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_29, [
            createElementVNode("button", {
              class: "sp-btn",
              disabled: __props.busy,
              onClick: _cache[6] || (_cache[6] = ($event) => emitInteract("headpat"))
            }, "摸摸头", 8, _hoisted_30),
            createElementVNode("button", {
              class: "sp-btn",
              disabled: __props.busy,
              onClick: _cache[7] || (_cache[7] = ($event) => emitInteract("feed"))
            }, "喂点心", 8, _hoisted_31),
            createElementVNode("button", {
              class: "sp-btn",
              disabled: __props.busy,
              onClick: emitToggleSleep
            }, toDisplayString(__props.sleeping ? "叫醒桌宠" : "哄它睡觉"), 9, _hoisted_32),
            enabled.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "sp-btn ghost",
              disabled: __props.busy,
              onClick: emitHide
            }, "隐藏桌宠", 8, _hoisted_33)) : (openBlock(), createElementBlock("button", {
              key: 1,
              class: "sp-btn primary",
              disabled: __props.busy,
              onClick: emitShow
            }, "显示桌宠", 8, _hoisted_34))
          ])
        ])
      ]);
    };
  }
});
const _hoisted_1$1 = { class: "sp-block" };
const _hoisted_2$1 = { class: "sp-hint" };
const _hoisted_3$1 = { class: "sp-progress" };
const _hoisted_4$1 = { class: "sp-progress-row" };
const _hoisted_5$1 = { key: 0 };
const _hoisted_6$1 = {
  key: 0,
  class: "sp-bar"
};
const _hoisted_7$1 = { class: "sp-actions" };
const _hoisted_8$1 = ["disabled"];
const _hoisted_9$1 = ["disabled"];
const _hoisted_10$1 = {
  key: 0,
  class: "sp-hint"
};
const _hoisted_11$1 = { class: "sp-field" };
const _hoisted_12$1 = ["value"];
const _hoisted_13$1 = ["value"];
const _hoisted_14$1 = {
  key: 2,
  class: "sp-field"
};
const _hoisted_15 = { class: "sp-block" };
const _hoisted_16 = { class: "anim-title" };
const _hoisted_17 = { class: "anim-list" };
const _hoisted_18 = ["title", "onClick"];
const _hoisted_19 = { class: "sp-block" };
const _hoisted_20 = { class: "sp-actions" };
const _hoisted_21 = ["disabled"];
const _hoisted_22 = ["disabled"];
const _hoisted_23 = { class: "sp-row" };
const _hoisted_24 = { class: "sp-code" };
const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "tab-assets",
  props: {
    settings: {},
    downloading: { type: Boolean },
    progress: {},
    assetHint: {},
    coreCount: {},
    availableCount: {},
    totalCount: {},
    missingCount: {},
    progressPercent: {},
    groups: {},
    assetSources: {},
    dataDir: {},
    busy: { type: Boolean }
  },
  emits: ["download", "cancel", "save", "toggleAnimation", "reset", "hide"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const baseUrlValue = computed({
      get: () => props.settings.assetSource.baseUrl,
      set: (value) => {
        props.settings.assetSource.baseUrl = value;
      }
    });
    function onSourcePick(event) {
      const value = event.target.value;
      props.settings.assetSource.provider = value === "custom" ? "custom" : "auto";
      emit("save");
    }
    function emitDownload() {
      emit("download");
    }
    function emitCancel() {
      emit("cancel");
    }
    function emitSave() {
      emit("save");
    }
    function emitToggleAnimation(name) {
      emit("toggleAnimation", name);
    }
    function emitReset() {
      emit("reset");
    }
    function emitHide() {
      emit("hide");
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createElementVNode("div", _hoisted_1$1, [
          _cache[5] || (_cache[5] = createElementVNode(
            "h2",
            null,
            "扩充动画",
            -1
            /* CACHED */
          )),
          createElementVNode(
            "p",
            _hoisted_2$1,
            " 插件包自带 " + toDisplayString(__props.coreCount) + " 个核心动画，保证开箱可用。其余 " + toDisplayString(__props.missingCount) + " 个可按需下载到本机， 不会同步、不占插件包体积。 ",
            1
            /* TEXT */
          ),
          createElementVNode("div", _hoisted_3$1, [
            createElementVNode("div", _hoisted_4$1, [
              createElementVNode(
                "span",
                null,
                "已安装 " + toDisplayString(__props.availableCount) + " / " + toDisplayString(__props.totalCount),
                1
                /* TEXT */
              ),
              __props.downloading ? (openBlock(), createElementBlock(
                "span",
                _hoisted_5$1,
                toDisplayString(__props.progress.done) + " / " + toDisplayString(__props.progress.total) + " · " + toDisplayString(__props.progress.current),
                1
                /* TEXT */
              )) : createCommentVNode("v-if", true)
            ]),
            __props.downloading ? (openBlock(), createElementBlock("div", _hoisted_6$1, [
              createElementVNode(
                "i",
                {
                  style: normalizeStyle({ width: __props.progressPercent + "%" })
                },
                null,
                4
                /* STYLE */
              )
            ])) : createCommentVNode("v-if", true)
          ]),
          createElementVNode("div", _hoisted_7$1, [
            createElementVNode("button", {
              class: "sp-btn primary",
              disabled: __props.downloading || __props.missingCount === 0,
              onClick: emitDownload
            }, toDisplayString(__props.missingCount === 0 ? "已全部安装" : __props.downloading ? "下载中…" : "下载全部动画"), 9, _hoisted_8$1),
            __props.downloading ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "sp-btn ghost",
              disabled: __props.busy,
              onClick: emitCancel
            }, "取消", 8, _hoisted_9$1)) : createCommentVNode("v-if", true)
          ]),
          __props.assetHint ? (openBlock(), createElementBlock(
            "p",
            _hoisted_10$1,
            toDisplayString(__props.assetHint),
            1
            /* TEXT */
          )) : createCommentVNode("v-if", true),
          createElementVNode("div", _hoisted_11$1, [
            _cache[2] || (_cache[2] = createElementVNode(
              "label",
              null,
              "下载源",
              -1
              /* CACHED */
            )),
            createElementVNode("select", {
              class: "sp-input",
              value: __props.settings.assetSource.provider,
              onChange: onSourcePick
            }, [
              (openBlock(true), createElementBlock(
                Fragment,
                null,
                renderList(__props.assetSources, (item) => {
                  return openBlock(), createElementBlock("option", {
                    key: item.value,
                    value: item.value
                  }, toDisplayString(item.label), 9, _hoisted_13$1);
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, _hoisted_12$1)
          ]),
          __props.settings.assetSource.provider === "auto" ? (openBlock(), createBlock(_sfc_main$5, {
            key: 1,
            modelValue: __props.settings.assetSource.mirror,
            "onUpdate:modelValue": [
              _cache[0] || (_cache[0] = ($event) => __props.settings.assetSource.mirror = $event),
              emitSave
            ],
            title: "镜像加速",
            subtitle: "通过公共镜像下载，明显更快；失败会自动回退到 GitHub 原始地址"
          }, null, 8, ["modelValue"])) : createCommentVNode("v-if", true),
          __props.settings.assetSource.provider === "custom" ? (openBlock(), createElementBlock("div", _hoisted_14$1, [
            _cache[3] || (_cache[3] = createElementVNode(
              "label",
              null,
              "自建地址",
              -1
              /* CACHED */
            )),
            withDirectives(createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => baseUrlValue.value = $event),
                class: "sp-input",
                placeholder: "https://example.com/pet-assets",
                onChange: emitSave
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [vModelText, baseUrlValue.value]
            ]),
            _cache[4] || (_cache[4] = createElementVNode(
              "p",
              { class: "sp-hint" },
              "镜像目录结构与官方 Release 一致即可。",
              -1
              /* CACHED */
            ))
          ])) : createCommentVNode("v-if", true)
        ]),
        createElementVNode("div", _hoisted_15, [
          _cache[6] || (_cache[6] = createElementVNode(
            "h2",
            null,
            "动画清单",
            -1
            /* CACHED */
          )),
          (openBlock(true), createElementBlock(
            Fragment,
            null,
            renderList(__props.groups, (group) => {
              return openBlock(), createElementBlock("div", {
                key: group.cat,
                class: "anim-group"
              }, [
                createElementVNode(
                  "div",
                  _hoisted_16,
                  toDisplayString(group.label) + "（" + toDisplayString(group.items.length) + "）",
                  1
                  /* TEXT */
                ),
                createElementVNode("div", _hoisted_17, [
                  (openBlock(true), createElementBlock(
                    Fragment,
                    null,
                    renderList(group.items, (item) => {
                      return openBlock(), createElementBlock("button", {
                        key: item.name,
                        type: "button",
                        class: normalizeClass(["anim-chip", { off: item.disabled, core: item.core, missing: !item.available }]),
                        title: item.coresHint,
                        onClick: ($event) => emitToggleAnimation(item.name)
                      }, toDisplayString(item.name), 11, _hoisted_18);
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
          _cache[7] || (_cache[7] = createElementVNode(
            "p",
            { class: "sp-hint" },
            "点击可禁用某个动画；灰色空心表示尚未下载。",
            -1
            /* CACHED */
          ))
        ]),
        createElementVNode("div", _hoisted_19, [
          _cache[9] || (_cache[9] = createElementVNode(
            "h2",
            null,
            "维护",
            -1
            /* CACHED */
          )),
          createElementVNode("div", _hoisted_20, [
            createElementVNode("button", {
              class: "sp-btn",
              disabled: __props.busy,
              onClick: emitReset
            }, "恢复默认设置", 8, _hoisted_21),
            createElementVNode("button", {
              class: "sp-btn ghost",
              disabled: __props.busy || !__props.settings.pet.enabled,
              onClick: emitHide
            }, "关闭浮层", 8, _hoisted_22)
          ]),
          createElementVNode("div", _hoisted_23, [
            _cache[8] || (_cache[8] = createElementVNode(
              "span",
              { class: "sp-k" },
              "插件数据",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "code",
              _hoisted_24,
              toDisplayString(__props.dataDir || "加载中…"),
              1
              /* TEXT */
            )
          ])
        ])
      ]);
    };
  }
});
const _hoisted_1 = { class: "settings-page" };
const _hoisted_2 = { class: "sp-header" };
const _hoisted_3 = { class: "sp-sub" };
const _hoisted_4 = { class: "sp-tabs" };
const _hoisted_5 = ["onClick"];
const _hoisted_6 = { class: "sp-grid" };
const _hoisted_7 = { class: "sp-card" };
const _hoisted_8 = { class: "sp-v" };
const _hoisted_9 = { class: "sp-card" };
const _hoisted_10 = { class: "sp-v" };
const _hoisted_11 = { class: "sp-card" };
const _hoisted_12 = { class: "sp-v" };
const _hoisted_13 = { class: "sp-actions" };
const _hoisted_14 = ["disabled"];
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "config",
  setup(__props) {
    const tab = ref("look");
    const tabs = [
      { label: "外观", value: "look" },
      { label: "行为", value: "behavior" },
      { label: "台词", value: "voice" },
      { label: "动画", value: "assets" }
    ];
    const version = ref("");
    const dataDir = ref("");
    const settings = ref(normalizeSettings(DEFAULT_SETTINGS));
    const state = ref({ sleeping: false, mood: MOOD_DEFAULT });
    const installed = ref([]);
    const catalogCount = ref(0);
    const coreCount = ref(0);
    const status = ref("");
    const saving = ref(false);
    const busy = ref(false);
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
      provider: "none",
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
    const availableCount = computed(() => coreCount.value + installed.value.length);
    const totalCount = computed(() => catalogCount.value);
    const missingCount = computed(() => Math.max(0, totalCount.value - availableCount.value));
    const progressPercent = computed(
      () => progress.value.total === 0 ? 0 : Math.round(progress.value.done / progress.value.total * 100)
    );
    const overlayText = computed(() => {
      if (settings.value.pet.enabled === false) return "已关闭";
      return status.value || "运行中";
    });
    const statusText = computed(() => {
      if (settings.value.pet.enabled === false) return "已关闭";
      if (status.value.startsWith("未显示")) return "未显示";
      return "运行中";
    });
    const statusKind = computed(() => {
      if (settings.value.pet.enabled === false) return "";
      return status.value.startsWith("未显示") ? "busy" : "ok";
    });
    const subtitle = computed(() => version.value ? `v${version.value}` : "外观、行为、台词与角色");
    const ttsReady = computed(() => ttsHasKey.value && settings.value.voice.tts.provider !== "none");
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
      return models.length === 0 ? [{ label: "使用默认模型", value: "" }] : [
        { label: "使用默认模型", value: "" },
        ...models.map((m) => ({ label: m.displayName || m.id, value: m.id }))
      ];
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
      try {
        const result = await aicode.invoke("ui.pet.animations");
        const items = Array.isArray(result == null ? void 0 : result.items) ? result.items : [];
        const disabled = new Set(settings.value.behavior.disabledAnimations);
        const installedSet = new Set(installed.value);
        animationRows.value = items.map((item) => ({
          name: item.name,
          cat: item.cat,
          core: item.core === true,
          noMirror: item.noMirror === true,
          available: item.core === true || installedSet.has(item.name),
          disabled: disabled.has(item.name),
          coresHint: item.core ? "随插件包分发" : item.available ? "已下载" : "尚未下载"
        }));
        catalogCount.value = items.length;
        coreCount.value = items.filter((item) => item.core).length;
      } catch (e) {
      }
    }
    async function loadAssets() {
      try {
        const result = await aicode.invoke("ui.assets.downloaded");
        installed.value = Array.isArray(result == null ? void 0 : result.names) ? result.names : installed.value;
        const statusResult = await aicode.invoke("ui.assets.status");
        downloading.value = (statusResult == null ? void 0 : statusResult.running) === true;
        if (statusResult == null ? void 0 : statusResult.progress) progress.value = statusResult.progress;
      } catch (e) {
      }
    }
    function syncVoiceDraft() {
      voiceDraft.value = {
        providerId: settings.value.voice.providerId,
        model: settings.value.voice.model
      };
      ttsDraft.value = { ...settings.value.voice.tts };
      ttsHasKey.value = settings.value.voice.tts.hasKey;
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
    async function saveArea() {
      await save();
    }
    function toggleVoice(enabled) {
      settings.value.voice = { ...settings.value.voice, mode: enabled ? "auto" : "canned" };
      void save();
    }
    function onProviderChange(value) {
      var _a, _b, _c;
      const provider = ((_a = voiceProviders.value) != null ? _a : []).find((item) => item.id === value);
      voiceDraft.value = { providerId: value, model: (_c = (_b = provider == null ? void 0 : provider.models[0]) == null ? void 0 : _b.id) != null ? _c : "" };
      settings.value.voice = {
        ...settings.value.voice,
        providerId: voiceDraft.value.providerId,
        model: voiceDraft.value.model
      };
      void save();
    }
    function onModelChange(value) {
      voiceDraft.value = { ...voiceDraft.value, model: value };
      settings.value.voice = { ...settings.value.voice, model: value };
      void save();
    }
    function onTtsKeyInput(value) {
      ttsKeyInput.value = value;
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
      assetHint.value = "正在开始下载…";
      try {
        await aicode.invoke("ui.assets.download");
        await watchDownload();
      } catch (error) {
        assetHint.value = "下载失败：" + error.message;
        downloading.value = false;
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
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createElementVNode("header", _hoisted_2, [
          createElementVNode("div", null, [
            _cache[0] || (_cache[0] = createElementVNode(
              "h1",
              null,
              "桌宠设置",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "p",
              _hoisted_3,
              toDisplayString(subtitle.value),
              1
              /* TEXT */
            )
          ]),
          createElementVNode(
            "span",
            {
              class: normalizeClass(["sp-badge", statusKind.value])
            },
            toDisplayString(statusText.value),
            3
            /* TEXT, CLASS */
          )
        ]),
        createElementVNode("div", _hoisted_4, [
          (openBlock(), createElementBlock(
            Fragment,
            null,
            renderList(tabs, (item) => {
              return createElementVNode("button", {
                key: item.value,
                class: normalizeClass(["sp-tab", { active: tab.value === item.value }]),
                onClick: ($event) => tab.value = item.value
              }, toDisplayString(item.label), 11, _hoisted_5);
            }),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        createElementVNode("div", _hoisted_6, [
          createElementVNode("div", _hoisted_7, [
            _cache[1] || (_cache[1] = createElementVNode(
              "span",
              { class: "sp-k" },
              "动作",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_8,
              toDisplayString(availableCount.value) + " / " + toDisplayString(totalCount.value),
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_9, [
            _cache[2] || (_cache[2] = createElementVNode(
              "span",
              { class: "sp-k" },
              "心情",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_10,
              toDisplayString(state.value.mood) + " / 100",
              1
              /* TEXT */
            )
          ]),
          createElementVNode("div", _hoisted_11, [
            _cache[3] || (_cache[3] = createElementVNode(
              "span",
              { class: "sp-k" },
              "语音",
              -1
              /* CACHED */
            )),
            createElementVNode(
              "span",
              _hoisted_12,
              toDisplayString(ttsReady.value ? "已配置" : "未配置"),
              1
              /* TEXT */
            )
          ])
        ]),
        tab.value === "look" ? (openBlock(), createBlock(_sfc_main$4, {
          key: 0,
          settings: settings.value,
          "overlay-text": overlayText.value,
          mood: state.value.mood,
          onSave: save,
          onSaveArea: saveArea
        }, null, 8, ["settings", "overlay-text", "mood"])) : tab.value === "behavior" ? (openBlock(), createBlock(_sfc_main$3, {
          key: 1,
          settings: settings.value,
          onSave: save
        }, null, 8, ["settings"])) : tab.value === "voice" ? (openBlock(), createBlock(_sfc_main$2, {
          key: 2,
          settings: settings.value,
          "provider-options": providerOptions.value,
          "model-options": modelOptions.value,
          "tts-provider-options": ttsProviderOptions,
          "tts-draft": ttsDraft.value,
          "tts-key-input": ttsKeyInput.value,
          "tts-has-key": ttsHasKey.value,
          "voice-hint": voiceHint.value,
          "tts-hint": ttsHint.value,
          saving: saving.value,
          busy: busy.value,
          sleeping: state.value.sleeping,
          onSave: save,
          onToggleVoice: toggleVoice,
          onPickProvider: onProviderChange,
          onPickModel: onModelChange,
          onSaveTts: saveTts,
          onPreviewTts: previewTts,
          onSayHello: sayHello,
          onInteract: interact,
          onToggleSleep: toggleSleep,
          onHide: hidePet,
          onShow: showPet,
          "onUpdate:ttsKeyInput": onTtsKeyInput
        }, null, 8, ["settings", "provider-options", "model-options", "tts-draft", "tts-key-input", "tts-has-key", "voice-hint", "tts-hint", "saving", "busy", "sleeping"])) : (openBlock(), createBlock(_sfc_main$1, {
          key: 3,
          settings: settings.value,
          downloading: downloading.value,
          progress: progress.value,
          "asset-hint": assetHint.value,
          "core-count": coreCount.value,
          "available-count": availableCount.value,
          "total-count": totalCount.value,
          "missing-count": missingCount.value,
          "progress-percent": progressPercent.value,
          groups: animationGroups.value,
          "asset-sources": assetSources,
          "data-dir": dataDir.value,
          busy: busy.value,
          onDownload: downloadAssets,
          onCancel: cancelDownload,
          onSave: save,
          onToggleAnimation: toggleAnimation,
          onReset: reset,
          onHide: hidePet
        }, null, 8, ["settings", "downloading", "progress", "asset-hint", "core-count", "available-count", "total-count", "missing-count", "progress-percent", "groups", "data-dir", "busy"])),
        createElementVNode("div", _hoisted_13, [
          createElementVNode("button", {
            class: "sp-btn primary",
            disabled: saving.value,
            onClick: save
          }, toDisplayString(saving.value ? "保存中…" : "保存设置"), 9, _hoisted_14)
        ])
      ]);
    };
  }
});
const app = createApp(_sfc_main);
if (window.AicodeUI) app.use(window.AicodeUI);
app.mount("#app");
