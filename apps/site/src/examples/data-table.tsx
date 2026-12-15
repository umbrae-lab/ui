import { useState } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import { DataTable } from '@umbrae-lab/ui/components/data-table'

const nodes = [
  { name: '上海', used: 128, files: 720 },
  { name: '东京', used: 64, files: 384 },
  { name: '新加坡', used: 192, files: 886 },
  { name: '法兰克福', used: 96, files: 513 },
]
export default function Demo() {
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  return (
    <div className="grid min-w-0 w-full gap-3">
      <Button className="justify-self-start" size="sm" variant="outline" onClick={() => setLoading(!loading)}>
        {loading ? '显示数据' : '预览骨架屏'}
      </Button>
      <DataTable
        label="存储节点"
        rows={loading ? [] : nodes}
        loading={loading}
        rowKey={(node) => node.name}
        columns={[
          { key: 'name', title: '节点', cell: (node) => node.name },
          { key: 'used', title: '用量', cell: (node) => node.used + ' GB', compare: (a, b) => a.used - b.used },
        ]}
        expandedContent={(node) => '文件总数 ' + node.files}
        pagination={{ page, pageSize: 2, onPageChange: setPage }}
      />
    </div>
  )
}
