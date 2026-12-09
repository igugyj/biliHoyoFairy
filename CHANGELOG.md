# 更新日志

本项目遵循语义化版本。当前版本从 `0.1.0` 开始；更早的 `0.0.x` 记录保留在 Git 历史中。

## [0.2.0] - 2026-12-09

### 过滤

- UP 主黑名单与白名单名称支持 `/正则/`：普通名仍为精确匹配，正则行按正则匹配；命中原因、规则体检与「删规则」保持可用。
- 名单批量处理支持整行 `/正则/` 与 `up:/正则/`，不会被空格或逗号拆断；订阅文本也可通过 `up:/正则/` 下发 UP 名正则规则。

### 文档

- 面板提示、规则语法速查、README 与冒烟清单补充 UP 主名正则说明。
- README 预览改为可折叠，并更新致谢列表。

## [0.1.1] - 2026-11-29

### 设置面板

- 左上角品牌标记改用内嵌的 B 站官方 favicon 单色遮罩，跟随主题文字色，不使用主题背景色，也无外部请求。

### 修复

- 暗黑模式下内容区标题（如「评论」）曾被 B 站全局 `h2` 颜色染黑，现已显式使用主题文字色。

### 发布

- Release 正文改为从 `CHANGELOG.md` 抽取对应版本内容，并拼上 `.github/release-template.md` 的「安装与更新」段；同一份内容也作为 `release` 分支的 `README.md`。

## [0.1.0] - 2026-11-29

新仓库与首个正式版本。过滤行为保持兼容，主要变化在构建、发布、设置界面与文档。

### 迁移

- 仓库迁移到 `https://github.com/igugyj/biliHoyoFairy`，`@namespace`、`@updateURL`、`@downloadURL` 全部指向新仓库。
- 旧版不会自动更新到新版，旧配置需要导出后在新版中导入。步骤见 `docs/MIGRATION.md`。
- 存储键 `bfb_config_v2`、`bfb_stats_v1`、`bfb_subs_v1` 与配置结构保持兼容。
- 旧配置中的 `rightClickBlock` 字段会被导入清洗丢弃，不影响其它规则。

### 移除

- 移除卡片与播放页 UP 的右键菜单。快捷「拉黑 / 不看这个」仍保留在悬停浮层中。
- 移除 `AppConfig.rightClickBlock` 与相关选择器、事件监听和样式。

### 过滤与角标

- 新增「不过滤搜索页」开关（默认开启）：豁免 `search.bilibili.com` 的搜索结果，网络拦截与 DOM 兜底同时生效；切换后刷新搜索页才会重新过滤已加载的结果。
- 简洁模式开启后角标只显示拦截数量，并静默全部 toast。

### 设置面板

- 改为居中浮窗，带遮罩与固定侧栏导航。
- 分组调整为：基础、过滤、评论、白名单、订阅与名单、工具、关于。
- 新增跨分组设置搜索，按已渲染文本过滤设置块并显示分组命中数。
- 新增「关于」分组，包含版本、仓库、数据说明与旧版迁移步骤。
- 统一设计令牌与组件样式，补齐浅色与深色主题。
- 新增内联 SVG 图标，移除界面中的 emoji。
- 保留打开/关闭、Esc 关闭、焦点归还、重渲保持分组与搜索词等交互。

### 构建与发布

- 构建产物改为 `dist/main.js`，仓库不再提交构建产物。
- 更新 `scripts/build.mjs`，新增 `scripts/check-no-emoji.mjs`、`scripts/check-version.mjs`、`scripts/version.mjs`。
- 新增可复用 `verify.yml`、PR 检查 `ci.yml`、tag 发布 `release.yml`。
- 推送 `vX.Y.Z` tag 后，工作流校验版本、构建并更新 `release` 分支的 `main.js`，同时创建 GitHub Release。
- 普通 PR 不再要求修改版本号；发布 PR 统一同步 `src/meta.js`、`package.json` 与 `package-lock.json` 根版本。
- 新增 `package-lock.json`，CI 使用 `npm ci`。

### 测试与文档

- 新增 happy-dom 面板测试，覆盖打开/关闭、分组导航、全局搜索、关于页与重渲。
- 新增旧版配置兼容测试与 `tests/fixtures/config-v0.0.8.json`。
- 重写 README、CONTRIBUTING、ARCHITECTURE，新增 UI、RELEASE、MIGRATION 文档。
- 重写冒烟清单，移除右键菜单相关步骤。
- 全仓库文本禁止 emoji；测试需要时使用 Unicode 转义。
