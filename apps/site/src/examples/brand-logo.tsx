import { Moon } from 'lucide-react'
import { BrandLogo } from '@umbrae-lab/ui/components/brand-logo'

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <BrandLogo name="LunaBox" mark={<Moon className="text-primary" />} />
      <BrandLogo name="LunaBox" mark={<Moon className="text-primary" />} compact />
    </div>
  )
}
