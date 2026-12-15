import { FormAlert } from '@umbrae-lab/ui/components/form-alert'

export default function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <FormAlert variant="success" title="保存成功" />
      <FormAlert variant="warning" title="剩余空间较少" />
      <FormAlert variant="destructive" title="验证失败" description="请重新输入验证码。" />
    </div>
  )
}
