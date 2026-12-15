import { useId, useState } from 'react'
import { UploadCloud, X } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { FilePicker } from '@umbrae-lab/ui/components/file-picker'

interface DropzoneProps {
  file?: File
  onFileChange: (file: File | undefined) => void
  accept?: string
  description?: string
  disabled?: boolean
  maxBytes?: number
}

export function Dropzone({ file, onFileChange, accept, description, disabled, maxBytes }: DropzoneProps) {
  const [error, setError] = useState('')
  const id = useId()
  function choose(next?: File) {
    if (!next || disabled) return
    if (maxBytes !== undefined && next.size > maxBytes) {
      setError('文件超过大小限制')
      return
    }
    const formats = accept
      ?.toLowerCase()
      .split(',')
      .map((format) => format.trim())
      .filter(Boolean)
    if (
      formats?.length &&
      !formats.some((format) =>
        format.startsWith('.')
          ? next.name.toLowerCase().endsWith(format)
          : format.endsWith('/*')
            ? next.type.startsWith(format.slice(0, -1))
            : next.type === format,
      )
    ) {
      setError('请选择支持的文件格式')
      return
    }
    setError('')
    onFileChange(next)
  }
  return (
    <div className="grid w-full min-w-0 gap-2">
      <div
        className="flex min-w-0 items-center gap-2"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          if (disabled) return
          if (event.dataTransfer.files.length !== 1) setError('每次请选择一个文件')
          else choose(event.dataTransfer.files[0])
        }}
      >
        <FilePicker
          id={id}
          file={file}
          onFileChange={choose}
          accept={accept}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? id + '-error' : undefined}
          className="min-w-0 flex-1"
          label="点击选择或拖入文件"
          description={description}
          onClick={(event) => {
            event.currentTarget.value = ''
          }}
          icon={<UploadCloud className="size-5 shrink-0 text-primary" />}
        />
        {file && (
          <Button
            type="button"
            aria-label="移除文件"
            disabled={disabled}
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              setError('')
              onFileChange(undefined)
            }}
          >
            <X />
          </Button>
        )}
      </div>
      {error && (
        <p id={id + '-error'} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
