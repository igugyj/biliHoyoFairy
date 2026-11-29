// @vitest-environment happy-dom
// 简洁模式的两条契约：角标只剩拦截数字、浮动提示一律静默。
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CONFIG, DEFAULT_CONFIG } from '../src/config';
import { toast, updateBadge } from '../src/ui/toast';

beforeEach(() => {
  document.body.innerHTML = '';
  Object.assign(CONFIG, structuredClone(DEFAULT_CONFIG));
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('简洁模式', () => {
  it('角标只显示拦截数量，明细留在 title', () => {
    CONFIG.badgeCompact = true;
    updateBadge();
    const badge = document.getElementById('bfb-badge')!;
    expect(badge.textContent).toBe('0');
    expect(badge.classList.contains('compact')).toBe(true);
    expect(badge.title).toContain('已拦截');
  });

  it('不创建任何 toast', () => {
    CONFIG.badgeCompact = true;
    toast('测试消息');
    expect(document.getElementById('bfb-toasts')).toBeNull();
  });

  it('关闭后 toast 恢复正常', () => {
    CONFIG.badgeCompact = false;
    toast('测试消息');
    expect(document.querySelector('.bfb-toast')?.textContent).toContain('测试消息');
  });
});
