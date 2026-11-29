# 架构说明 · ARCHITECTURE

给维护者与二次开发者看的地图：项目怎么组织、数据怎么流、想改某功能该去哪个文件、怎么加新能力。

用户向的安装与功能说明在 [README](../README.md)，贡献流程在 [CONTRIBUTING](../CONTRIBUTING.md)，面板设计在 [UI](UI.md)，发布流程在 [RELEASE](RELEASE.md)。

## 1. 一句话与构建链路

biliHoyoFairy 是一个净化 B 站推荐流的油猴脚本。源码是 TypeScript 多模块（`src/`），由 esbuild 打包成单文件用户脚本。

```text
src/main.ts
   -> esbuild bundle（scripts/build.mjs）
   -> dist/main.js（本地构建，Git 忽略）
   -> GitHub Actions 在 tag 上构建
   -> release 分支的 main.js（用户安装与自动更新）
```

仓库不提交构建产物。`src/meta.js` 是 UserScript 头部与版本号的唯一来源；`scripts/build.mjs` 把 banner 原样前置到产物。用户脚本的 `@updateURL` 与 `@downloadURL` 指向：

```text
https://raw.githubusercontent.com/igugyj/biliHoyoFairy/release/main.js
```

**两层过滤模型**：

1. **拦截层（主）**：`document-start` 时 hook `fetch` / `XHR`，在 B 站读取推荐 JSON 之前把命中规则的项从数组里删掉。页面只渲染保留项，没有遮罩、留白，也不重发请求。
2. **DOM 兜底层（薄）**：`MutationObserver` 处理拦截层覆盖不到的部分：首屏 SSR、需要联网取数的进阶维度、评论区。命中后通过 `hide.ts` 安全隐藏。观察器在 `document-start` 就装好，避免首屏卡片先闪一下再消失。
3. **同一套规则**：两层共用 `match/engine.ts` 的维度注册表与判定函数，数据源不同、判定一致。
4. **一键拉黑**：调官方 `relation/modify` 写账号黑名单，刷新后不再被推荐。

## 2. 目录结构

```text
src/
├─ main.ts              入口 bootstrap：装 hook、接线 seam、启动扫描（只装配，无业务逻辑）
├─ meta.js              UserScript 头部与 @version 单一来源
│
├─ 基础与纯逻辑
├─ constants.ts         存储键 / DOM 标记 / 风控码 / 内置名单
├─ util.ts              getCookie / parseDuration / parseCount / escapeHtml 等纯工具
├─ page.ts              页面类型识别、视频卡选择器、网格格子定位
├─ selectors.ts         B 站 DOM 选择器登记表（唯一来源）
├─ events.ts            规则变更事件 seam
├─ presets.ts           预置规则库数据
├─ shadow.ts            开放 shadowRoot 注册表
├─ gm.ts                GM_xmlhttpRequest 的唯一出口
├─ batch.ts             名单批量解析
├─ hide.ts              隐藏 / 恢复元素的唯一入口
│
├─ 配置、状态与数据
├─ config.ts            AppConfig、CONFIG 单例、存取、合并、导入导出、备份、跨标签页同步
├─ logging.ts           log / logErr / safe 错误边界
├─ health.ts            运行自检计数器与报告
├─ stats.ts             拦截计数、环形屏蔽记录、统计回调
├─ cardinfo.ts          DOM 与接口数据归一成 CardInfo
├─ hotsearch.ts         热搜词屏蔽
├─ api.ts               接口层：风控熔断、限速并发队列、视频详情/标签/卡片
├─ blacklist.ts         单条与批量拉黑、撤销、风控退避
├─ rulehealth.ts        规则体检：命中统计、死规则、停用规则
├─ rules.ts             规则增删统一入口（批量存盘 + 发事件）
│
├─ 过滤与扫描
├─ match/normalize.ts   文本归一、规则行编译、作用域关键词、简繁归一
├─ match/engine.ts      匹配引擎：维度注册表 SYNC_DIMS / API_DIMS
├─ match/t2s.ts         繁简对照表
├─ net.ts               拦截层：FEED_HOOKS、NET 管线、fetch/XHR 钩子
├─ dom.ts               DOM 兜底层：扫描、隐藏、审查标记、按需联网评估
├─ scanner.ts           扫描调度：document-start 观察器、分阶段合批
├─ comments.ts          评论区过滤：纯判定 + 折叠/隐藏
├─ subscriptions/parse.ts    订阅文本解析
├─ subscriptions/store.ts    订阅缓存与规则汇总
├─ subscriptions/refresh.ts  订阅刷新（联网 -> 解析 -> 写缓存 -> 发事件）
│
└─ UI
   ├─ ui/toast.ts       角标 updateBadge 与轻提示 toast
   ├─ ui/confirm.ts     样式化确认 / 输入弹窗
   ├─ ui/hooks.ts       UI 回调注入桥
   ├─ ui/icons.ts       内联 SVG 图标
   ├─ ui/listfilter.ts  名单搜索判定（纯函数）
   ├─ ui/field.ts       门面 -> ui/field/{types,models,list,controls}.ts
   ├─ ui/menu.ts        门面 -> ui/menu/{locate,hover,shared}.ts（仅悬停快捷操作）
   ├─ ui/panel.styles.ts 设计令牌与全部面板/角标/弹窗样式
   └─ ui/panel/
      ├─ index.ts       面板外壳：居中浮窗、侧栏分组、全局搜索、分区注册表
      ├─ ctx.ts         分区契约 PanelSection / PanelCtx
      └─ sections/*.ts  各分组内容，按 SECTIONS 数组顺序渲染
```

