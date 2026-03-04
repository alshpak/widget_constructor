import { useState } from 'react'
import {
  SegmentedButton,
  SegmentedButtonItem,
  Table,
  TableHeaderRow,
  TableHeaderCell,
  TableRow,
  TableCell,
} from '@ui5/webcomponents-react'
import { Widget } from '../components/Widget'

type ListMode = 'orders' | 'returns'

const ordersData = [
  { number: 'ORD-0001', status: 'Open',      timeInStatus: '2 days',   createdOn: '2026-02-28' },
  { number: 'ORD-0002', status: 'Closed',    timeInStatus: '5 days',   createdOn: '2026-02-25' },
  { number: 'ORD-0003', status: 'Failed',    timeInStatus: '1 day',    createdOn: '2026-02-27' },
  { number: 'ORD-0004', status: 'Open',      timeInStatus: '3 days',   createdOn: '2026-02-26' },
  { number: 'ORD-0005', status: 'Closed',    timeInStatus: '10 days',  createdOn: '2026-02-20' },
  { number: 'ORD-0006', status: 'Open',      timeInStatus: '1 day',    createdOn: '2026-03-01' },
]

const returnsData = [
  { number: 'RET-0001', status: 'Requested',  timeInStatus: '1 day',   createdOn: '2026-03-01' },
  { number: 'RET-0002', status: 'Completed',  timeInStatus: '4 days',  createdOn: '2026-02-26' },
  { number: 'RET-0003', status: 'Cancelled',  timeInStatus: '2 days',  createdOn: '2026-02-28' },
  { number: 'RET-0004', status: 'Requested',  timeInStatus: '3 days',  createdOn: '2026-02-27' },
  { number: 'RET-0005', status: 'Completed',  timeInStatus: '7 days',  createdOn: '2026-02-23' },
]

export function OrdersReturnsList() {
  const [mode, setMode] = useState<ListMode>('orders')
  const rows = mode === 'orders' ? ordersData : returnsData

  return (
    <Widget>
      <div style={{ padding: '0.5rem 1rem 0.5rem' }}>
        <SegmentedButton
          onSelectionChange={(e) =>
            setMode(e.detail.selectedItems[0]?.getAttribute('data-key') as ListMode)
          }
        >
          <SegmentedButtonItem selected={mode === 'orders'} data-key="orders">
            Orders
          </SegmentedButtonItem>
          <SegmentedButtonItem selected={mode === 'returns'} data-key="returns">
            Returns
          </SegmentedButtonItem>
        </SegmentedButton>
      </div>
      <Table
        headerRow={
          <TableHeaderRow>
            <TableHeaderCell>Order Number</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Time In Status</TableHeaderCell>
            <TableHeaderCell>Created On</TableHeaderCell>
          </TableHeaderRow>
        }
      >
        {rows.map((row) => (
          <TableRow key={row.number}>
            <TableCell>{row.number}</TableCell>
            <TableCell>{row.status}</TableCell>
            <TableCell>{row.timeInStatus}</TableCell>
            <TableCell>{row.createdOn}</TableCell>
          </TableRow>
        ))}
      </Table>
    </Widget>
  )
}
