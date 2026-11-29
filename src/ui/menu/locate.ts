// 从鼠标事件定位视频卡。
// 统一走 composedPath：事件穿过 shadow 边界时 target 会被重定向到宿主，closest 走不进影子树。
import { VIDEO_CARD_SELECTOR } from '../../page';

// EventTarget 静态类型上没有 closest/tagName。一次带运行期检查的收窄，替代散落的 as Element。
export function elementOf(t: EventTarget | null): Element | null {
  return t instanceof Element ? t : null;
}

// composedPath() 给出未重定向的完整路径（影子树内的真实节点 + 一路向上的祖先），
// 对「卡在影子树里」和「卡在普通 DOM 里」一视同仁。
export function findCard(e: MouseEvent): HTMLElement | null {
  const path: EventTarget[] = (e.composedPath && e.composedPath()) || [];
  for (const node of path) {
    const el = elementOf(node);
    if (el && el.matches(VIDEO_CARD_SELECTOR)) return el as HTMLElement;
  }
  // composedPath 不可用时退回原来的写法（普通 DOM 上两者等价）。
  const t = elementOf(e.target);
  return t ? t.closest<HTMLElement>(VIDEO_CARD_SELECTOR) : null;
}
