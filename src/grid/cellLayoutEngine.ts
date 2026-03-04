/**
 * CellLayoutEngine — pure logical grid operations.
 *
 * Operates exclusively in grid coordinates (column/row indices).
 * No pixel values, no DOM, no React.
 *
 * Sparse grid model: widgets keep explicit {x, y}; empty cells are not filled
 * automatically. Layout is computed from the initial snapshot every move.
 *
 * Move algorithm (evaluated in order):
 *   0. Origin match    → return initialItems snapshot (full undo of any displacement).
 *   1. Empty target    → move widget, nothing else changes.
 *   2. Horizontal push → same row only; direction OPPOSES movement (right→push left, left→push right).
 *   3. Push UP         → chain-push overlapping widgets upward.
 *   4. Push DOWN       → chain-push overlapping widgets downward (always succeeds).
 */

export const GRID_COLS = 4

export interface GridItem {
  id: string
  x: number   // 0-based column
  y: number   // 0-based row
  w: number   // width in columns
  h: number   // height in rows
}

// ── Geometry helpers ────────────────────────────────────────────────────────

function overlaps(a: GridItem, b: GridItem): boolean {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x &&
    a.y < b.y + b.h && a.y + a.h > b.y
  )
}

function canPlace(x: number, y: number, w: number, h: number, items: GridItem[]): boolean {
  if (x < 0 || x + w > GRID_COLS || y < 0) return false
  const probe = { id: '__probe__', x, y, w, h }
  return !items.some(item => overlaps(probe, item))
}

// ── Chain-push helpers ───────────────────────────────────────────────────────

/**
 * Ensure `itemId` sits at x === targetX by chain-pushing any blocker
 * further in `dir`. Returns null if impossible (out-of-bounds or irresolvable).
 */
function pushToColumn(
  items: GridItem[],
  itemId: string,
  targetX: number,
  dir: 'left' | 'right',
): GridItem[] | null {
  const item = items.find(i => i.id === itemId)
  if (!item) return null

  // Already at or past the target — no push needed
  if (dir === 'right' && item.x >= targetX) return items
  if (dir === 'left'  && item.x <= targetX) return items

  // Bounds check
  if (targetX < 0 || targetX + item.w > GRID_COLS) return null

  // Find blockers at the target position and chain-push them further
  const probe = { ...item, x: targetX }
  const blockers = items.filter(i => i.id !== itemId && overlaps(probe, i))

  let result = [...items]
  for (const blocker of blockers) {
    const blockerTarget = dir === 'right'
      ? targetX + item.w        // right of item
      : targetX - blocker.w     // left of item
    const pushed = pushToColumn(result, blocker.id, blockerTarget, dir)
    if (pushed === null) return null
    result = pushed
  }

  return result.map(i => i.id === itemId ? { ...i, x: targetX } : i)
}

/**
 * Ensure `itemId` sits at y === targetY by chain-pushing any blocker
 * further in `dir`. Returns null if impossible (upward out-of-bounds).
 * For 'down', the grid is unbounded so it never returns null.
 */
function pushToRow(
  items: GridItem[],
  itemId: string,
  targetY: number,
  dir: 'up' | 'down',
): GridItem[] | null {
  const item = items.find(i => i.id === itemId)
  if (!item) return null

  // Already at or past the target — no push needed
  if (dir === 'down' && item.y >= targetY) return items
  if (dir === 'up'   && item.y <= targetY) return items

  // Bounds check (only upward is bounded)
  if (dir === 'up' && targetY < 0) return null

  // Find blockers at the target position and chain-push them further
  const probe = { ...item, y: targetY }
  const blockers = items.filter(i => i.id !== itemId && overlaps(probe, i))

  let result = [...items]
  for (const blocker of blockers) {
    const blockerTarget = dir === 'down'
      ? targetY + item.h        // below item
      : targetY - blocker.h     // above item
    const pushed = pushToRow(result, blocker.id, blockerTarget, dir)
    if (pushed === null) return null
    result = pushed
  }

  return result.map(i => i.id === itemId ? { ...i, y: targetY } : i)
}

