import { StatisticsWidget } from './StatisticsWidget'

const dataset = [
  { status: 'Open',   count: 45  },
  { status: 'Closed', count: 128 },
  { status: 'Failed', count: 12  },
]

export function OrdersStatistic() {
  return (
    <StatisticsWidget
      dataset={dataset}
      dimension={{ accessor: 'status' }}
      measure={{ accessor: 'count' }}
    />
  )
}
