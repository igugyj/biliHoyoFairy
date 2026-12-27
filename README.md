# biliHoyoFairy

净化 B 站推荐流的用户脚本。它在推荐数据抵达页面之前就把命中规则的视频删掉，而不是等卡片渲染出来再遮住，因此没有遮罩、留白和闪烁。

> [!NOTE]
> 本项目为 [gendu-amd/biliHoyoFairy](https://github.com/gendu-amd/biliHoyoFairy/) 的社区分支版本，请支持原版！

## 从原版迁移

本版本更换了仓库与脚本命名空间，**原版不会自动更新到本版本**；原版保存的配置也不会被本版本自动读取。请按下面四步迁移：

1. 在原版设置面板中导出配置文件（「工具 → 导出为文件」）。
2. 在 Tampermonkey 管理面板中卸载旧脚本。
3. 按下一节的「从 URL 安装」安装本版本。
4. 打开本版本设置面板，在「工具 → 从文件导入」中导入刚才的配置文件。

配置键名与数据结构保持兼容，导入时会按当前默认配置清洗并合并规则。详细说明见 [docs/MIGRATION.md](docs/MIGRATION.md)。

## 预览

<details>
<summary>点击展开/折叠</summary>

![light](screenshots/image.png)

![dark](screenshots/image_1.png)

</details>

## 安装

需要先安装 [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Edge / Firefox）。

推荐使用「从 URL 安装」：

1. 打开 Tampermonkey 管理面板。
2. 进入「实用工具 / Utilities」。
3. 在「从 URL 安装 / Install from URL」中粘贴：

   ```text
   https://raw.githubusercontent.com/igugyj/biliHoyoFairy/release/main.js
   ```

4. 点击「安装 / Install」，在确认页再点一次「安装」。

也可以直接打开上面的 URL。由于 GitHub 以纯文本返回 `.js` 文件，Tampermonkey 不一定能自动接管安装页；若看到的是源码，请改用上面的「从 URL 安装」。

安装后打开 B 站，右下角会出现角标。点击角标打开设置面板。

> 升级后请刷新已经打开的 B 站标签页，让新代码和新配置在所有页面生效。

## 能做什么

**过滤维度**：关键词（支持正则与 `title:` / `up:` / `part:` 作用域）、UP 主（名称支持 `/正则/`）/ UID、BV 号、分区、视频标签、组合标签、UP 简介、播放量、点赞数、时长、广告卡、直播卡。白名单优先级最高。

**覆盖范围**：首页、热门、排行榜、搜索、播放页推荐、动态、评论区。搜索页默认豁免过滤，可在「基础 → 不过滤搜索页」关闭豁免。

**一键拉黑**：在卡片上悬停可显示「拉黑 / 不看这个」快捷按钮；拉黑写入 B 站账号黑名单，刷新后不再推荐，可撤销。批量入口在设置面板的「订阅与名单 → 批量拉黑」。

**看得见**：屏蔽记录显示每条被拦的原因具体是哪条规则，并提供「放行」与「删规则」；规则体检列出过宽和从未命中的规则；运行自检在 B 站改版导致脚本静默失效时报警。

**规则订阅**：从 URL 自动拉取并合并黑名单，也能把自己的名单导出成订阅格式分享出去。

**设置面板**：居中浮窗，左侧分组导航，顶部可跨分组搜索设置项；支持浅色与深色主题。

## 规则语法

| 写法           | 含义                                   |
| -------------- | -------------------------------------- |
| `原神`         | 包含即命中，忽略大小写与全半角         |
| `/震惊.*竟然/` | 正则，可加 `/…/i` 等标志               |
| `title:原神`   | 只匹配标题（另有 `up:` / `part:`）     |
| `原神 鸣潮`    | 仅「组合标签」字段：同时含这一组才屏蔽 |
| `/^某.*号$/`   | UP 主名单中的正则；普通 UP 名仍精确匹配 |

一次可粘贴多条，用换行或逗号分隔。面板每个输入框旁的 `?` 里有同一份速查。

## 隐私

无自有服务器，不上传任何数据。只向 `api.bilibili.com`（取数 / 拉黑）与你自己添加的订阅源发起请求。全部规则与统计存在浏览器本地。

## 注意事项

- 拉黑会写入你的 B 站账号黑名单，执行前有二次确认；批量拉黑限速，并在触发风控时自动暂停续传。
- 「精确过滤」开启后才会按需读取视频标签、UP 简介、点赞数等数据；不开则完全不联网。
- 规则改动会自动备份（升级前、规则条数骤降前），可在「工具 → 配置备份」回滚。
- 简洁模式（基础分组）开启后，右下角角标只显示拦截数量，所有浮动提示（toast）不再弹出。
- 本脚本不提供右键菜单；快捷操作只在悬停浮层中，避免抢占浏览器与 B 站的原生右键菜单。

## 开发

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run check:no-emoji
npm run build        # 输出 dist/main.js，不提交构建产物
```

发布构建只在 GitHub Actions 中完成，产物发布到 `release` 分支的 `main.js`。本地 `npm run build` 仅用于测试，生成的文件不提交。仓库不要求 PR 修改版本号；发版时由发布 PR 统一升版本并打 tag。

- 架构、分层约定与扩展方式见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)；
- 面板设计见 [docs/UI.md](docs/UI.md)；
- 发布流程见 [docs/RELEASE.md](docs/RELEASE.md)；
- 发版前冒烟清单见 [docs/review/SMOKE-TEST.md](docs/review/SMOKE-TEST.md)；
- 变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## 致谢

设计调研并借鉴了

- [tjxwork 的多维过滤脚本](https://greasyfork.org/zh-CN/scripts/481629)
- [festoney8/bilibili-cleaner](https://github.com/festoney8/bilibili-cleaner)
- [codertesla/bilibili-1-click-blocker](https://github.com/codertesla/bilibili-1-click-blocker)
- [nanatuo/bilibili-blocker](https://github.com/nanatuo/bilibili-blocker)
- [tjsky/TabulaBili](https://github.com/tjsky/TabulaBili)
- [cmyyx/bili-comment-filter](https://github.com/cmyyx/bili-comment-filter)

面板中的 GitHub 图标路径来自 [GitHub Octicons](https://github.com/primer/octicons)（MIT License）。左上角品牌标记&脚本图标取自哔哩哔哩官方 favicon（`https://www.bilibili.com/favicon.ico`），以内嵌 data URI 作单色遮罩使用，权利归哔哩哔哩所有。

## License

[MIT](LICENSE)

繁简对照表来自 [OpenCC](https://github.com/BYVoid/OpenCC) 的 `TSCharacters.txt`（Apache-2.0），已过滤为单字一一对应；仅在开启「简繁归一」时使用。
