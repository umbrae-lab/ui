import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@umbrae-lab/ui/components/card'

export default function Demo() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>云端备份</CardTitle>
        <CardDescription>每天 02:00 自动运行</CardDescription>
      </CardHeader>
      <CardContent>共 12 份备份，占用 3.2 GB</CardContent>
    </Card>
  )
}
