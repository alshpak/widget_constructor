import type { ReactNode } from 'react'
import { Panel } from '@ui5/webcomponents-react'

interface Props {
  children: ReactNode
}

export function Widget({ children }: Props) {
  return (
    <Panel
      fixed
      style={{
        border: '0.0625rem solid var(--sapGroup_ContentBorderColor)',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      {children}
    </Panel>
  )
}
