import { Dialog, Button, Card, CardHeader } from '@ui5/webcomponents-react'
import { WIDGET_REGISTRY } from '../widgets/registry'
import type { WidgetType, WidgetInstance } from '../types/widget'

interface Props {
  open: boolean
  widgets: WidgetInstance[]
  onClose: () => void
  onAdd: (type: WidgetType) => void
}

const MAX_INSTANCES = 2

export function AddWidgetDialog({ open, widgets, onClose, onAdd }: Props) {
  const counts = widgets.reduce<Partial<Record<WidgetType, number>>>((acc, w) => {
    acc[w.type] = (acc[w.type] ?? 0) + 1
    return acc
  }, {})

  const handleAdd = (type: WidgetType) => {
    onAdd(type)
    onClose()
  }

  return (
    <Dialog
      open={open}
      headerText="Add Widget"
      onClose={onClose}
      style={{ width: '42rem' }}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0.5rem 1rem' }}>
          <Button onClick={onClose}>Close</Button>
        </div>
      }
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1rem',
          padding: '1rem',
        }}
      >
        {(Object.entries(WIDGET_REGISTRY) as [WidgetType, (typeof WIDGET_REGISTRY)[WidgetType]][]).map(
          ([type, def]) => {
            const count = counts[type] ?? 0
            const disabled = count >= MAX_INSTANCES
            return (
              <Card
                key={type}
                header={
                  <CardHeader
                    titleText={def.label}
                    subtitleText={`${def.w}×${def.h}`}
                  />
                }
              >
                <div style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--sapNeutralColor)' }}>
                    {count}/{MAX_INSTANCES} added
                  </span>
                  <Button
                    design="Emphasized"
                    disabled={disabled}
                    onClick={() => handleAdd(type)}
                  >
                    Add
                  </Button>
                </div>
              </Card>
            )
          }
        )}
      </div>
    </Dialog>
  )
}
