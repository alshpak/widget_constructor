import { DonutChart } from '@ui5/webcomponents-react-charts'
import { Widget } from '../components/Widget'

interface StatisticsWidgetProps {
  dataset: Record<string, string | number>[]
  dimension: { accessor: string }
  measure: { accessor: string }
}

export function StatisticsWidget({ dataset, dimension, measure }: StatisticsWidgetProps) {
  return (
    <Widget>
      <DonutChart
        dataset={dataset}
        dimension={dimension}
        measure={measure}
        chartConfig={{
          legendPosition: 'middle',
          legendHorizontalAlign: 'right',
          legendConfig: { layout: 'vertical' },
        }}
        style={{ height: '320px' }}
      />
    </Widget>
  )
}
