import { Input } from '@umbrae-lab/ui/components/input'

export default function Demo() {
  return (
    <div className="grid w-full max-w-xs gap-3">
      <Input aria-label="邮箱" type="email" placeholder="name@example.com" />
      <Input aria-label="无效输入" aria-invalid defaultValue="name@" />
      <Input aria-label="禁用示例" disabled placeholder="禁用状态" />
    </div>
  )
}
