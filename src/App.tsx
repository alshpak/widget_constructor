import { useState } from 'react'
import {
  DynamicPage,
  DynamicPageTitle,
  Title,
  Toolbar,
  Button,
} from '@ui5/webcomponents-react'
import type { WidgetInstance, WidgetType } from './types/widget'
import { WIDGET_REGISTRY } from './widgets/registry'
import { WidgetGrid, type ReorderPosition } from './components/WidgetGrid'
import { AddWidgetDialog } from './components/AddWidgetDialog'

const INITIAL_WIDGETS: WidgetInstance[] = [
  { id: '1', type: 'orders-statistic',    x: 0, y: 0 },
  { id: '2', type: 'returns-statistics',  x: 1, y: 0 },
  { id: '3', type: 'delivery-statistics', x: 2, y: 0 },
  { id: '4', type: 'orders-returns-list', x: 0, y: 1 },
]

function App() {
  const [widgets, setWidgets] = useState<WidgetInstance[]>(INITIAL_WIDGETS)
  const [isEditMode, setIsEditMode] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)

  const handleReorder = (newPositions: ReorderPosition[]) => {
    setWidgets(prev =>
      prev.map(w => {
        const np = newPositions.find(p => p.id === w.id)
        return np ? { ...w, x: np.x, y: np.y } : w
      }),
    )
  }

  const handleRemove = (widgetId: string) => {
    setWidgets(prev => prev.filter(w => w.id !== widgetId))
  }

  const handleAdd = (type: WidgetType) => {
    // Place new widget at x:0, in the first row after all existing widgets
    const nextRow = widgets.reduce(
      (max, w) => Math.max(max, w.y + WIDGET_REGISTRY[w.type].h),
      0,
    )
    setWidgets(prev => [...prev, { id: crypto.randomUUID(), type, x: 0, y: nextRow }])
  }

  return (
    <DynamicPage
      titleArea={
        <DynamicPageTitle
          heading={<Title>Widget Constructor</Title>}
          actionsBar={
            <Toolbar>
              <Button
                design={isEditMode ? 'Emphasized' : 'Default'}
                onClick={() => setIsEditMode(prev => !prev)}
              >
                {isEditMode ? 'Done' : 'Edit'}
              </Button>
            </Toolbar>
          }
        />
      }
      style={{ height: '100vh' }}
    >
      <WidgetGrid
        widgets={widgets}
        isEditMode={isEditMode}
        onReorder={handleReorder}
        onRemove={handleRemove}
        onAddWidget={() => setShowAddDialog(true)}
      />

      <AddWidgetDialog
        open={showAddDialog}
        widgets={widgets}
        onClose={() => setShowAddDialog(false)}
        onAdd={handleAdd}
      />
    </DynamicPage>
  )
}

export default App
