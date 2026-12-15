import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@umbrae-lab/ui/lib/utils'

type FilePickerProps = Omit<ComponentProps<'input'>, 'type' | 'defaultValue' | 'value' | 'multiple' | 'onChange'> & {
  file?: File
  onFileChange: (file: File | undefined) => void
  icon?: ReactNode
  label: ReactNode
  description?: ReactNode
}

/** 浏览器管理文件输入值，表单提供所选文件和说明。 */
export function FilePicker({ file, onFileChange, icon, label, description, className, ...props }: FilePickerProps) {
  return (
    <label
      htmlFor={props.id}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-lg border border-dashed p-4 text-sm transition-colors hover:bg-accent/40 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 has-disabled:cursor-not-allowed has-disabled:opacity-50',
        className,
      )}
    >
      {icon}
      <span className="grid min-w-0 gap-0.5">
        <span className="truncate font-medium">{file?.name ?? label}</span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </span>
      <input
        {...props}
        type="file"
        className="sr-only"
        onChange={(event) => onFileChange(event.currentTarget.files?.[0])}
      />
    </label>
  )
}
