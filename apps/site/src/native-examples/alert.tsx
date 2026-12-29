import { Alert, AlertDescription, AlertTitle } from '@umbrae-lab/ui-native/components/alert'
import { Button } from '@umbrae-lab/ui-native/components/button'
import { useState } from 'react'
import { View } from 'react-native'

export default function Demo() {
  const [retried, setRetried] = useState(false)

  return (
    <View className="w-full max-w-xs gap-2.5">
      <Alert variant="info">
        <AlertTitle>发现新版兼容层</AlertTitle>
        <AlertDescription>Umeshu 1.4 已就绪，优化了 ARM64 渲染帧率稳定性。</AlertDescription>
      </Alert>

      <Alert
        variant="success"
        title="云存档同步完成"
        description="已上传 3 份最新存档至 WebDAV。"
      />

      <Alert
        variant={retried ? 'success' : 'destructive'}
        title={retried ? '连接已恢复' : '元数据拉取失败'}
        description={retried ? 'VNDB 服务响应正常。' : '无法访问远端接口，请检查代理或稍后重试。'}
        action={
          <Button
            size="sm"
            variant={retried ? 'soft' : 'destructive-soft'}
            onPress={() => setRetried((prev) => !prev)}
          >
            {retried ? '重置' : '重试'}
          </Button>
        }
      />
    </View>
  )
}
