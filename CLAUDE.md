Project purpose:

Construct a customizable overview page that shows a number of widgets.

A widget is a UI component with custom logic inside.

The overview page is a grid with 4 columns. Each widget has a size (e.g. 1×1, 3×3); the size is defined by the widget itself.

The user can switch to Edit Mode to reorder widgets via drag & drop, remove widgets, and add new ones.

====================
Widgets:

- OrdersStatistic — 1×1 DonutChart; shows open/closed/failed orders
- ReturnsStatistics — 1×1 DonutChart; shows requested/completed/cancelled returns
- DeliveryStatistics — 1×1 DonutChart; shows delivered/pending/in_progress/issue deliveries
- OrdersReturnsList — 3×3 Table; SegmentedButton to switch orders/returns list;
  columns: Order Number, Status, Time In Status, Created On

All data is mocked.

====================
Technical constraints:

UI library: @ui5/webcomponents-react ~2.19, @ui5/webcomponents-react-charts ~2.19
Do not use other libraries. Use ui5 capabilities where possible.

** Widget rendering **
- Each widget is implemented with '@ui5/webcomponents-react/Panel':
  - fixed={true} — non-collapsible, no header
  - style={{ border: '0.0625rem solid var(--sapGroup_ContentBorderColor)' }} — visible border
  - border-radius comes from Horizon theme automatically via --_ui5_panel_border_radius
- DonutChart widgets share StatisticsWidget (src/widgets/StatisticsWidget.tsx):
  - legendPosition='middle', legendHorizontalAlign='right', legendConfig.layout='vertical'
  - DonutChart height: 320px
  - DonutChart uses `measure` (singular), not `measures`

** Layout — CSS Grid (src/components/WidgetGrid.tsx) **
- Replaced UI5 Grid with a native CSS Grid for full layout control
- 4 columns: grid-template-columns: repeat(4, 1fr)
- Row height is computed dynamically via ResizeObserver: cellWidth = (containerWidth - 3 * GAP) / 4, rowHeight = round(cellWidth * 0.7)  [1:0.7 aspect ratio]
- Each widget cell: grid-column: span w; grid-row: span h
- Widget definitions (label, w, h, render) are in src/widgets/registry.tsx
- Widget type strings and WidgetInstance are in src/types/widget.ts

** Edit mode (src/App.tsx + WidgetGrid) **
- App.tsx holds state: widgets (WidgetInstance[]), isEditMode, showAddDialog
- "Edit" / "Done" toggle button lives in DynamicPageTitle actionsBar inside a Toolbar
- In edit mode each widget is wrapped in EditableWidget (src/components/EditableWidget.tsx):
  - 5px blue border overlay (pointer-events:none so drag still works)
  - Circle × remove button at top-right (stopPropagation on pointerDown to prevent drag)
  - Widget content wrapped in pointer-events:none div so drag fires from the container

** Add widget (src/components/AddWidgetDialog.tsx, AddWidgetTile.tsx) **
- AddWidgetTile: 1×1 dashed-border tile appended at end of grid in edit mode (hidden during drag)
- Clicking tile opens AddWidgetDialog (UI5 Dialog)
- Dialog shows all widget types as Cards in a 3-column CSS grid
- Each card shows label, WxH size, instance count / max (MAX_INSTANCES = 2)
- Add button disabled when count >= MAX_INSTANCES
- On Add: appends new WidgetInstance with crypto.randomUUID() id


===================
Drag&drop widget logic in the edit mode:

The drag&drop work is sparce mode, no fill.
Each card could be moved to any position, depending on the size:
1x1 - everywhere
but e.g. 3x3 - only to second column and not righter

empty cell means that either not occupied either row is not yet created

the engine must calculate the placement to target destination based on the initial state
so that if I will back the card back to the initial position the picture is restored
the state of grids is applied only upon the drop

definition of push: means that element is shifted to the specified direction until empty cell is identified or until border is reached (left, right, top)
  if there an other element on disired direction - it also pushed recursively
  so that push recurcively pushes everything
  push can be unsuccessfully
push for element of NxM size means: all elements in desired area are pushed one-by-one (obtaining the empty cells) until area is cleanup for the placing

the following move logic applies:
- when moving do consider the initial position of card we are moving as empty
- when moving to the empty position - where the enough empty cells - the item is simply moved; no other items moved
- first try apply horizontal move strategy
  - if element moved within the same row:
    - element is moved to the left: it tries to push elements on target cells to the right
    - if is moved to the right: it tries to push elements to the left
  - if not possible to push elements horizontally to insert the moved element the next strategy applies
- element is pushed down: tries or apply next strategy
  - it tries to push all the elements in the desired area up
- element pushes all the content of the target area down


** Two-file implementation **

src/grid/cellLayoutEngine.ts  — CellLayoutEngine (pure logic, no pixels/DOM)
  Parameters: items, activeId, srcCol, srcRow, tgtCol, tgtRow, initialItems
  Step 0: if (tgtCol,tgtRow) === (srcCol,srcRow) → return initialItems (full restore)
  Step 1: canPlace at target → just move, nothing else changes
  Step 2: tryHorizontalShift → pack conflicting widgets RIGHT, then try LEFT
           (conflicts = widgets overlapping active's proposed footprint)
           Pack RIGHT: stack conflicts from tgtCol+active.w outward
           Pack LEFT:  stack conflicts from tgtCol-1 inward (reversed order)
           Fails if any widget would go out of [0, GRID_COLS) or overlap another
  Step 3: pushDown → push each directly overlapping widget to y = tgtRow + active.h
           Cascade: each pushed widget in turn pushes its downstream to
           requiredY + pushed.h (waterfall, each level uses its own height)

src/grid/layoutEngine.ts  — LayoutEngine (public API for WidgetGrid)
  resolveLayout(items, activeId, newPos, originPos, initialItems)
  → bridges to CellLayoutEngine.resolve(srcCol=originPos.x, tgtCol=newPos.x, …)
  Re-exports: GRID_COLS, GridItem

** WidgetGrid integration **
  DragState.initialItems = snapshot of toGridItems(widgets) taken at drag-start.
  handleMove: calls LayoutEngine.resolveLayout(committedItems, id, newPos,
    originPos, ds.initialItems) on every pointermove.
  Pixel→grid: relative cursor delta from startCursor (avoids "initial jump").

====================
Key files:

src/types/widget.ts            — WidgetType union + WidgetInstance interface
src/widgets/registry.tsx       — WIDGET_REGISTRY: Record<WidgetType, WidgetDef>
src/widgets/StatisticsWidget.tsx — shared Panel+DonutChart parent
src/widgets/OrdersStatistic.tsx
src/widgets/ReturnsStatistics.tsx
src/widgets/DeliveryStatistics.tsx
src/widgets/OrdersReturnsList.tsx
src/components/WidgetGrid.tsx  — CSS Grid + drag & drop logic
src/components/EditableWidget.tsx — blue border + remove button wrapper
src/components/AddWidgetTile.tsx  — "+ Add Widget" dashed tile
src/components/AddWidgetDialog.tsx — UI5 Dialog with widget catalog
src/App.tsx                    — page shell, state, DynamicPage + DynamicPageTitle

====================
Do ingnore completely 'outdated' folder.