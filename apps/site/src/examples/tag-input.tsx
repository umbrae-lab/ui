import { useState } from 'react'
import { TagInput } from '@umbrae-lab/ui/components/tag-input'

export default function Demo() {
  const [tags, setTags] = useState(['openid'])
  return (
    <TagInput
      aria-label="授权范围"
      value={tags}
      onValueChange={setTags}
      suggestions={['profile', 'email']}
      placeholder="回车添加"
    />
  )
}
