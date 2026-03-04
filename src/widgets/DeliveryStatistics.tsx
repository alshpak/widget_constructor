import { StatisticsWidget } from './StatisticsWidget'

const dataset = [
  { status: 'Delivered',   count: 214 },
  { status: 'Pending',     count: 57  },
  { status: 'In Progress', count: 38  },
  { status: 'Issue',       count: 9   },
]

export function DeliveryStatistics() {
  return (
    <StatisticsWidget
      dataset={dataset}
      dimension={{ accessor: 'status' }}
      measure={{ accessor: 'count' }}
    />
  )
}
