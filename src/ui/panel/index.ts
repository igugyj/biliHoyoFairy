// 设置面板：居中浮窗外壳（侧栏导航 + 内容区 + 打开/关闭/重渲）+ 分区注册表。
//
// 这里只负责「骨架」与「顺序」，每个分区的内容都在 ./sections/*。想加一个新分区，
// 写一个 { tab, render(host, ctx) } 模块并加进下面的 SECTIONS 数组即可，不必再动这个文件的其它部分。
import { VERSION, REPO_URL } from '../../constants';
import { escapeHtml } from '../../util';
import { setStatsRefresh, runStatsRefresh, hasStatsRefresh, q } from './ctx';
import type { PanelCtx, PanelGroups, PanelSection } from './ctx';
import { ICON_CLOSE, ICON_GITHUB, ICON_SEARCH } from '../icons';
import '../panel.styles';

import { baseSection } from './sections/base';
import { blackListsSection, apiListsSection, allowListsSection } from './sections/lists';
import { advancedSection } from './sections/advanced';
import { commentSection } from './sections/comment';
import { presetsSection } from './sections/presets';
import { regexTesterSection } from './sections/regex-tester';
import { ioSection } from './sections/io';
import { backupsSection } from './sections/backups';
import { nameListSection } from './sections/name-list';
import { subscriptionsSection } from './sections/subscriptions';
import { batchBlockSection } from './sections/batch-block';
import { resetSection } from './sections/reset';
import { healthSection } from './sections/health';
import { ruleHealthSection } from './sections/rule-health';
import { logSection } from './sections/log';
import { aboutSection } from './sections/about';

// 侧栏分组：数组顺序即导航顺序。tip 显示在顶栏副标题和搜索结果的分组标题下。
const PANEL_GROUPS: [id: string, label: string, tip: string][] = [
  ['base', '基础', '常规开关与卡片类型过滤'],
  ['filter', '过滤', '视频黑名单、数值阈值与精确过滤'],
  ['comment', '评论', '评论区过滤与评论名单'],
  ['allow', '白名单', '命中白名单的内容永不隐藏，优先级最高'],
  ['lists', '订阅与名单', '规则订阅、名单批量处理与批量拉黑'],
  ['tools', '工具', '预置库、导入导出、备份、自检与屏蔽记录'],
  ['about', '关于', '版本、仓库、数据与迁移说明'],
];

// 分区注册表：**数组顺序即面板内的显示顺序**（按 tab 分流后依次 render）。
const SECTIONS: PanelSection[] = [
  baseSection,
  blackListsSection,
  advancedSection,
  apiListsSection,
  commentSection,
  allowListsSection,
  subscriptionsSection,
  nameListSection,
  batchBlockSection,
  presetsSection,
  regexTesterSection,
  ioSection,
  backupsSection, // 紧跟导入导出：都是「配置的保存与找回」，放一块儿用户才想得起来它
  resetSection,
  healthSection,
  ruleHealthSection,
  logSection,
  aboutSection,
];

let activeGroup = 'base'; // 记住当前激活的分组（重渲时保留）
let finderQuery = ''; // 设置搜索词（同上，重渲时保留）
let lastFocus: HTMLElement | null = null; // 打开面板前的焦点，关闭时归还（键盘可达性）

function panelEl(): HTMLElement | null {
  return document.getElementById('bfb-panel');
}
function backdropEl(): HTMLElement | null {
  return document.getElementById('bfb-panel-backdrop');
}
function isPanelOpen(): boolean {
  const p = panelEl();
  return !!(p && p.classList.contains('open'));
}

// 建壳（只建一次，不渲内容）。返回面板根节点，让调用方不必再 getElementById 一遍去处理「理论上的 null」。
function buildPanel(): HTMLElement {
  const exist = panelEl();
  if (exist) return exist;
  const back = document.createElement('div');
  back.id = 'bfb-panel-backdrop';
  back.addEventListener('click', closePanel);
  document.body.appendChild(back);

  const p = document.createElement('div');
  p.id = 'bfb-panel';
  p.tabIndex = -1; // 可编程聚焦：打开时把焦点移入面板，便于键盘操作
  p.setAttribute('role', 'dialog');
  p.setAttribute('aria-modal', 'true');
  p.setAttribute('aria-labelledby', 'bfb-panel-title');
  // 拦住面板输入框的键盘事件，别冒泡到 B 站全局「按键即搜索」快捷键
  ['keydown', 'keypress', 'keyup', 'input'].forEach((ev) => {
    p.addEventListener(ev, (e: Event) => {
      const t = e.target;
      if (t instanceof Element && t.matches('input, textarea, select')) e.stopPropagation();
    });
  });
  // Esc 关闭面板；若此刻有确认弹窗，则让弹窗先吃掉 Esc（弹窗自带 Esc=取消）。
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || !p.classList.contains('open')) return;
      if (document.querySelector('.bfb-modal-back')) return;
      closePanel();
    },
    true
  );
  document.body.appendChild(p);
  return p;
}

