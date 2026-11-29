## 改动说明

<!-- 这个 PR 做了什么、为什么。关联 Issue 用 Closes #123 -->

## 自测清单

- [ ] 受影响页面（首页/热门/排行榜/搜索/播放页/动态）实测通过，无破版、无空位
- [ ] 未改动 `STORE_KEY`；若新增接口调用，已带缓存 + 限速且默认关闭
- [ ] 已运行 `npm run check:no-emoji && npm run typecheck && npm run lint && npm test && npm run check:version && npm run build`
- [ ] 未提交 `dist/` 或 `main.js` 构建产物
- [ ] 普通功能 PR 未修改版本号（发版由发布 PR 统一处理）
