# 12 · 值规则(scale / 负值)

- **优先级**:P2 · **范围**:preset-standard(spacing / handlers / negative)· **依赖**:01(软依赖 #15 theme schema)· **规模**:S–M · **风险**:L
- **来源**:proposal-v0 §值 1、§值 4、§值 6
- **主题依赖**:scale 基数取自 `theme.spacing`。preset 内置默认值,端到端正确性依赖 #15。

## 目标

定义数值如何变成 CSS 值。

- **默认原值,不补单位**:`w:50` → `width:50`。
- **scale 由 rule 启用**:`p:4` → `padding:1rem`(1 步 = `theme.spacing` = `0.25rem`,`n × spacing`)。
- **负值写在值里**:`m:-4` → `margin:-1rem`;**不支持** `-m:4`。
- 多值只能走 `[]`(见 #03),无裸多值。

## 验收标准

- [ ] `w:50` → `width:50`(无 scale 的属性不补单位)。
- [ ] `p:4` → `padding:1rem`、`m:2` → `margin:0.5rem`(启用 scale)。
- [ ] `m:-4` → `margin:-1rem`(负号在值)。
- [ ] `-m:4` 不被支持(无属性侧符号)。
- [ ] scale 基数取自 `theme.spacing`,改 theme 即改输出。
- [ ] `[]` 内 scale 不生效(`m:[4px]` 原样)。
- [ ] 单测:原值、scale、负值、`-m:4` 拒绝 共 4 类。
