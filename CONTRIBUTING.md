# 贡献指南 · Contributing

感谢参与 biliHoyoFairy。源码是 TypeScript 多模块（`src/`），由 esbuild 打包为单文件用户脚本；构建产物只存在于 CI 与 `release` 分支，不提交到源码仓库。

第一次改代码？先读 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)，里面有模块地图、分层依赖、注入 seam 和「想改 X 去哪」的速查。

## 报告问题

提交前请先搜索是否已有相同 Issue。新建时请使用对应模板，并尽量提供：

- 页面类型：首页 / 热门 / 排行榜 / 搜索 / 播放页 / 动态 / 评论区
- 复现步骤（越具体越好）
- 期望行为与实际行为
- 控制台日志：F12 打开后筛选 `[biliHoyoFairy]`；开启面板里的「调试模式」可逐卡打印拦截/放行原因
- 环境：浏览器与版本、Tampermonkey 版本、脚本 `@version`

## 提交代码

```text
Fork -> 新建分支(feat/xxx 或 fix/xxx) -> 改 src/ -> 本地校验 -> 浏览器自测 -> 提 PR
```

### 本地开发

1. 克隆 fork：`git clone git@github.com:<you>/biliHoyoFairy.git`，然后 `npm ci`（CI 使用 Node 20）。
2. 只改 `src/`、`tests/`、`docs/` 等源码与文档；不要手改 `dist/main.js`，它是构建产物且不进入 Git。
3. 本地跑与 CI 相同的检查：

   ```bash
   npm run check:no-emoji
   npm run typecheck
   npm run lint
   npm test
   npm run check:version
   npm run build
   ```

4. 需要浏览器实测时，运行 `npm run build` 生成 `dist/main.js`，在 Tampermonkey 中新建脚本并粘贴内容；或者用「从 URL 安装」安装 `release` 分支的版本。实测清单见 [docs/review/SMOKE-TEST.md](docs/review/SMOKE-TEST.md)。

### 合并要求

- PR 必须通过 `CI / verify` 检查（无 emoji、类型检查、lint、测试、版本一致性、构建）。
- 仓库不要求人工批准；检查通过即可合并。发现问题的 Review 会直接留言说明。
- 普通功能 PR 不修改版本号，版本由发布 PR 统一提升，避免每个 PR 都制造冲突。
- 合并到 `main` 不会立即发布；只有推送 `vX.Y.Z` tag 才会更新用户安装的脚本。

### 代码约定

- 源码 TypeScript 模块化；核心与纯逻辑层保持强类型，不使用 `@ts-nocheck` / `@ts-ignore`。`any` 仅用于 B 站任意形状的 JSON。
- 无外部运行时依赖；产物始终是单文件，不引入 CDN 或远程加载。
- 新增本地过滤维度：往 `match/engine.ts` 的 `SYNC_DIMS` 加一条；新增联网维度：往 `API_DIMS` 加一条，并且必须默认关闭、带缓存、走 `api.ts` 限速。
- 新增 feed 接口端点：改 `net.ts` 的 `FEED_HOOKS`，并在 `tests/fixtures/` 放一份裁剪、脱敏的响应样本。
- 所有 B 站 DOM 选择器放在 `selectors.ts`，不要内联到业务代码。
- 规则列表增删统一走 `rules.ts`，它会批量存盘并发出规则变更事件；直接改 `CONFIG.block.*` 会让编译好的匹配器过期。
- 配置字段同时加到 `AppConfig` 与 `DEFAULT_CONFIG`。纯新增字段不需要迁移；只有需要改写旧值时才升 `SCHEMA_VERSION`。
- 不要改 `STORE_KEY`（`bfb_config_v2`），否则会孤立老用户的本地配置。
- 导入配置必须经过 `sanitizeConfigInput`；账号写操作必须二次确认并提供撤销路径。
- 注释解释「为什么」，不复述「做了什么」。产品文档与代码注释使用中文。
- 仓库文本中不允许出现 emoji；需要图标时使用内联 SVG。测试里必须使用 emoji 时写成 Unicode 转义。
- 新 UI 需要覆盖深色主题（`prefers-color-scheme: dark`），正文对比度达到 WCAG AA（至少 4.5:1）。

### 版本与发布

版本号有三个来源，必须一致：

- `src/meta.js` 的 `export const version = 'x.y.z';`
- `package.json` 的 `version`
- `package-lock.json` 的根版本

发布流程：

1. 从 `main` 建发布分支，运行 `npm run version -- 0.2.0` 同步版本号。
2. 更新 `CHANGELOG.md`，提交发布 PR。
3. 检查通过后合并，在 `main` 上打 tag：`git tag v0.2.0 && git push origin v0.2.0`。
4. `Release` 工作流会重新校验、构建，把 `main.js` 与生成的 `README.md` 推到 `release` 分支，并用同一份内容创建 GitHub Release 正文。

详细步骤与故障处理见 [docs/RELEASE.md](docs/RELEASE.md)。

## 社区规则

对事不对人，保持友善。引战、人身攻击的 Issue 或 PR 会被关闭。仓库不设 `CODE_OF_CONDUCT.md`，不要求人工批准，也不启用 Dependabot。
