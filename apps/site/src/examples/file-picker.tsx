import { useState } from 'react'
import { Upload } from 'lucide-react'
import { FilePicker } from '@umbrae-lab/ui/components/file-picker'

export default function Demo() {
  const [file, setFile] = useState<File>()
  return (
    <FilePicker
      className="w-full max-w-xs"
      label="选择图片"
      description="仅在本地展示文件名"
      icon={<Upload size={18} />}
      accept="image/*"
      file={file}
      onFileChange={setFile}
    />
  )
}
