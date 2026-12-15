import { Info } from 'lucide-react'
import { Alert, AlertTitle, AlertDescription } from '@umbrae-lab/ui/components/alert'

export default function Demo() {
  return (
    <Alert className="max-w-sm">
      <Info />
      <AlertTitle>发现新版本</AlertTitle>
      <AlertDescription>重启应用即可完成更新。</AlertDescription>
    </Alert>
  )
}