function renderPanel(p: HTMLElement) {
  p.innerHTML = '';
  setStatsRefresh(null); // 旧的刷新器指向已销毁的节点，log section 会在下面重新注册

  const shell = document.createElement('div');
  shell.className = 'bfb-shell';
  const sidebar = document.createElement('aside');
  sidebar.className = 'bfb-sidebar';
  sidebar.innerHTML = `
    <div class="bfb-brand">
      <span class="bfb-mark" aria-hidden="true">B</span>
      <span class="bfb-brand-text"><strong>biliHoyoFairy</strong><span>抗击黑潮 · v${escapeHtml(VERSION)}</span></span>
    </div>
    <nav class="bfb-nav" aria-label="设置分组"></nav>
    <div class="bfb-sidebar-foot">
      <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer" title="GitHub 仓库">${ICON_GITHUB}<span>GitHub 仓库</span></a>
      <span>MIT License</span>
    </div>`;

  const main = document.createElement('section');
  main.className = 'bfb-main';
  main.innerHTML = `
    <header class="bfb-topbar">
      <div class="bfb-heading">
        <h2 id="bfb-panel-title">设置</h2>
        <p class="bfb-heading-tip"></p>
      </div>
      <label class="bfb-search">
        ${ICON_SEARCH}
        <input type="text" aria-label="搜索设置项" placeholder="搜索设置项">
        <button type="button" class="bfb-search-clear" title="清除搜索" aria-label="清除搜索">×</button>
        <span class="fst" aria-live="polite"></span>
      </label>
      <button type="button" class="bfb-close" aria-label="关闭设置面板">${ICON_CLOSE}</button>
    </header>
    <div class="bfb-content"></div>`;

  shell.append(sidebar, main);
  p.appendChild(shell);

  const nav = q(sidebar, '.bfb-nav');
  const content = q(main, '.bfb-content');
  const titleEl = q(main, '#bfb-panel-title');
  const tipEl = q(main, '.bfb-heading-tip');
  const fInput = q<HTMLInputElement>(main, '.bfb-search input');
  const fClear = q<HTMLButtonElement>(main, '.bfb-search-clear');
  const fStat = q(main, '.fst');

  if (!PANEL_GROUPS.some(([id]) => id === activeGroup)) activeGroup = 'base';

  const groups: PanelGroups = {};
  const navBtns: Record<string, HTMLButtonElement> = {};
  PANEL_GROUPS.forEach(([id, label, tip]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bfb-nav-item';
    btn.dataset.group = id;
    btn.innerHTML = `<span>${escapeHtml(label)}</span><span class="nav-count"></span>`;
    btn.title = tip;
    nav.appendChild(btn);
    navBtns[id] = btn;

    const g = document.createElement('section');
    g.className = 'bfb-group';
    g.dataset.group = id;
    const head = document.createElement('div');
    head.className = 'grp-head';
    head.innerHTML = `<h3>${escapeHtml(label)}</h3><p class="grp-tip">${escapeHtml(tip)}</p>`;
    g.appendChild(head);
    content.appendChild(g);
    groups[id] = g;

    btn.onclick = () => {
      if (fInput.value.trim()) {
        fInput.value = '';
        finderQuery = '';
      }
      runFinder();
      activateGroup(id);
    };
  });

  const activateGroup = (id: string, scroll = true) => {
    if (!groups[id]) return;
    activeGroup = id;
    Object.entries(groups).forEach(([gid, g]) => g.classList.toggle('active', gid === id));
    Object.entries(navBtns).forEach(([gid, b]) => {
      const on = gid === id;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    const meta = PANEL_GROUPS.find(([gid]) => gid === id)!;
    titleEl.textContent = meta[1];
    tipEl.textContent = meta[2];
    content.classList.remove('searching');
    if (scroll) content.scrollTop = 0;
  };

  // 全局设置搜索：直接在已渲染的 DOM 上按文本过滤 .sec 块，不另建「设置项索引」——
  // 索引会与各分区的文案漂移（改了文案忘了改索引，搜不到还不报错），而 DOM 就是唯一真相。
  let total = 0;
  const runFinder = () => {
    const kw = fInput.value.trim().toLowerCase();
    finderQuery = fInput.value;
    total = 0;
    if (!kw) {
      fStat.textContent = '';
      fClear.style.display = 'none';
      content.classList.remove('searching');
      Object.values(groups).forEach((g) => {
        g.querySelectorAll<HTMLElement>(':scope > .sec').forEach((sec) => (sec.style.display = ''));
        g.classList.toggle('active', g.dataset.group === activeGroup);
      });
      Object.values(navBtns).forEach((b) => {
        b.classList.remove('has-hit');
        q(b, '.nav-count').textContent = '';
      });
      const meta = PANEL_GROUPS.find(([gid]) => gid === activeGroup)!;
      titleEl.textContent = meta[1];
      tipEl.textContent = meta[2];
      return;
    }
    content.classList.add('searching');
    Object.entries(groups).forEach(([id, g]) => {
      const secs = Array.from(g.querySelectorAll<HTMLElement>(':scope > .sec'));
      let shown = 0;
      for (const sec of secs) {
        const hit = (sec.textContent || '').toLowerCase().includes(kw);
        sec.style.display = hit ? '' : 'none';
        if (hit) shown++;
      }
      total += shown;
      g.classList.toggle('active', shown > 0);
      const b = navBtns[id];
      b.classList.toggle('has-hit', shown > 0);
      q(b, '.nav-count').textContent = shown ? String(shown) : '';
    });
    fStat.textContent = total ? `${total} 项` : '无匹配';
    fClear.style.display = '';
    titleEl.textContent = '搜索结果';
    tipEl.textContent = total ? `共 ${total} 项匹配` : '没有匹配的设置项';
    content.scrollTop = 0;
  };

  fInput.value = finderQuery; // 重渲后保留搜索词（与 activeGroup 同理）
  fClear.style.display = finderQuery ? '' : 'none';
  fInput.addEventListener('input', runFinder);
  fClear.onclick = () => {
    fInput.value = '';
    runFinder();
    fInput.focus();
  };
  q(main, '.bfb-close').addEventListener('click', closePanel);

  const ctx: PanelCtx = {
    panel: p,
    groups,
    // 重渲整个面板并保持打开状态（分区改了会影响别处展示时用）
    rerender: () => {
      renderPanel(p);
      p.classList.add('open');
      const b = backdropEl();
      if (b) b.classList.add('open');
    },
    refreshStats: () => runStatsRefresh(),
    setStatsRefresh,
  };

  for (const sec of SECTIONS) {
    const host = groups[sec.tab];
    if (!host) continue; // 分区声明了不存在的 tab：跳过而不是让整个面板渲染失败
    sec.render(host, ctx);
  }
  if (finderQuery) runFinder();
  else activateGroup(activeGroup, false);
}

export function openPanel(): void {
  // 只记住真正能收回焦点的元素（activeElement 静态类型只到 Element，SVG/自定义元素上没有 focus）
  lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const p = buildPanel();
  renderPanel(p);
  p.classList.add('open');
  const b = backdropEl();
  if (b) b.classList.add('open');
  try {
    p.focus();
  } catch (e) {
    /* 焦点是可达性增强，拿不到不影响面板可用 */
  }
}
function closePanel() {
  const p = panelEl();
  if (p) p.classList.remove('open');
  const b = backdropEl();
  if (b) b.classList.remove('open');
  if (lastFocus) {
    try {
      lastFocus.focus();
    } catch (e) {
      /* 原焦点元素可能已被页面移除，归还失败无所谓 */
    }
  }
  lastFocus = null;
}
export function refreshPanelIfOpen(): void {
  const p = panelEl();
  if (!p || !p.classList.contains('open')) return;
  renderPanel(p);
}
// 命中记账后由 stats 监听器调用：面板打开时刷新「屏蔽记录」计数（角标更新在 main 里另做）。
export function refreshStatsIfOpen(): void {
  if (hasStatsRefresh() && isPanelOpen()) runStatsRefresh();
}
