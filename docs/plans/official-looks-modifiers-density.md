---
source-spec: official-looks-modifiers-density
target-version: 0.8.0
status: completed
---

# Official 外观、修饰符与密度实施计划

计划日期：2026-10-09。唯一行为依据为[规格](../specs/official-looks-modifiers-density.md)（下称 spec）。
本计划在 [v07 计划](official-state-looks.md)完成之后执行；全程不发布、不改版本号。

## 1. 规划时基线

- TeaCSS：`master` @ `37e8634d`，根版本 0.7.2。v07 未实现时本计划不能开始：它依赖四个基础外观、
  `look-*` 纪律测试与夹具机制。
- 原型已验证：变量驱动几何与对象体上下文类可编译；`@in-data-*`、`@group-aria-[…]`、`@peer-data-*` 生成预期
  选择器；`@in-open` 不匹配。
- 受影响源码：`commons/accessibility.ts`、`control.ts`、`transition.ts`、`look.ts`；
  `components/` 的 checkbox、radio、toggle、rating、collapse、tree、swap、filter、menu、avatar、otp、
  file-input、breadcrumb、dock、modal、sheet、toast、tooltip、carousel、btn、field、select、tabs、pagination。
- 仓库内引用删除名的位置：README 六处、`standard.md:77`、`upgrading.md:34`、`DensityPage.tsx` 与测试、
  `btn.stories` `field.stories` `tabs` `pagination` `select` 的 compact 样本、accessibility 与各组件样本、
  `acceptance.json`、`check-storybook-sections.mjs`、`officialLearning.test.tsx`、生成物。
- 消费端（发布后迁移）：teasim/astro 14 种修饰符（`join--block` 42、sheet 方向 18、modal 动效 13、
  `focus-ring--inset` 5、`select--customizable` 4、`list-media--*` 8、`carousel-control--*` 6），
  192 处 `@focus-visible` 在 react；react 另有 25 处 `data-checked/unchecked`、50 处 `data-highlighted`。

## 2. 任务

- [x] T0 冻结基线夹具
  - Depends on：v07 完成
  - Acceptance：spec §7 列出的名字在基线上的最小化 CSS 写入 `tests/fixtures/looks-modifiers-baseline.json`；
    八个 `sheet--*` 另存一份，供 `translate:none` 差异白名单比较。
  - Verify：生成脚本两次输出相同。
  - Scope：`tests/fixtures/`、生成脚本。

- [x] T1 规则与纪律测试
  - Depends on：T0
  - Acceptance：外观纪律测试放宽为守卫加目标放行并覆盖 `组件--状态` 名单；新增修饰符纪律测试（spec §4）；
    删除名断言 22 个；先对基线运行，记录基线上会失败的条目作为工作清单。
  - Verify：`bun test scripts/official-look-discipline.test.mjs scripts/official-modifier-discipline.test.mjs`
  - Scope：两个测试文件、白名单。

- [x] T2 焦点外观（W1）
  - Depends on：T1
  - Acceptance：五个 `look-ring*` 注册；七个焦点名删除；`range`、`calendar-day`、`mockup-code-body` 等内部
    引用改为 `look-ring@focus-visible` 组合，输出与夹具相同。
  - Verify：`bun test packages-presets/preset-official`
  - Scope：`accessibility.ts` 及引用组件。

- [x] T3 组件级状态外观与预置触发器删除（W2）
  - Depends on：T1
  - Acceptance：spec §2.2 全部外观注册并在组件内组合原生触发器；§2.3 的 token 删除；`collapse` 的 `data-open`
    一套删除；`swap` 改由 `swap--active` 组合；夹具逐名相同。
  - Verify：`bun test packages-presets/preset-official`
  - Scope：checkbox、radio、toggle、rating、collapse、tree、swap、filter、menu、avatar、otp、file-input、
    breadcrumb、dock、control.ts。
  - Checkpoint：任一组件不等价先核对改写，不改夹具。

- [x] T4 显示切换、动效与 sheet（W3）
  - Depends on：T1
  - Acceptance：`transition-overlay` 注册；`modal`、`sheet` 移出显示切换；`toast-motion`、`tooltip-content--motion`
    改为无触发器；四个 `look-offscreen-*` 注册，八个 `sheet--*` 组合；`modal--motion`、`sheet-motion` 重组；
    夹具相同（sheet 白名单差异仅 `translate-y:0` 变 `translate:none`）。
  - Verify：`bun test packages-presets/preset-official`；T7 的浏览器实测确认 sheet 位移。
  - Scope：modal、sheet、toast、tooltip、transition.ts、look.ts。