## 3. 依赖方向

整体原则：**低层模块不 import UI**。需要回调 UI 时走 `events.ts`、`ui/hooks.ts`、`stats.setStatsListener` 等注入 seam，由 `main.ts` 在启动时接线。

大致分层如下，越往下越接近叶子：

```text
main.ts                       装配与启动
  ├─ ui/panel/index.ts        面板外壳
  │    └─ sections/*.ts      分区内容（只依赖 ctx 与更低层）
  ├─ ui/menu, ui/toast        悬停浮层、角标、提示
  ├─ scanner, dom, comments   DOM 扫描与评论
  ├─ net, match/engine        网络拦截与匹配引擎
  ├─ config, stats, api, blacklist, subscriptions
  └─ constants, util, selectors, page, events, shadow, gm, hide, ...
```

几条硬约束：

- 分区之间不互相 import，也不 import `ui/panel/index.ts`；需要整面板重渲时调 `ctx.rerender()`。
- 低层模块不 import 面板；需要打开或刷新面板时用 `ui/hooks.ts`。
- `rules.ts` 之外的代码不要直接改规则数组；规则变更必须经过 `rules.ts` 以触发存盘与重扫。
- 搜索页豁免统一走 `page.ts` 的 `searchPageExempt(CONFIG.skipSearchPage)`；网络层与 DOM 层不得各写一份域名判断，否则两层会对同一页做出相反结论。
- `tsc --noEmit` 是依赖关系的安全网：抽模块时漏 import 会在编译期报错。

## 4. 注入 seam

| seam | 定义处 | 谁注册 | 作用 |
| --- | --- | --- | --- |
| `setRulesChangedHandler` / `emitRulesChanged` | `events.ts` | `main.ts` -> `rescanAfterRuleChange` | `rules` / `subscriptions` 改完配置只发事件，由 DOM 层重建规则并重扫，避免 `dom` 与 `rules` 循环依赖 |
| `setStatsListener` | `stats.ts` | `main.ts` -> 更新角标、刷新面板 | 命中记账后回调 UI，`stats` 不依赖 UI |
| `setPanelHooks` | `ui/hooks.ts` | `main.ts` -> 面板的 `openPanel` / `refreshPanelIfOpen` | 角标点击、放行等低层动作能打开或刷新面板 |
| `configureFuzzy` / `configureTradNorm` | `match/normalize.ts` | `match/engine.ts` | 把配置开关注入纯归一函数，保持 normalize 为叶子 |
| `configureCardDetect` | `cardinfo.ts` | `main.ts` | 把广告/直播开关注入卡片抽取，避免 `cardinfo` 依赖 config |
| `setShadowRootHandler` | `shadow.ts` | `scanner.ts` | 新 shadowRoot 出现时触发增量扫描 |

## 5. 扩展 Cookbook

### 加一个本地过滤维度

