import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@umbrae-lab/ui/components/accordion'

export default function Demo() {
  return (
    <Accordion className="mt-12 w-full max-w-sm self-start" type="single" collapsible defaultValue="theme">
      <AccordionItem value="theme">
        <AccordionTrigger>怎样切换深色模式？</AccordionTrigger>
        <AccordionContent>点击页面右上角的主题按钮。</AccordionContent>
      </AccordionItem>
      <AccordionItem value="colors">
        <AccordionTrigger>怎样调整主色？</AccordionTrigger>
        <AccordionContent>打开主题页，选择颜色并复制生成的 CSS。</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
