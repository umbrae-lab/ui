import { Users } from 'lucide-react'
import { Statistic } from '@umbrae-lab/ui/components/statistic'

export default function Demo() {
  return (
    <Statistic
      className="w-full max-w-xs"
      label="活跃用户"
      value="1,284"
      icon={<Users size={18} />}
      description="近 7 天 · 较上周增长 12%"
    />
  )
}
