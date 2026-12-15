import { Waves } from 'lucide-react'
import { BrandLogo } from '@umbrae-lab/ui/components/brand-logo'

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <BrandLogo name="Umi UI" mark={<img src="/umi.svg" alt="" />} className="text-3xl" />
      <BrandLogo name="Sea Glass" mark={<Waves className="text-primary" />} />
      <BrandLogo name="Sea Glass" mark={<Waves className="text-primary" />} compact />
    </div>
  )
}
