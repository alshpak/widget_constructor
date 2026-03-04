import { StatisticsWidget } from './StatisticsWidget'

const dataset = [
  { status: 'Requested',  count: 34 },
  { status: 'Completed',  count: 89 },
  { status: 'Cancelled',  count: 17 },
]

export function ReturnsStatistics() {
  return (
    <StatisticsWidget
      dataset={dataset}
      dimension={{ accessor: 'status' }}
      measure={{ accessor: 'count' }}
    />
  )
}
