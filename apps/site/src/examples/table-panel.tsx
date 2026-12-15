import { useState } from 'react'
import { TablePanel } from '@umbrae-lab/ui/components/table-panel'
import { DataTable } from '@umbrae-lab/ui/components/data-table'

export default function Demo() {
  const [query, setQuery] = useState('')
  const nodes = ['上海', '东京', '新加坡'].filter((node) => node.includes(query))
  return (
    <TablePanel title="节点列表" count={nodes.length} search={{ value: query, onChange: setQuery }}>
      <DataTable
        label="节点"
        rows={nodes}
        rowKey={(node) => node}
        columns={[{ key: 'name', title: '名称', cell: (node) => node }]}
      />
    </TablePanel>
  )
}
