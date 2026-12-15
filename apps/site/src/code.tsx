import { CodeBlock } from '@umbrae-lab/ui/components/code-block'

export function Code({ text, file }: { text: string; file: string }) {
  const language = file === '终端' ? 'bash' : file.split('.').at(-1)
  return <CodeBlock code={text} title={file} language={language} lineNumbers={language !== 'bash'} />
}
