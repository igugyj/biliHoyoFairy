# 设置面板设计 · UI

本文描述设置面板的结构、交互契约与视觉规范。实现入口是 `src/ui/panel/index.ts`，样式集中在 `src/ui/panel.styles.ts`。

## 1. 形态

- 居中浮窗，带半透明遮罩；不使用侧边抽屉或整页替换。
- 桌面优先，不做移动端适配。窗口尺寸为 `min(1040px, 94vw) × min(780px, 90vh)`。
- 左侧为固定宽度 222px 的分组导航，右侧为标题栏、搜索框与内容区。
- 打开时把焦点移入面板；点击遮罩、点击关闭按钮或按 `Esc` 关闭。若有确认弹窗打开，`Esc` 先交给弹窗。
- 关闭后把焦点归还给打开前的元素；面板重渲时保持当前分组与搜索词。

## 2. 分组

分组定义在 `ui/panel/index.ts` 的 `PANEL_GROUPS`，数组顺序即导航顺序：

| id | 名称 | 内容 |
| --- | --- | --- |
| `base` | 基础 | 启用拦截、审查模式、悬停按钮、角标、卡片类型、调试模式 |
| `filter` | 过滤 | 黑名单列表、数值阈值、精确过滤、标签类字段 |
| `comment` | 评论 | 评论区过滤开关、判定开关、评论名单 |
| `allow` | 白名单 | 关键词、UP 名、UID |
| `lists` | 订阅与名单 | 规则订阅、名单批量处理、批量拉黑 |
| `tools` | 工具 | 预置库、正则测试器、导入导出、备份、自检、规则体检、屏蔽记录、清空/恢复 |
| `about` | 关于 | 版本、仓库、数据说明、旧版迁移步骤 |

新增分组时同时更新 `PANEL_GROUPS` 与 `docs/ARCHITECTURE.md` 的表格。分区通过 `tab` 字段声明归属，声明了不存在的分组会被跳过，不会让整个面板渲染失败。

## 3. 分区契约

每个分区是一个独立文件，导出：

```ts
export const someSection: PanelSection = {
  tab: 'tools',
  render(host, ctx) {
    // 往 host 里追加 .sec 块
  },
};
```

然后注册到 `ui/panel/index.ts` 的 `SECTIONS` 数组。数组顺序就是同一分组内的显示顺序。

约束：

- 分区只能 import `ctx.ts` 与更低层模块，不能 import `index.ts` 或另一个分区。
- 需要整面板重渲时调用 `ctx.rerender()`；需要刷新「屏蔽记录」时调用 `ctx.refreshStats()`。
- 面板模板里的静态节点用 `q(root, selector)` 取值。取不到说明模板与代码不同步，直接抛错比静默跳过更容易发现。
- 分区渲染必须可重复执行：`renderPanel` 会清空内容并重新调用所有 `render`。
- 动态文本必须经过 `escapeHtml`，不要把用户规则直接拼进 `innerHTML`。

## 4. 全局搜索

顶部搜索框按已渲染 DOM 的文本过滤 `.sec` 块，不维护单独的「设置项索引」：

- 输入关键词后，遍历所有分组的直接子级 `.sec`，按 `textContent` 是否包含关键词决定显示。
- 命中的分组自动展开，侧栏显示命中数量；标题变为「搜索结果」，副标题显示总数。
- 没有匹配时显示「无匹配」。
- 清空搜索后恢复当前分组；点击侧栏分组也会清空搜索。
- 搜索只影响显示，不改变任何配置。

索引会与各分区文案漂移，DOM 是唯一真相，所以不要为搜索另建一份静态索引。

## 5. 视觉规范

样式令牌定义在 `ui/panel.styles.ts` 的 `:root`，深色主题在 `@media (prefers-color-scheme: dark)` 中覆盖。

主要令牌：

```text
--bfb-brand          品牌色（填充底色）
--bfb-brand-strong   品牌色文字强调
--bfb-brand-hover    品牌色填充悬停
--bfb-brand-soft     品牌色浅底
--bfb-on-brand       品牌色底上的文字
--bfb-on-danger      危险色底上的文字
--bfb-on-warning     警告色底上的文字
--bfb-bg             面板内容区背景
--bfb-surface        卡片/输入框背景
--bfb-surface-2      侧栏/次级背景
--bfb-border         边框
--bfb-text           正文
--bfb-muted          次要文字
--bfb-success        成功
--bfb-warning        警告
--bfb-danger         危险
--bfb-radius         大圆角
--bfb-radius-sm      小圆角
--bfb-shadow         浮窗阴影
--bfb-font           字体栈
```

规则：

- 新增界面必须同时检查浅色与深色主题。
- 正文与背景对比度至少 4.5:1；次要文字也不要用低到看不清的灰色。
- 彩色底上的文字一律用 `--bfb-on-brand`、`--bfb-on-danger`、`--bfb-on-warning`，不要写死 `#fff`：品牌色较浅，白字达不到 AA，浅色主题下用深色前景。
- 不使用 emoji。需要图标时使用 `ui/icons.ts` 中的内联 SVG，保持单色并跟随 `currentColor`。
- 左上角品牌标记用 B 站官方 favicon 作内嵌单色遮罩：`currentColor` 跟随主题文字色，不占主题底色、不发外部请求；不要改成彩色位图或远程 URL。
- 标题类元素（`h2` / `h3` / `strong`）必须显式写 `color:var(--bfb-text)`，不能只靠继承：B 站全局 `h2 { color:#000 }` 之类的规则会直接命中，暗黑模式下会把标题染黑。
- 使用第三方图标时必须保留原许可与署名，并放在 README 的致谢区。
- 按钮、输入框、列表块优先复用现有类：`.sec`、`.switch`、`.act`、`.ghost`、`.hint`、`.chip`、`.field`、`.toolbar`、`.numgrid`。
- 不在分区里写内联颜色值；需要新颜色时先加令牌。
- 动画只用于打开/关闭与弹窗出现，时长控制在 200ms 以内，不引入持续动画。

## 6. 可访问性

- 面板根节点使用 `role="dialog"`、`aria-modal="true"`，标题由 `aria-labelledby` 指向。
- 关闭按钮、搜索清除按钮必须有 `aria-label` 或可见文字。
- 导航按钮使用原生 `button`，当前分组设置 `aria-current="page"`。
- 搜索结果显示在 `aria-live="polite"` 的区域。
- 键盘焦点可见；危险操作默认聚焦「取消」。
- 输入框内的键盘事件不冒泡到 B 站全局快捷键。

## 7. 测试

`tests/panel.test.ts` 使用 happy-dom 覆盖：

- 打开后生成遮罩与对话框，导航包含全部分组。
- 点击侧栏切换分组，标题与说明同步更新。
- 全局搜索只显示命中的设置块，并显示分组计数。
- 清空搜索后恢复原分组。
- 关闭按钮收起面板，重新打开保留上次分组。
- 「关于」包含版本与旧版迁移步骤。
- 面板打开时重渲仍保持打开状态。

新增分区时，至少补一条「能渲染出关键控件」的用例。浏览器中的视觉与交互仍需按 [review/SMOKE-TEST.md](review/SMOKE-TEST.md) 手工检查。
