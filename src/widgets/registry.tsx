import type { ReactNode } from 'react'
import type { WidgetType } from '../types/widget'
import { OrdersStatistic } from './OrdersStatistic'
import { ReturnsStatistics } from './ReturnsStatistics'
import { DeliveryStatistics } from './DeliveryStatistics'
import { OrdersReturnsList } from './OrdersReturnsList'

export interface WidgetDef {
  label: string
  w: number
  h: number
  render: () => ReactNode
}

export const WIDGET_REGISTRY: Record<WidgetType, WidgetDef> = {
  'orders-statistic':    { label: 'Orders Statistic',      w: 1, h: 1, render: () => <OrdersStatistic /> },
  'returns-statistics':  { label: 'Returns Statistics',    w: 1, h: 1, render: () => <ReturnsStatistics /> },
  'delivery-statistics': { label: 'Delivery Statistics',   w: 1, h: 1, render: () => <DeliveryStatistics /> },
  'orders-returns-list': { label: 'Orders & Returns List', w: 3, h: 2, render: () => <OrdersReturnsList /> },
}
