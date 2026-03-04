import { Icon } from '@ui5/webcomponents-react'
import '@ui5/webcomponents-icons/dist/add.js'

interface Props {
  onClick: () => void
}

export function AddWidgetTile({ onClick }: Props) {
  return (
    <button
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()} /* prevent drag start */
      style={{
        width: '100%',
        height: '100%',
        border: '2px dashed var(--sapField_BorderColor)',
        borderRadius: 'var(--sapField_BorderCornerRadius)',
        background: 'var(--sapGroup_ContentBackground)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        color: 'var(--sapTextColor)',
        fontSize: '0.875rem',
      }}
    >
      <Icon name="add" style={{ fontSize: '1.5rem', color: 'var(--sapTextColor)' }} />
      Add Widget
    </button>
  )
}
