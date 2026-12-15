import { PasswordInput } from '@umbrae-lab/ui/components/password-input'

export default function Demo() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput aria-label="示例密码" autoComplete="off" defaultValue="UmiDemo" />
    </div>
  )
}
