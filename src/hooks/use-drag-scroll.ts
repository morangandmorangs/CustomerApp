import type { RefObject } from 'react';
import type { ScrollViewInstance } from 'react-native';

/**
 * Lets a mouse drag a horizontal ScrollView on web (`use-drag-scroll.web.ts`).
 * A native ScrollView already follows the finger, so this does nothing here.
 */
export function useDragScroll(
  _scroller: RefObject<ScrollViewInstance | null>,
  _step: number,
  _enabled: boolean
) {}