- [x] T5 小修饰符删除（W4）
  - Depends on：T1
  - Acceptance：五个小修饰符删除；修饰符纪律测试通过；位置家族白名单完整。
  - Verify：纪律测试。
  - Scope：carousel.ts、toast.ts、白名单。

- [x] T6 `compact` 上下文（W5）
  - Depends on：T1
  - Acceptance：六个控件几何按 spec §5.1 改为变量；`compact` 注册；六个 `--compact` 删除；
    `DensityPage` 与样本改用 `compact`；默认档生成 CSS 的字面值改为 `var()`，不比夹具，比浏览器实测。
  - Verify：T7 的三档高度实测。
  - Scope：control.ts、field.ts、select.ts、tabs.ts、pagination.ts、look.ts 或新 `density.ts`、DensityPage。

- [x] T7 浏览器实测
  - Depends on：T2、T3、T4、T5、T6
  - Acceptance：`check:official-browser` 新增 spec §7 的轮次并三引擎通过；`check:browser` 通过；
    结果与引擎版本写入本文 §4。
  - Verify：各包 `bun run build` 后运行两条命令。
  - Scope：`scripts/check-official-browser.mjs` 新增检查。

- [x] T8 Storybook、README、Skill、升级指南
  - Depends on：T2 至 T6
  - Acceptance：spec §8 全部项；`check-demo-classes`、`audit-story-learning.mjs`、Skill 预算测试通过；
    生成物重新生成。
  - Verify：`bun run verify` 的相应阶段；`storybook-verify` 预览目检紧凑表格、焦点环、modal、toast。
  - Scope：stories、README、skills、docs/guides。

- [x] T9 全量门禁与状态更新
  - Depends on：T7、T8
  - Acceptance：`bun run verify` 退出码 0（从日志确认）；spec §10、本文 §4、提案 Status、三个索引更新。
  - Verify：`bun run verify`（裸命令）。

T2、T3、T4、T5、T6 互不依赖，可并行，分别改不同文件；T3 与 T6 都碰 `control.ts`，T6 后做或同一人做。

## 3. 风险

- 变量驱动几何让默认档 CSS 字面值改变，字节夹具对这六个控件失效；只能靠浏览器实测，T7 是硬门。
- `translate-y:0` 改 `translate:none` 在 sheet 里计算值相同，但若某处依赖 `translate-y` 的单轴覆盖，
  改动会影响；T7 对八个方向逐一实测。
- `toast`、`tooltip` 无触发器化后原生样本必须补 `look-shown@…`，漏补即样本不可见；T8 目检。
- 焦点外观删除影响 `check:official-browser` 现有的焦点检查（`focused.ring`、`outline` 断言），需同步期望值，
  但期望的几何不变。
- Skill `standard.md` 接近单文件上限；外观与 compact 说明只写 `presets.md`。

## 4. 执行记录

2026-10-09，在 v07（`d7d18031`）之后顺序执行，未并行委派：五个工作包都改 `stories/official`
与 Official 测试，分开写会冲突。

- T0：夹具在 `d7d18031` 重新生成（422 个名字）；`tests/baseline.test.ts` 取代 v07 的逐名比较，
  用删除、改变、新增三张注明规格条目的清单。
- T1：`official-look-discipline.test.mjs` 放宽为守卫加目标；新增 `official-modifier-discipline.test.mjs`
  与共享名单 `official-look-names.mjs`。
- T2–T6：见规格 §10 的完成状态与偏差。重组部分（checkbox、radio、toggle、两个 chevron、filter、
  `modal--motion`、`sheet-motion`、四个 block 方向 sheet）逐字节相同。
- T7：新增 `tests/density-browser.ts` 与 `check-official-browser.mjs` 的 `checkDensity`；三引擎通过。
- T8：README（State looks 节、密度段、目录）、Skill（`presets.md`、`standard.md`、`upgrading.md`）、
  升级指南"下一版本"节、基准 `bench/cross-framework.bench.ts`。
- T9：`bun run verify` 退出码 0（12,142 测试），`bun run check:browser` 退出码 0。
