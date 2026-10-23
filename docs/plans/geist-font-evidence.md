# Geist 字体度量与交付证据

测量日期为 2026-10-19，实施对应 [Geist 规格](../specs/geist-alignment.md) T1/T3/A6。
本记录区分字体事实、交付边界与实际宿主验收。

## 来源与子集

[npm registry](https://registry.npmjs.org/geist) 记录 `geist@1.7.2` 于 2026-06-01 发布，满足至少两周要求。
1.8.1 于 2026-10-16 发布，本轮不采用。两个版本都包含 Sans 与 Mono 的可变 WOFF2，字重轴为 100–900。
原型核对 tarball 的 SHA-1、SHA-512 integrity，并保留文件摘要；字体授权为 SIL OFL 1.1，原始授权文件随包保留。

| 1.7.2 子集 | 文件字节数 | SHA-256 |
| --- | --- | --- |
| Sans Latin | 31,888 | `7e3ca49872a47f2f150ca90cc024fc9b0ec04ade959a5cefe95cd2e86cdb4cde` |
| Sans Latin Extended | 22,852 | `bdfa9238fe6cd9d52f8de1ee3c0b91ea89b2d252554a63d95419bf2628cce257` |
| Mono Latin | 34,032 | `a20215fb2be995bf5cc7ad68017362d6818fbee8c40cd1a54f97faf9c3f5cc4d` |
| Mono Latin Extended | 19,904 | `0534d6669e0871a8e7277f299389acdd93836144a1f64a3879cc606a7b7f3893` |

合计 108,676 字节，这是文件大小，不是传输耗时。原始 Sans、Mono 分别为 69,652、71,368 字节。
子集使用 FontTools 4.67.0、Brotli 1.2.0，保留可变字重、布局特性与名字记录；不支持子集化的 `meta` 表被移除。
Latin 包括 Latin-1 和选定标点等字符；Latin Extended 排除与 Latin 重叠的字符。
两者不覆盖源字体的全部 Cyrillic、Greek 与符号，不能宣称与完整源字体字符覆盖相同。

## 度量与数字特性

两族 units-per-em 均为 1000，hhea ascent 为 1005、descent 为 -295、line gap 为 0。
OS/2 的 typographic metrics 与 hhea 相同，并启用 USE_TYPO_METRICS。

| 字重 | Sans x 高 | Mono x 高 | Mono 修正 |
| --- | --- | --- | --- |
| 400 | 0.530em | 0.530em | 100% |
| 600 | 0.534em | 0.534em | 100% |
| 700 | 0.536em | 0.536em | 100% |

FontTools 特性表、HarfBuzz 0.56.3 shaping 和 Chromium 153.0.8010.12 的原型渲染结果一致。
Sans 支持 `tnum`，`tabular-nums` 的十个数字宽度相同；不含 `zero` 特性，`slashed-zero` 不改变字形。
Mono 的数字本来就是等宽，零字形本来带斜线，没有需要切换的 `tnum` 或 `zero` 特性。
原型四个字体请求均为 HTTP 200，四个 face 均加载成功，无请求或页面错误。

## 后备字体

设目标与后备在字重 400 下的 x 高比值为 `s`。`size-adjust` 为 `100*s`；其余覆盖值分别为
`100*(target ascent / UPM)/s`、`100*abs(target descent / UPM)/s`、`100*(target line gap / UPM)/s`。
必须除以 `s`，因为 size-adjust 同时缩放覆盖后的度量，参见 [CSS Fonts](https://www.w3.org/TR/css-fonts-5/#descdef-font-face-size-adjust)。

| 实际测量字面 | size-adjust | ascent-override | descent-override | line-gap-override |
| --- | --- | --- | --- | --- |
| Arial / Arial Bold | 102.207156% | 98.329710% | 28.862950% | 0% |
| Menlo Regular | 96.914286% | 103.699882% | 30.439269% | 0% |
| Roboto Regular | 100.317930% | 100.181493% | 29.406508% | 0% |
| Segoe UI 5.32 webface | 106% | 94.811321% | 27.830189% | 0% |

Arial、Menlo 来自本机字体；Roboto 同时核对本机与固定提交的 Google Fonts 源文件。
Segoe 使用 [Microsoft CDN 的字体](https://c.s-microsoft.com/static/fonts/segoe-ui/west-european/normal/latest.woff2) 作测量，
SHA-256 为 `4f7f4afe26e71fa9ca1dac4a43b557a554a46f53251d849f07ed08a04829d74b`，UPM 2048、x 高 1024。
这个 webface 不是所有 Windows 安装版本的证据；文件仅用于测量，不随 TeaCSS 分发。

SF Pro 与 SF Mono 的本机文件度量已记录，但原始文件的轴与光学尺寸不能唯一确定浏览器 `system-ui` 的实际实例，
因此不为通用 `system-ui` 生成一个伪精确的覆盖值。实现采用可明确命名的 Arial、Arial Bold 与 Menlo 后备。
每组覆盖值属于对应字面，不能把同组数字套到任意 local 字体列表上。
这些值对齐 x 高与垂直度量，不保证字符串宽度一致或完全消除布局偏移，也不声称每个字重都精确相同。

## 交付边界

两个独立方案经交叉评审后，选择独立资源交付，保留无目标输出的自包含能力。
Standard 拥有字体、授权、度量与按需 preflight；Runtime 的内部资源识别模块不依赖 Standard。
Standard 先输出合法的 `data:font/woff2`，私有 MIME 参数携带版本及内容摘要；宿主只处理带标记且摘要、WOFF2 签名有效的资源。
这项校验验证内容完整性，不是发布者身份认证。普通 authored data URL 保持不变。

Vite/Astro 使用原生资源生命周期，Rsbuild 在最终 hash 前处理，PostCSS 根据输出目标写资源，CLI 根据输出路径写资源。
Bun 的原生 CSS loader 会内嵌字体；实现于 hash 计算前使用确定的相对字体路径，在构建完成时只复制资源文件。
Bun 的字体 sidecar 不出现在 `BuildOutput.outputs` 清单中；Rsbuild 内存开发样式保留 data URL。
Vite 支持由内容选择输出目录的命名函数；若命名与相对资源路径循环依赖、再次发射仍不能稳定，则明确报错。
任何宿主都不得在最终 hash 或 source map 生成后改写 CSS 字节。
CLI stdout、没有输出目标的 PostCSS/Bun 保留有效 data URL。

默认 reset 的正文和 code 需要 Sans 与 Mono。仅 Sans 的按需用例应明确关闭 reset，不能删掉 reset 的 Mono 需求来满足测试。
覆盖字体变量仍保留 Geist 声明，不提供关闭开关。外部 WOFF2 允许浏览器按实际字符加载 unicode-range 子集。

独立字体工作树和整合后的根工作树均通过六宿主构建检查，以及 Chromium、Firefox、WebKit 的 21 个宿主/内嵌组合。
每个文件输出先只请求 Sans Latin，随后显式加载 Sans Extended、Mono Latin、Mono Extended，四份响应摘要匹配且无错误或重复请求。
根工作树还核对了实际 0.8.5 tarball 的四份字体与 OFL 摘要，以及 Next 示例最终 CSS 的四份字体资源。
完整验收记录见[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/geist-alignment.md)。
