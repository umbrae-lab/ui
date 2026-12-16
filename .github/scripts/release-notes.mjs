import { readFileSync } from 'node:fs'

const tag = process.argv[2]

function readChangelog(locale, headings) {
  const file = `changelog/${tag}/${locale}.md`
  const text = readFileSync(file, 'utf8').trim()
  const sections = text.split(/^## /m)
  const intro = sections.shift()
  if (intro || sections.length !== headings.length) {
    throw new Error(`${file} must contain exactly these sections in order: ${headings.join(', ')}`)
  }
  for (const [index, heading] of headings.entries()) {
    const [title, ...body] = sections[index].split(/\r?\n/)
    if (title.trim() !== heading || !body.join('\n').trim()) {
      throw new Error(`${file} requires a nonempty "## ${heading}" section at position ${index + 1}`)
    }
  }
  return text
}

const chinese = readChangelog('zh-CN', ['新增', '优化', '修复'])
const english = readChangelog('en', ['Added', 'Improved', 'Fixed'])
console.log(`# 简体中文\n\n${chinese}\n\n# English\n\n${english}`)
