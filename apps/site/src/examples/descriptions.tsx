import { Descriptions } from '@umbrae-lab/ui/components/descriptions'
import { Badge } from '@umbrae-lab/ui/components/badge'

export default function Demo() {
  return (
    <Descriptions
      items={[
        { label: '项目', value: 'LunaBox' },
        { label: '状态', value: <Badge variant="success">正常</Badge> },
        { label: '存储容量', value: '128 GB', fullWidth: true },
      ]}
    />
  )
}
