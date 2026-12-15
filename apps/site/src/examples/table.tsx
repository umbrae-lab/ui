import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@umbrae-lab/ui/components/table'

export default function Demo() {
  return (
    <Table aria-label="存储用量">
      <TableHeader>
        <TableRow>
          <TableHead>节点</TableHead>
          <TableHead>用量</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>上海</TableCell>
          <TableCell>128 GB</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>东京</TableCell>
          <TableCell>64 GB</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
