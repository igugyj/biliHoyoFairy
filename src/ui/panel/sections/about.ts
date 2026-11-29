// 关于：版本、仓库、数据与迁移说明。
import { REPO_URL, STORE_KEY, VERSION } from '../../../constants';
import type { PanelSection } from '../ctx';

export const aboutSection: PanelSection = {
  tab: 'about',
  render(host) {
    const sec = document.createElement('div');
    sec.className = 'sec';
    sec.innerHTML = `
      <label>关于 biliHoyoFairy</label>
      <p class="about-line">版本 <b>v${VERSION}</b> · MIT License · 单文件用户脚本，无运行时依赖。</p>
      <p class="about-line">仓库：<a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${REPO_URL}</a></p>
      <p class="about-line">问题反馈：<a href="${REPO_URL}/issues" target="_blank" rel="noopener noreferrer">${REPO_URL}/issues</a></p>
      <div class="hint">配置保存在本机 Tampermonkey 存储键 <code>${STORE_KEY}</code> 中，不会上传到任何服务器。导出的规则文件可能包含你的屏蔽名单，分享前请自行检查。</div>`;

    const migrate = document.createElement('div');
    migrate.className = 'sec';
    migrate.innerHTML = `
      <label>从旧版迁移</label>
      <p class="about-line">本版本更换了仓库与脚本命名空间，旧版不会自动更新到新版，旧配置也不会被自动读取。</p>
      <ol class="about-steps">
        <li>在旧版面板中导出配置文件。</li>
        <li>在 Tampermonkey 中卸载旧脚本。</li>
        <li>按 README 的「从 URL 安装」安装新版。</li>
        <li>在新版面板「工具」中导入刚才的配置文件。</li>
      </ol>
      <div class="hint">详细步骤见仓库 docs/MIGRATION.md。配置键名与数据结构保持兼容，导入后会合并规则并保留本机开关。</div>`;
    host.appendChild(sec);
    host.appendChild(migrate);
  },
};
