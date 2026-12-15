import {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockContent,
  CodeBlockLine,
} from '@umbrae-lab/ui/components/code-block'

export default function Demo() {
  return (
    <div className="grid w-full min-w-0 gap-4">
      <CodeBlock
        title="client.json"
        language="json"
        lineNumbers
        wrap
        code='{"name":"LunaBox","enabled":true,"priority":2,"tags":["desktop","sync"]}'
      />
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>配置变更</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent wrap>
          <CodeBlockLine>name = "LunaBox"</CodeBlockLine>
          <CodeBlockLine variant="removed">priority = 1</CodeBlockLine>
          <CodeBlockLine variant="added">priority = 2</CodeBlockLine>
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
