import { useEffect, type RefObject } from 'react';
import type { ScrollViewInstance } from 'react-native';

/** How far (px) the mouse moves with the button down before it counts as a drag rather than a click. */
const DRAG_THRESHOLD = 6;
/** Share of a step a drag must cover to move on to the next card instead of falling back. */
const SWIPE_SHARE = 0.15;
/** Snapping comes back after this long if the browser has no `scrollend` event. */
const SETTLE_FALLBACK_MS = 800;

/**
 * Lets a mouse drag a horizontal ScrollView. Browsers scroll one by touch,
 * trackpad or scroll bar, but not by dragging. On release it settles on a
 * card (cards `step` apart) in the direction of the drag, and the click that
 * ends a drag doesn't open the card under the pointer.
 *
 * Touch is left to the browser, which scrolls and snaps on its own.
 */
export function useDragScroll(scroller: RefObject<ScrollViewInstance | null>, step: number, enabled: boolean) {
  useEffect(() => {
    const node: HTMLElement | null = (scroller.current?.getScrollableNode() as unknown as HTMLElement | undefined) ?? null;
    if (!enabled || !node || step <= 0) return;

    // The track's CSS scroll snapping, switched off while dragging, or it would pull back on every move.
    const snapType = node.style.scrollSnapType;
    let start: { x: number; left: number } | null = null;
    let dragging = false;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const restoreSnap = () => {
      clearTimeout(settleTimer);
      node.removeEventListener('scrollend', restoreSnap);
      node.style.scrollSnapType = snapType;
    };

    const swallowClick = (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      start = { x: e.clientX, left: node.scrollLeft };
      dragging = false;
    };

    const onMove = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        dragging = true;
        restoreSnap();
        node.style.scrollSnapType = 'none';
        node.setPointerCapture(e.pointerId);
      }
      node.scrollLeft = start.left - dx;
    };

    const onUp = (e: PointerEvent) => {
      if (!start) return;
      // A cancelled pointer has no usable position, so it settles on the nearest card.
      const dx = e.type === 'pointercancel' ? 0 : e.clientX - start.x;
      start = null;
      if (!dragging) return;
      dragging = false;

      // Dragging left (dx < 0) moves on to the next card; a short drag falls back to the nearest one.
      const at = node.scrollLeft / step;
      const index = Math.abs(dx) < step * SWIPE_SHARE ? Math.round(at) : dx < 0 ? Math.ceil(at) : Math.floor(at);
      const left = Math.min(Math.max(index * step, 0), node.scrollWidth - node.clientWidth);

      if (Math.abs(left - node.scrollLeft) < 1) {
        restoreSnap();
      } else {
        // `scroll`, not `scrollTo`: react-native-web replaces the node's scrollTo with ScrollView's.
        node.scroll({ left, behavior: 'smooth' });
        node.addEventListener('scrollend', restoreSnap, { once: true });
        settleTimer = setTimeout(restoreSnap, SETTLE_FALLBACK_MS);
      }

      // The browser sends a click right after this pointerup, in the same task.
      node.addEventListener('click', swallowClick, { capture: true, once: true });
      setTimeout(() => node.removeEventListener('click', swallowClick, { capture: true }));
    };

    // Stop pictures starting the browser's drag-and-drop, and text getting selected, under the mouse.
    const preventDefault = (e: Event) => e.preventDefault();
    const onSelectStart = (e: Event) => {
      if (start) e.preventDefault();
    };

    node.addEventListener('pointerdown', onDown);
    node.addEventListener('pointermove', onMove);
    node.addEventListener('pointerup', onUp);
    node.addEventListener('pointercancel', onUp);
    node.addEventListener('dragstart', preventDefault);
    node.addEventListener('selectstart', onSelectStart);
    return () => {
      node.removeEventListener('pointerdown', onDown);
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerup', onUp);
      node.removeEventListener('pointercancel', onUp);
      node.removeEventListener('dragstart', preventDefault);
      node.removeEventListener('selectstart', onSelectStart);
      restoreSnap();
    };
  }, [scroller, step, enabled]);
}
