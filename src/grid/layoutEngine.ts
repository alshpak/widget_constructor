/**
 * LayoutEngine — public interface between WidgetGrid and CellLayoutEngine.
 *
 * Translates the drag-session coordinates (originPos / newPos) into the
 * (srcCol, srcRow, tgtCol, tgtRow) vocabulary of CellLayoutEngine and
 * forwards the initialItems snapshot for origin-restore.
 *
 * All pixel-to-grid conversion happens in WidgetGrid before this call.
 */

export { GRID_COLS, type GridItem } from './cellLayoutEngine'
import { CellLayoutEngine } from './cellLayoutEngine'
import type { GridItem } from './cellLayoutEngine'

export class LayoutEngine {
  /**
   * @param items        Current committed grid state.
   * @param activeId     Widget being dragged.
   * @param newPos       Proposed grid position for the dragged widget.
   * @param originPos    Grid position where the drag started.
   * @param initialItems Committed snapshot at drag-start (for origin restore).
   */
  static resolveLayout(
    items: GridItem[],
    activeId: string,
    newPos: { x: number; y: number },
    originPos: { x: number; y: number },
    initialItems: GridItem[],
  ): GridItem[] {
    return CellLayoutEngine.resolve(
      items,
      activeId,
      originPos.x,   // srcCol
      originPos.y,   // srcRow
      newPos.x,      // tgtCol
      newPos.y,      // tgtRow
      initialItems,
    )
  }
}
