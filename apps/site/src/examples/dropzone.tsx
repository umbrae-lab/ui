import { useState } from 'react'
import { Dropzone } from '@umbrae-lab/ui/components/dropzone'

export default function Demo() {
  const [file, setFile] = useState<File>()
  return (
    <Dropzone
      accept=".zip"
      file={file}
      onFileChange={setFile}
      maxBytes={32 * 1024 * 1024}
      description="ZIP 文件，最大 32 MiB，仅在本地预览"
    />
  )
}
