import { EmptyState, LoadingState, StatusBlock } from '@umbrae-lab/ui/components/page-state'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@umbrae-lab/ui/components/tabs'

export default function Demo() {
  return (
    <Tabs defaultValue="empty" className="w-full max-w-xs items-center">
      <TabsList aria-label="页面状态">
        <TabsTrigger value="empty">空白</TabsTrigger>
        <TabsTrigger value="loading">加载</TabsTrigger>
        <TabsTrigger value="success">成功</TabsTrigger>
      </TabsList>
      <TabsContent value="empty" className="w-full">
        <EmptyState className="py-6" title="暂无备份" description="创建首份备份后，可在这里查看。" />
      </TabsContent>
      <TabsContent value="loading">
        <LoadingState className="py-8" />
      </TabsContent>
      <TabsContent value="success">
        <StatusBlock kind="success" title="备份完成" />
      </TabsContent>
    </Tabs>
  )
}
