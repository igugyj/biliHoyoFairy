## [0.1.1] - 2026-11-29

### 设置面板

- 左上角品牌标记改用内嵌的 B 站官方 favicon 单色遮罩，跟随主题文字色，不使用主题背景色，也无外部请求。

### 修复

- 暗黑模式下内容区标题（如「评论」）曾被 B 站全局 `h2` 颜色染黑，现已显式使用主题文字色。

### 发布

- Release 正文改为从 `CHANGELOG.md` 抽取对应版本内容，并拼上 `.github/release-template.md` 的「安装与更新」段；同一份内容也作为 `release` 分支的 `README.md`。

### 安装与更新

- [变更日志](https://github.com/igugyj/biliHoyoFairy/blob/main/CHANGELOG.md)
- [Greasy Fork - 油叉](https://greasyfork.org/scripts/608032/)
- [GitHub 直链](https://raw.githubusercontent.com/igugyj/biliHoyoFairy/release/main.js)
- **Full Changelog**: https://github.com/igugyj/biliHoyoFairy/compare/v0.1.0...v0.1.1