改 `match/engine.ts` 的 `SYNC_DIMS`，加入 `{ match: (info: CardInfo) => 命中原因 | null }`。`matchRule` 会按顺序短路调用，这一处加完即在拦截层与 DOM 层同时生效。

### 加一个需要联网的过滤维度

改 `match/engine.ts` 的 `API_DIMS`：`{ source, needs, active, match }`。`needs` 指明依赖哪个接口，`active()` 决定是否真的去拉取。必须默认关闭、复用 `api.ts` 的缓存与限速，并在面板里说明它需要「精确过滤」。

### 加一个预置规则

改 `presets.ts` 的 `PRESET_LIBRARY`，加一条 `{ cat, name, desc, rules: { 维度: [...] } }`。面板「工具 -> 预置规则库」会自动出现。

### 加一个订阅可携带的维度

改 `subscriptions/parse.ts` 的 `SUB_DIMS` 与文本前缀表。`store.collectSubRules` 与解析会自动跟进。

### 加一个 feed 接口端点

改 `net.ts` 的 `FEED_HOOKS`，加一条 `{ re: URL 正则, get: (data) => 可过滤数组 }`，并在 `tests/fixtures/` 放一份裁剪、脱敏的响应样本。`tests/net.test.ts` 是 fixture 契约测试。

### 加一个配置项

改 `config.ts`：`DEFAULT_CONFIG` 加默认值，`AppConfig` 加字段。旧存档由 `deepMerge` 自动补默认，纯新增字段不需要迁移，也不用升 `SCHEMA_VERSION`。面板控件用 `ui/field.bindControl` 绑定。

高频后台数据（`blockedCount`、`ruleStats`、`uidNames`）加进 `STATS_FIELDS`，走独立存储键，避免每次计数自增都重写全部规则。

只有当旧存档必须被改写时才升 `constants.SCHEMA_VERSION`，并在 `config.MIGRATIONS` 里加一步迁移。

### 加一个面板分区

在 `ui/panel/sections/` 新建文件，导出 `{ tab, render(host, ctx) }`，再注册到 `ui/panel/index.ts` 的 `SECTIONS` 数组。数组顺序即面板内显示顺序。

`tab` 必须是 `PANEL_GROUPS` 中已有的分组 id：

```text
base    基础        常规开关与卡片类型过滤
filter  过滤        视频黑名单、数值阈值与精确过滤
comment 评论        评论区过滤与评论名单
allow   白名单      命中白名单的内容永不隐藏
lists   订阅与名单  规则订阅、名单批量处理与批量拉黑
tools   工具        预置库、导入导出、备份、自检与屏蔽记录
about   关于        版本、仓库、数据与迁移说明
```

分区只能 import `ctx.ts` 与更低层模块，不要 import `index.ts` 或别的分区。需要整面板重渲时用 `ctx.rerender()`；需要「面板打开时刷新」时用 `ui/hooks.refreshPanelIfOpen`。

### 加一个 B 站 DOM 选择器

一律加到 `selectors.ts`，业务模块从那里 import。多个候选选择器有优先级时，必须逐个 `querySelector` / `closest` 循环，不能 join 成一条：

- `querySelector('a, b')` 返回文档序第一个，不是列表优先级第一个。
- `closest('a, b')` 返回最近的祖先，不是优先级最高的选择器。

`CELL_CONTAINERS` 就是由外到内逐个尝试，避免隐藏内层卡片后外层网格项仍然占位。

## 6. 「我要改 X，去哪」速查

| 想改的东西 | 去这里 |
| --- | --- |
| 某条规则怎么判命中 | `match/engine.ts`（`SYNC_DIMS` / `API_DIMS`）；文本匹配在 `match/normalize.ts` |
| 拦截哪些接口或页面 | `net.ts`（`FEED_HOOKS`） |
| 卡片信息怎么抽取 | `cardinfo.ts` |
| 默认配置与配置结构 | `config.ts` |
| 设置面板外观与交互 | `ui/panel/index.ts`、`ui/panel/sections/*.ts`、`ui/panel.styles.ts` |
| 面板分组与搜索 | `ui/panel/index.ts` |
| B 站 DOM 选择器 | `selectors.ts` |
| 脚本是否失效 | `health.ts`（面板「工具 -> 运行自检」与控制台告警） |
| 悬停快捷操作 | `ui/menu/` |
| 一键与批量拉黑 | `blacklist.ts`（接口层在 `api.ts`） |
| 评论区过滤 | `comments.ts` |
| 风控与限速 | `api.ts`（`riskGuard`、队列） |
| 预置词库 | `presets.ts` |
| 订阅格式与刷新 | `subscriptions/{parse,store,refresh}.ts` |
| 角标与提示文案 | `ui/toast.ts` |
| 启动顺序与事件接线 | `main.ts` |
| 什么时候扫描 | `scanner.ts`（策略 `createScanScheduler` 可单测） |
| 规则原因串与反查 | `match/engine.ts` 的 `ruleKeyOf` / `locateRule` |
| 哪条规则过宽或从未命中 | `rulehealth.ts` |
| 名单搜索 | `ui/listfilter.ts`（判定）+ `ui/field/`（渲染） |

