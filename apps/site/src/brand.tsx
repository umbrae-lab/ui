import { BrandLogo } from '@umbrae/ui/components/brand-logo'

export function UmiLogo({ className }: { className?: string }) {
  return <BrandLogo name="Umi UI" mark={<img src="/umi.svg" alt="" />} className={className} />
}
