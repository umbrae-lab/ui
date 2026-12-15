import { useState, type ComponentType } from 'react'
import { Monitor, RotateCcw, Smartphone } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@umbrae-lab/ui/components/tabs'
import { Code } from '@/code'

const demos = import.meta.glob<ComponentType>('../examples/*.tsx', { eager: true, import: 'default' })
const examples = import.meta.glob<string>('../examples/*.tsx', { eager: true, query: '?raw', import: 'default' })
const sources = import.meta.glob<string>('../../../../packages/ui/src/components/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
})

export function Preview({ id }: { id: string }) {
  const Demo = demos['../examples/' + id + '.tsx']
  return <Demo />
}

export function ComponentExample({ id }: { id: string }) {
  const [narrow, setNarrow] = useState(false)
  const [version, setVersion] = useState(0)
  const [tab, setTab] = useState('preview')
  return (
    <Tabs className="gap-4" value={tab} onValueChange={setTab}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList aria-label="组件文档">
          <TabsTrigger value="preview">交互预览</TabsTrigger>
          <TabsTrigger value="example">示例代码</TabsTrigger>
          <TabsTrigger value="source">组件源码</TabsTrigger>
        </TabsList>
        {tab === 'preview' && (
          <div className="flex items-center gap-1">
            <Button
              title="完整宽度"
              aria-label="完整宽度"
              className="hidden sm:flex"
              aria-pressed={!narrow}
              size="icon-sm"
              variant={narrow ? 'ghost' : 'secondary'}
              onClick={() => setNarrow(false)}
            >
              <Monitor />
            </Button>
            <Button
              title="窄屏预览"
              aria-label="窄屏预览"
              className="hidden sm:flex"
              aria-pressed={narrow}
              size="icon-sm"
              variant={narrow ? 'secondary' : 'ghost'}
              onClick={() => setNarrow(true)}
            >
              <Smartphone />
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
      <TabsContent value="preview" forceMount className="rounded-2xl border bg-muted/50 data-[state=inactive]:hidden">
        <div
          className={
            'mx-auto flex min-h-80 items-center justify-center rounded-2xl bg-background p-5 text-sm transition-[max-width] ' +
            (narrow ? 'max-w-[375px] border-x' : 'max-w-full')
          }
        >
          <Preview key={version} id={id} />
        </div>
      </TabsContent>
      <TabsContent value="example">
        <Code file={id + '.tsx'} text={examples['../examples/' + id + '.tsx']} />
      </TabsContent>
      <TabsContent value="source">
        <Code
          file={'@umbrae-lab/ui/components/' + id + '.tsx'}
          text={sources['../../../../packages/ui/src/components/' + id + '.tsx']}
        />
      </TabsContent>
    </Tabs>
  )
}

export function ComponentProps({ props }: { props: Record<string, string> }) {
  return (
    <dl className="divide-y divide-separator rounded-xl border">
      {Object.entries(props).map(([key, value]) => (
        <div key={key} className="grid gap-2 px-5 py-4 text-sm leading-6 sm:grid-cols-[minmax(0,1fr)_2fr]">
          <dt className="font-mono break-all text-primary">{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
