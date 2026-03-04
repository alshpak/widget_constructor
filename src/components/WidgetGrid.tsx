import { useRef, useState, useEffect } from 'react'
import type { WidgetInstance } from '../types/widget'
import { WIDGET_REGISTRY } from '../widgets/registry'
import { LayoutEngine, GRID_COLS, type GridItem } from '../grid/layoutEngine'
import { EditableWidget } from './EditableWidget'
import { AddWidgetTile } from './AddWidgetTile'

const GAP = 16       // 1rem, matches the CSS gap
const ASPECT = 0.7   // rowHeight = cellWidth * ASPECT
const DRAG_THRESHOLD = 5
const PADDING = 16   // 1rem, matches the CSS padding on the grid div

/** Merge WidgetInstance[] with registry sizes → GridItem[] used by LayoutEngine. */
function toGridItems(widgets: WidgetInstance[]): GridItem[] {
  return widgets.map(w => {
    const def = WIDGET_REGISTRY[w.type]
    return { id: w.id, x: w.x, y: w.y, w: def.w, h: def.h }
  })
}

interface DragState {
  widgetId: string
  originX: number          // grid coords at drag start
  originY: number
  startCursorX: number     // screen cursor position when drag activated
  startCursorY: number
  ghostScreenX: number     // fixed-position ghost (pixels)
  ghostScreenY: number
  ghostW: number
  ghostH: number
  offsetX: number          // cursor px offset from widget top-left
  offsetY: number
  initialItems: GridItem[] // snapshot of layout at drag-start (for origin restore)
  previewItems: GridItem[] // resolved layout during drag (updates on every move)
}

interface PendingDrag {
  widgetId: string
  startX: number
  startY: number
}

export interface ReorderPosition {
  id: string
  x: number
  y: number
}

interface Props {
  widgets: WidgetInstance[]
  isEditMode: boolean
  onReorder: (newPositions: ReorderPosition[]) => void
  onRemove: (widgetId: string) => void
  onAddWidget: () => void
}