// ── Engine ──────────────────────────────────────────────────────────────────

export class CellLayoutEngine {
  /**
   * Resolve the layout for dragging `activeId` from (srcCol,srcRow)
   * to a proposed (tgtCol,tgtRow).
   *
   * Every call is based on the INITIAL layout (items = committed state at
   * drag-start), so the result is always relative to the pristine snapshot.
   *
   * @param items        Committed grid state at drag-start (not mutated).
   * @param activeId     Widget being dragged.
   * @param srcCol/Row   Origin grid coordinate (drag-start position).
   * @param tgtCol/Row   Proposed grid coordinate (current cursor position).
   * @param initialItems Same as `items` — returned as-is when target = source.
   */
  static resolve(
    items: GridItem[],
    activeId: string,
    srcCol: number,
    srcRow: number,
    tgtCol: number,
    tgtRow: number,
    initialItems: GridItem[],
  ): GridItem[] {
    const active = items.find(i => i.id === activeId)
    if (!active) return items

    // Clamp so widget stays inside the grid
    const cx = Math.max(0, Math.min(GRID_COLS - active.w, tgtCol))
    const cy = Math.max(0, tgtRow)

    // 0. Back at origin → restore snapshot
    if (cx === srcCol && cy === srcRow) return initialItems

    // Remove active; its source cells are now empty
    const others = items.filter(i => i.id !== activeId)
    const placed = { ...active, x: cx, y: cy }

    // 1. Target footprint is fully empty → just move, no displacement
    if (canPlace(cx, cy, active.w, active.h, others)) {
      return [...others, placed]
    }

    // 2. Horizontal push — same row only; direction OPPOSES movement
    if (cy === srcRow) {
      const pushDir: 'left' | 'right' = cx > srcCol ? 'left' : 'right'
      const hResult = CellLayoutEngine.applyDirectionalPush(others, placed, pushDir)
      if (hResult !== null) return [...hResult, placed]
    }

    // 3. Push UP — conflicts slide upward
    const upResult = CellLayoutEngine.applyDirectionalPush(others, placed, 'up')
    if (upResult !== null) return [...upResult, placed]

    // 4. Push DOWN — fallback (grid is unbounded downward, always succeeds)
    const downResult = CellLayoutEngine.applyDirectionalPush(others, placed, 'down')!
    return [...downResult, placed]
  }

  /**
   * Try to clear `placed`'s footprint by chain-pushing all conflicting
   * widgets in `dir`. Returns updated others, or null if any push fails.
   *
   * Sort order ensures widgets furthest in the push direction are processed
   * first so the chain stacks outward naturally.
   */
  private static applyDirectionalPush(
    others: GridItem[],
    placed: GridItem,
    dir: 'left' | 'right' | 'up' | 'down',
  ): GridItem[] | null {
    const conflicts = others.filter(item => overlaps(placed, item))
    if (conflicts.length === 0) return others

    let sorted: GridItem[]
    switch (dir) {
      case 'right': sorted = [...conflicts].sort((a, b) => b.x - a.x); break  // rightmost first
      case 'left':  sorted = [...conflicts].sort((a, b) => a.x - b.x); break  // leftmost first
      case 'down':  sorted = [...conflicts].sort((a, b) => a.y - b.y); break  // topmost first
      case 'up':    sorted = [...conflicts].sort((a, b) => b.y - a.y); break  // bottommost first
    }

    let result = [...others]
    for (const conflict of sorted) {
      let pushed: GridItem[] | null

      switch (dir) {
        case 'right': pushed = pushToColumn(result, conflict.id, placed.x + placed.w,       'right'); break
        case 'left':  pushed = pushToColumn(result, conflict.id, placed.x - conflict.w,     'left');  break
        case 'down':  pushed = pushToRow(result, conflict.id,    placed.y + placed.h,       'down');  break
        case 'up':    pushed = pushToRow(result, conflict.id,    placed.y - conflict.h,     'up');    break
      }

      if (pushed === null) return null
      result = pushed
    }

    return result
  }
}
