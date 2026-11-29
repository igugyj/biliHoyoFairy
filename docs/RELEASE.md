# 发布流程 · RELEASE

发布由 Git tag 触发，不依赖手工上传文件。用户安装与自动更新都指向 `release` 分支的 `main.js`。

## 1. 版本号

版本号有三个来源，必须完全一致：

- `src/meta.js` 的 `export const version = 'x.y.z';`
- `package.json` 的 `version`
- `package-lock.json` 的根版本（`version` 与 `packages[""].version`）

`src/meta.js` 是 Tampermonkey 读取的版本号。`scripts/check-version.mjs` 会在 CI 中校验三者一致；在 tag 构建时还会校验 tag 去掉前缀 `v` 后与源码版本一致。

普通 PR 不修改版本号。发版时单独提交发布 PR，避免每个功能 PR 都制造版本冲突。

## 2. 发布 PR

1. 从最新的 `main` 建分支，例如 `release/0.2.0`。
2. 同步版本号：

   ```bash
   npm run version -- 0.2.0
   ```

   该命令会同时改写 `src/meta.js`、`package.json` 与 `package-lock.json` 的根版本。

3. 更新 `CHANGELOG.md`，写清用户可见变化、升级注意事项与不兼容变更。
4. 本地跑完整检查：

   ```bash
   npm ci
   npm run check:no-emoji
   npm run typecheck
   npm run lint
   npm test
   npm run check:version
   npm run build
   ```

5. 提交并推送发布 PR。检查通过后合并到 `main`。仓库不要求人工批准。

## 3. 打 tag

在 `main` 的最新提交上打 tag 并推送：

```bash
git checkout main
git pull
git tag v0.2.0
git push origin v0.2.0
```

tag 必须与 `src/meta.js` 的版本一致。不一致时 `Release` 工作流会在发布前失败，不会产生半成品。

## 4. 工作流做了什么

### CI

`.github/workflows/ci.yml` 在 PR 与 `main` 推送时调用可复用的 `.github/workflows/verify.yml`。必需检查显示为 `CI / verify`，依次执行：

1. `npm ci`
2. `npm run check:no-emoji`
3. `npm run typecheck`
4. `npm run lint`
5. `npm test`
6. `npm run check:version`
7. `npm run build`

任一步失败即阻止合并。构建产物只在工作流内使用，不提交回源码分支。

### Release

`.github/workflows/release.yml` 在推送 `v*` tag 时触发：

1. 调用 `verify.yml` 完成全部检查并构建 `dist/main.js`。
2. 下载构建产物。
3. 再次校验 tag 与源码版本。
4. 生成发布正文：`scripts/release-notes.mjs` 从 `CHANGELOG.md` 抽取当前版本的段落，拼上 `.github/release-template.md` 的「安装与更新」段（Full Changelog 用 `compare/上一个tag...当前tag`，首次发布退回 `commits/`）；同一份内容既作为 GitHub Release 正文，也作为 release 分支的 `README.md`。
5. 更新 `release` 分支：若分支已存在，先 `fetch` 再检出；否则创建孤儿分支。清空内容后放入 `main.js` 与 `README.md`，提交信息为 `release: vX.Y.Z`，普通 push，不 force push。
6. 创建 GitHub Release，附带 `main.js`，正文使用上一步生成的 README。

`release` 分支只保留 `main.js` 与 `README.md`。不要往该分支提交源码、文档或构建缓存。

## 5. 用户如何更新

`src/meta.js` 中：

```text
@updateURL    https://raw.githubusercontent.com/igugyj/biliHoyoFairy/release/main.js
@downloadURL  https://raw.githubusercontent.com/igugyj/biliHoyoFairy/release/main.js
```

Tampermonkey 会定期检查 `@updateURL`。版本号增加后提示更新；用户确认后从 `@downloadURL` 下载新文件。

旧仓库的脚本不会自动更新到本仓库：`@namespace`、脚本身份与更新地址都已改变。旧用户必须按 [MIGRATION.md](MIGRATION.md) 手动迁移。

## 6. 故障处理

- **tag 与版本不一致**：删除错误 tag 后重新打正确的 tag；不要修改已发布版本的内容再复用同一个 tag。
- **`release` 分支推送失败**：检查工作流的 `contents: write` 权限与分支保护规则。发布工作流使用普通 push，若分支保护禁止机器人推送，需要放行 GitHub Actions。
- **构建成功但用户收不到更新**：确认 `release/main.js` 的 `@version` 已增加，且 `@updateURL` 指向该分支；让 Tampermonkey 手动检查一次更新。
- **需要回滚**：重新发布一个更高的版本，或在 `release` 分支上恢复上一份 `main.js` 并提交。不要 force push 覆盖历史。
- **发布产物需要复现**：在对应 tag 上重新运行 `Release` 工作流，或本地 `npm ci && npm run build`。产物由源码与锁文件决定，不依赖提交过的构建文件。
