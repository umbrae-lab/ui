import { useState } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'

export default function Demo() {
  const [loading, setLoading] = useState(false)
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button
        loading={loading}
        onClick={() => {
          setLoading(true)
          setTimeout(() => setLoading(false), 1200)
        }}
      >
        {loading ? '保存中' : '保存'}
      </Button>
      <Button variant="outline">取消</Button>
      <Button variant="secondary">次要</Button>
      <Button variant="destructive">删除</Button>
      <Button variant="ghost">更多</Button>
      <Button variant="link">详情</Button>
      <Button disabled>禁用</Button>
    </div>
  )
}