export function WidgetGrid({ widgets, isEditMode, onReorder, onRemove, onAddWidget }: Props) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [rowHeight, setRowHeight] = useState(200)
  const [cellWidth, setCellWidth] = useState(285)
  const [dragState, setDragState] = useState<DragState | null>(null)

  // Stable refs — always reflect latest values inside window listeners
  const widgetsRef = useRef(widgets)
  widgetsRef.current = widgets
  const dragStateRef = useRef(dragState)
  dragStateRef.current = dragState
  const pendingDragRef = useRef<PendingDrag | null>(null)
  const onReorderRef = useRef(onReorder)
  onReorderRef.current = onReorder
  const rowHeightRef = useRef(rowHeight)
  rowHeightRef.current = rowHeight
  const cellWidthRef = useRef(cellWidth)
  cellWidthRef.current = cellWidth

  // Track cell dimensions via ResizeObserver
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => {
      const cW = (entry.contentRect.width - (GRID_COLS - 1) * GAP) / GRID_COLS
      setCellWidth(Math.round(cW))
      setRowHeight(Math.round(cW * ASPECT))
    })
    if (gridRef.current) ro.observe(gridRef.current)
    return () => ro.disconnect()
  }, [])

  const startDrag = (pending: PendingDrag, e: PointerEvent) => {
    const widget = widgetsRef.current.find(w => w.id === pending.widgetId)
    if (!widget || !gridRef.current) return
    const el = gridRef.current.querySelector(
      `[data-widget-id="${pending.widgetId}"]`,
    ) as HTMLElement | null
    if (!el) return
    const elRect = el.getBoundingClientRect()
    const gridItems = toGridItems(widgetsRef.current)

    setDragState({
      widgetId: pending.widgetId,
      originX: widget.x,
      originY: widget.y,
      startCursorX: pending.startX,
      startCursorY: pending.startY,
      ghostScreenX: e.clientX - (pending.startX - elRect.left),
      ghostScreenY: e.clientY - (pending.startY - elRect.top),
      ghostW: elRect.width,
      ghostH: elRect.height,
      offsetX: pending.startX - elRect.left,
      offsetY: pending.startY - elRect.top,
      initialItems: gridItems,  // immutable snapshot for origin restore
      previewItems: gridItems,
    })
  }

  // Window-level pointer listeners — active only in edit mode
  useEffect(() => {
    if (!isEditMode) {
      pendingDragRef.current = null
      setDragState(null)
      return
    }

    const handleMove = (e: PointerEvent) => {
      const pending = pendingDragRef.current
      const ds = dragStateRef.current

      if (pending && !ds) {
        const dist = Math.hypot(e.clientX - pending.startX, e.clientY - pending.startY)
        if (dist > DRAG_THRESHOLD) {
          startDrag(pending, e)
          pendingDragRef.current = null
        }
        return
      }

      if (!ds) return

      const ghostScreenX = e.clientX - ds.offsetX
      const ghostScreenY = e.clientY - ds.offsetY

      // Proposed grid position = origin + relative cursor movement in grid units.
      // Using the start-cursor as reference avoids "initial jump" caused by where
      // on the widget the user grabbed (top vs bottom), because the delta is always
      // 0 when no movement has occurred, regardless of grab point.
      const stride = cellWidthRef.current + GAP
      const dcx = e.clientX - ds.startCursorX
      const dcy = e.clientY - ds.startCursorY
      const gx = Math.max(0, Math.min(GRID_COLS - 1, ds.originX + Math.round(dcx / stride)))
      const gy = Math.max(0, ds.originY + Math.round(dcy / (rowHeightRef.current + GAP)))

      // Delegate all layout math to LayoutEngine
      const gridItems = toGridItems(widgetsRef.current)
      const previewItems = LayoutEngine.resolveLayout(
        gridItems,
        ds.widgetId,
        { x: gx, y: gy },
        { x: ds.originX, y: ds.originY },
        ds.initialItems,
      )

      setDragState(prev =>
        prev ? { ...prev, ghostScreenX, ghostScreenY, previewItems } : null,
      )
    }

    const handleUp = () => {
      pendingDragRef.current = null
      const ds = dragStateRef.current
      if (!ds) return

      // Commit resolved positions from preview
      onReorderRef.current(
        ds.previewItems.map(item => ({ id: item.id, x: item.x, y: item.y })),
      )
      setDragState(null)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
  }, [isEditMode]) // eslint-disable-line react-hooks/exhaustive-deps

  const handlePointerDown = (e: React.PointerEvent, widgetId: string) => {
    if (!isEditMode) return
    pendingDragRef.current = { widgetId, startX: e.clientX, startY: e.clientY }
  }

  // During drag render from previewItems; otherwise from committed widget positions
  const committedItems = toGridItems(widgets)
  const renderItems = dragState ? dragState.previewItems : committedItems

  // Add Widget tile row: first row after all occupied cells
  const maxRow = renderItems.reduce((max, item) => Math.max(max, item.y + item.h), 0)

  return (
    <>
      <div
        ref={gridRef}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
          gridAutoRows: `${rowHeight}px`,
          gap: `${GAP}px`,
          padding: `${PADDING}px`,
          userSelect: isEditMode ? 'none' : undefined,
        }}
      >
        {renderItems.map(item => {
          const widgetInst = widgets.find(w => w.id === item.id)
          if (!widgetInst) return null
          const def = WIDGET_REGISTRY[widgetInst.type]
          const isDragged = dragState?.widgetId === item.id

          // Animate displaced widgets via CSS transform delta from committed → preview
          const committed = committedItems.find(ci => ci.id === item.id)
          const deltaX =
            dragState && !isDragged && committed
              ? (item.x - committed.x) * (cellWidth + GAP)
              : 0
          const deltaY =
            dragState && !isDragged && committed
              ? (item.y - committed.y) * (rowHeight + GAP)
              : 0

          return (
            <div
              key={item.id}
              data-widget-id={item.id}
              style={{
                gridColumn: `${item.x + 1} / span ${def.w}`,
                gridRow: `${item.y + 1} / span ${def.h}`,
                transform: deltaX !== 0 || deltaY !== 0
                  ? `translate(${deltaX}px, ${deltaY}px)`
                  : undefined,
                transition: dragState && !isDragged ? 'transform 0.15s ease' : undefined,
                cursor: isEditMode && !isDragged ? 'grab' : undefined,
                minWidth: 0,
                minHeight: 0,
              }}
              onPointerDown={
                isEditMode && !isDragged
                  ? e => handlePointerDown(e, item.id)
                  : undefined
              }
            >
              {isDragged ? (
                // Placeholder where the dragged widget will land
                <div
                  style={{
                    height: '100%',
                    border: '2px dashed var(--sapSelectedColor)',
                    borderRadius: 'var(--sapField_BorderCornerRadius)',
                    opacity: 0.5,
                    background: 'var(--sapHighlightColor, rgba(0,112,242,0.06))',
                  }}
                />
              ) : isEditMode ? (
                <EditableWidget onRemove={() => onRemove(item.id)}>
                  {/* pointer-events:none so drag fires from the container */}
                  <div style={{ pointerEvents: 'none', height: '100%' }}>
                    {def.render()}
                  </div>
                </EditableWidget>
              ) : (
                def.render()
              )}
            </div>
          )
        })}

        {/* Add Widget tile — placed in the row after the last occupied cell */}
        {isEditMode && !dragState && (
          <div
            style={{
              gridColumn: '1 / span 1',
              gridRow: `${maxRow + 1} / span 1`,
              minHeight: 0,
            }}
          >
            <AddWidgetTile onClick={onAddWidget} />
          </div>
        )}
      </div>

      {/* Floating ghost that follows the cursor during drag */}
      {dragState && (() => {
        const widgetInst = widgets.find(w => w.id === dragState.widgetId)
        if (!widgetInst) return null
        const def = WIDGET_REGISTRY[widgetInst.type]
        return (
          <div
            style={{
              position: 'fixed',
              left: dragState.ghostScreenX,
              top: dragState.ghostScreenY,
              width: dragState.ghostW,
              height: dragState.ghostH,
              pointerEvents: 'none',
              opacity: 0.75,
              zIndex: 1000,
              transform: 'scale(1.03)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
              borderRadius: 'var(--sapField_BorderCornerRadius)',
              overflow: 'hidden',
            }}
          >
            {def.render()}
          </div>
        )
      })()}
    </>
  )
}
