import { Badge } from '@umbrae-lab/ui/components/badge'

export default function Demo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge>推荐</Badge>
      <Badge variant="soft">测试版</Badge>
      <Badge variant="secondary">草稿</Badge>
      <Badge variant="outline">公开</Badge>
      <Badge variant="success">在线</Badge>
      <Badge variant="warning">审核中</Badge>
      <Badge variant="destructive">失败</Badge>
    </div>
  )
}
