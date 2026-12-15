import { LineChart, DonutChart } from '@umbrae-lab/ui/components/chart'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@umbrae-lab/ui/components/tabs'

export default function Demo() {
  return (
    <Tabs className="w-full max-w-md gap-4" defaultValue="line">
      <TabsList aria-label="图表类型">
        <TabsTrigger value="line">折线图</TabsTrigger>
        <TabsTrigger value="donut">环形图</TabsTrigger>
      </TabsList>
      <TabsContent value="line">
        <LineChart
          label="新增备份"
          data={[25, 46, 31, 56, 79, 63, 88].map((value, i) => ({ label: '周' + '一二三四五六日'[i], value }))}
        />
      </TabsContent>
      <TabsContent value="donut">
        <DonutChart
          label="备份总数"
          data={[
            { label: '完成', value: 360 },
            { label: '等待中', value: 18 },
          ]}
        />
      </TabsContent>
    </Tabs>
  )
}
