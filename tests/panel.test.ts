// @vitest-environment happy-dom
// 设置面板外壳的回归测试：打开/关闭、分组导航、全局搜索、分区渲染。
// 只验证结构与交互契约，不依赖 B 站页面；happy-dom 已足够覆盖这些 DOM 行为。
import { beforeEach, describe, expect, it } from 'vitest';
import { openPanel, refreshPanelIfOpen } from '../src/ui/panel/index';

function panel(): HTMLElement {
  const el = document.getElementById('bfb-panel');
  if (!el) throw new Error('panel not built');
  return el;
}

function navLabels(): string[] {
  return Array.from(panel().querySelectorAll('.bfb-nav-item > span:first-child')).map((el) => el.textContent || '');
}

function activeGroup(): string | null {
  return panel().querySelector('.bfb-group.active')?.getAttribute('data-group') ?? null;
}

function clickNav(label: string): void {
  const btn = Array.from(panel().querySelectorAll<HTMLButtonElement>('.bfb-nav-item')).find(
    (el) => el.querySelector('span')?.textContent === label
  );
  if (!btn) throw new Error('nav not found: ' + label);
  btn.click();
}

function search(value: string): void {
  const input = panel().querySelector<HTMLInputElement>('.bfb-search input');
  if (!input) throw new Error('search input missing');
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function close(): void {
  panel().querySelector<HTMLButtonElement>('.bfb-close')?.click();
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('设置面板外壳', () => {
  it('打开后是带遮罩的居中对话框，并列出全部分组', () => {
    openPanel();
    expect(panel().classList.contains('open')).toBe(true);
    expect(document.getElementById('bfb-panel-backdrop')?.classList.contains('open')).toBe(true);
    expect(panel().getAttribute('role')).toBe('dialog');
    expect(navLabels()).toEqual(['基础', '过滤', '评论', '白名单', '订阅与名单', '工具', '关于']);
    expect(activeGroup()).toBe('base');
    const brand = panel().querySelector('.bfb-mark');
    expect(brand).not.toBeNull();
    expect(brand?.querySelector('img')).toBeNull(); // 单色遮罩，不是彩色位图
  });

  it('点击侧栏切换分组，并更新标题与说明', () => {
    openPanel();
    clickNav('过滤');
    expect(activeGroup()).toBe('filter');
    expect(panel().querySelector('#bfb-panel-title')?.textContent).toBe('过滤');
    expect(panel().querySelector('.bfb-heading-tip')?.textContent).toContain('视频黑名单');
    const text = panel().querySelector('.bfb-group.active')?.textContent || '';
    expect(text).toContain('数值阈值');
    expect(text).toContain('精确过滤');
  });

  it('全局搜索只显示命中的设置块，并给出分组计数', () => {
    openPanel();
    search('正则');
    expect(panel().querySelector('.bfb-content')?.classList.contains('searching')).toBe(true);
    expect(panel().querySelector('#bfb-panel-title')?.textContent).toBe('搜索结果');
    const visible = Array.from(panel().querySelectorAll<HTMLElement>('.bfb-group.active > .sec')).filter(
      (el) => el.style.display !== 'none'
    );
    expect(visible.length).toBeGreaterThan(0);
    visible.forEach((el) => expect((el.textContent || '').toLowerCase()).toContain('正则'));
    expect(panel().querySelector('.fst')?.textContent).toMatch(/项$/);
  });

  it('清空搜索后恢复当前分组', () => {
    openPanel();
    clickNav('评论');
    search('正则');
    search('');
    expect(panel().querySelector('.bfb-content')?.classList.contains('searching')).toBe(false);
    expect(activeGroup()).toBe('comment');
    expect(panel().querySelector('#bfb-panel-title')?.textContent).toBe('评论');
  });

  it('关闭按钮收起面板，重新打开保留上次分组', () => {
    openPanel();
    clickNav('工具');
    close();
    expect(panel().classList.contains('open')).toBe(false);
    expect(document.getElementById('bfb-panel-backdrop')?.classList.contains('open')).toBe(false);
    openPanel();
    expect(activeGroup()).toBe('tools');
  });

  it('关于分组包含版本与旧版迁移步骤', () => {
    openPanel();
    clickNav('关于');
    const text = panel().querySelector('.bfb-group.active')?.textContent || '';
    expect(text).toContain('biliHoyoFairy');
    expect(text).toContain('从旧版迁移');
    expect(text).toContain('卸载旧脚本');
    expect(text).toContain('导入');
  });

  it('面板打开时重渲仍保持打开状态', () => {
    openPanel();
    clickNav('白名单');
    refreshPanelIfOpen();
    expect(panel().classList.contains('open')).toBe(true);
    expect(activeGroup()).toBe('allow');
  });
});
