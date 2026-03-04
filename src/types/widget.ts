export type WidgetType =
  | 'orders-statistic'
  | 'returns-statistics'
  | 'delivery-statistics'
  | 'orders-returns-list'

export interface WidgetInstance {
  id: string
  type: WidgetType
  x: number   // grid column (0-based)
  y: number   // grid row (0-based)
}
