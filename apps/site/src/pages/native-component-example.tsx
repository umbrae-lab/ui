import { useState, type ComponentType } from 'react'
import { Maximize2, RotateCcw, Smartphone } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@umbrae-lab/ui/components/tabs'
import { Code } from '@/code'
import { NativePreviewCanvas } from '@/native-preview/phone-frame'

const nativeDemos = import.meta.glob<ComponentType>('../native-examples/*.tsx', {
  eager: true,
  import: 'default',
})
const nativeExamples = import.meta.glob<string>('../native-examples/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const nativeSources = import.meta.glob<string>('../../../../packages/native/src/components/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
})

export function NativePreview({
  id,
  phoneFrame = false,
  compact = false,
}: {
  id: string
  phoneFrame?: boolean
  compact?: boolean
}) {
  const Demo = nativeDemos['../native-examples/' + id + '.tsx']
  if (!Demo) return null
  return (
    <NativePreviewCanvas phoneFrame={phoneFrame} compact={compact}>
      <Demo />
    </NativePreviewCanvas>
  )
}

export function NativeComponentExample({ id }: { id: string }) {
  const [phoneFrame, setPhoneFrame] = useState(true)
  const [version, setVersion] = useState(0)
  const [tab, setTab] = useState('preview')
  const exampleCode = nativeExamples['../native-examples/' + id + '.tsx'] ?? ''
  const sourceCode =
    nativeSources['../../../../packages/native/src/components/' + id + '.tsx'] ?? ''

  return (
    <Tabs className="gap-4" value={tab} onValueChange={setTab}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList aria-label="React Native 组件文档">
          <TabsTrigger value="preview">交互预览</TabsTrigger>
          <TabsTrigger value="example">示例代码</TabsTrigger>
          <TabsTrigger value="source">组件源码</TabsTrigger>
        </TabsList>
        {tab === 'preview' && (
          <div className="flex items-center gap-1">
            <Button
              title="手机画框预览"
              aria-label="手机画框预览"
              className="hidden sm:flex"
              aria-pressed={phoneFrame}
              size="icon-sm"
              variant={phoneFrame ? 'secondary' : 'ghost'}
              onClick={() => setPhoneFrame(true)}
            >
              <Smartphone />
            </Button>
            <Button
              title="宽画布预览"
              aria-label="宽画布预览"
              className="hidden sm:flex"
              aria-pressed={!phoneFrame}
              size="icon-sm"
              variant={phoneFrame ? 'ghost' : 'secondary'}
              onClick={() => setPhoneFrame(false)}
            >
              <Maximize2 />
            </Button>
            <Button
              title="重置预览"
              aria-label="重置预览"
              size="icon-sm"
              variant="ghost"
              onClick={() => setVersion(version + 1)}
            >
              <RotateCcw />
            </Button>
          </div>
        )}
      </div>
      <TabsContent
        value="preview"
        forceMount
        className="rounded-2xl border bg-muted/50 p-4 data-[state=inactive]:hidden sm:p-6"
      >
        <NativePreview key={version} id={id} phoneFrame={phoneFrame} />
      </TabsContent>
      <TabsContent value="example">
        <Code file={id + '.tsx'} text={exampleCode} />
      </TabsContent>
      <TabsContent value="source">
        <Code file={'@umbrae-lab/ui-native/components/' + id + '.tsx'} text={sourceCode} />
      </TabsContent>
    </Tabs>
  )
}