## 7. 测试

```bash
npm test                 # vitest，默认 node 环境
npm run test:watch       # 监听模式
npx vitest run tests/net.test.ts
npx vitest run tests/panel.test.ts
```

- 纯逻辑用 Node 环境测试，`tests/setup.ts` 提供 `GM_*` 与 `location` 桩。
- UI 外壳与 DOM 交互用 happy-dom；文件顶部写 `// @vitest-environment happy-dom`。`tests/panel.test.ts` 覆盖面板打开/关闭、分组导航、全局搜索与分区渲染。
- 选择器与 DOM 逻辑的轻量替身见 `tests/helpers/dom.ts`，支持标签、类、id、属性、后代与逗号选择器，不支持伪类、子代与兄弟选择器。
- 新增 `FEED_HOOKS` 必须同时加 fixture，否则 `tests/net.test.ts` 无法发现 B 站响应结构变化。
- `npm test` 使用 `--passWithNoTests`，绿色本身不证明覆盖充分。

## 8. 构建与发布

```bash
npm ci
npm run check:no-emoji
npm run typecheck
npm run lint
npm test
npm run check:version
npm run build        # -> dist/main.js
npm run dev          # watch 构建
```

- 构建只在 GitHub Actions 或本地临时目录进行；`dist/`、`main.js` 与旧的根产物都在 `.gitignore` 中。
- PR 的必需检查是 `CI / verify`：无 emoji、类型检查、lint、测试、版本一致性、构建。
- 推送 `vX.Y.Z` tag 触发 `Release`：复用 `verify`，校验 tag 与 `src/meta.js` 一致，把 `dist/main.js` 作为 `main.js` 提交到 `release` 分支，并创建 GitHub Release。
- `release` 分支只保存 `main.js`，用普通提交更新，不 force push。
- 普通 PR 不升版本；发布 PR 用 `npm run version -- x.y.z` 同步 `src/meta.js` 与 `package.json`，并更新 `CHANGELOG.md`。

## 9. 不变量与红线

- 不要改 `constants.ts` 的 `STORE_KEY`（`bfb_config_v2`），否则会孤立老用户的本地配置。
- 配置存盘一律走 `saveConfig()`；直接 `GM_setValue` 会绕过三方合并、防抖、备份与跨标签页同步。
- 导入配置必须经过 `sanitizeConfigInput`；不要在 `loadConfig` 里调用它，默认值会清掉已缓存订阅与 UID 名称。
- 产物始终是单文件，不引入运行时依赖、CDN 或远程代码。
- `@connect` 只声明已知域（B 站与常见 CDN），不允许 `*`。
- 新增联网维度必须默认关闭、缓存、限速；批量拉黑必须可停止、限速，并在风控响应时退避。
- 账号写操作必须二次确认，并提供撤销路径。确认弹窗统一用 `confirmModal`，不要用原生 `confirm()`。
- 缓存与存档必须有界：API 缓存用 `capMapSet` 限容，`CONFIG.uidNames` 软上限 5000。
- 自有 UI 配色集中在 `ui/panel.styles.ts`；新增界面必须覆盖深色主题，正文对比度达到 WCAG AA（至少 4.5:1）。
- 仓库文本不允许 emoji；图标使用内联 SVG。测试需要 emoji 时写 Unicode 转义。
- `@ts-nocheck` / `@ts-ignore` 是 lint 错误；`any` 仅用于 B 站任意形状的 JSON。
- 第三方致谢集中在 README，不散落在代码注释里。
