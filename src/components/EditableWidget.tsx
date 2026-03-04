import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  onRemove: () => void
}

export function EditableWidget({ children, onRemove }: Props) {
  return (
    <div style={{ position: 'relative', height: '100%' }}>
      {/* Blue border overlay — pointer-events:none so it doesn't block drag */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          border: '5px solid var(--sapSelectedColor)',
          borderRadius: 'var(--sapField_BorderCornerRadius)',
          pointerEvents: 'none',
          zIndex: 10,
          boxSizing: 'border-box',
        }}
      />

      {/* Remove button — circle with × */}
      <button
        onPointerDown={(e) => e.stopPropagation()} /* prevent drag start */
        onClick={(e) => { e.stopPropagation(); onRemove() }}
        style={{
          position: 'absolute',
          top: '-0.625rem',
          right: '3rem',         /* ~50px from right edge */
          width: '1.375rem',
          height: '1.375rem',
          borderRadius: '50%',
          background: 'var(--sapSelectedColor)',
          border: 'none',
          cursor: 'pointer',
          zIndex: 11,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: '1rem',
          lineHeight: 1,
          padding: 0,
          userSelect: 'none',
        }}
        aria-label="Remove widget"
      >
        ×
      </button>

      {children}
    </div>
  )
}
