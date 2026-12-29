import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@umbrae-lab/ui/components/button'
import { CopyPageLinkButton } from '@/copy-page-link'
import { designPages, type DesignPage } from '@/design'
import { chapters } from './chapters'

export function DesignArticle({ page, prefix = '' }: { page: DesignPage; prefix?: '' | '/native' }) {
  const index = designPages.indexOf(page)
  const prevPage = designPages[index - 1]
  const nextPage = designPages[index + 1]
  const prev = prevPage
    ? { name: prevPage.name, url: prefix + prevPage.url }
    : { name: prefix ? '快速开始' : '使用指南', url: prefix + '/guide' }
  const next = nextPage
    ? { name: nextPage.name, url: prefix + nextPage.url }
    : { name: prefix ? 'Native 组件' : '组件总览', url: prefix + '/components' }
  const { sections } = chapters[page.id]
  return (
    <article className="@container min-w-0 wrap-anywhere">
      <div className="flex items-center justify-between gap-4">
        <h1 id="intro" className="text-3xl font-bold tracking-tight">
          {page.name}
        </h1>
        <CopyPageLinkButton />
      </div>
      <p className="mt-4 leading-7 text-muted-foreground">{page.description}</p>
      {sections.map(([id, title, Content]) => (
        <section key={id} className="mt-11 grid min-w-0 grid-cols-1 gap-4 leading-7">
          <h2 id={id} className="text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <Content />
        </section>
      ))}
      <nav className="mt-12 flex flex-wrap justify-between gap-2 border-t border-separator pt-6" aria-label="相邻章节">
        <Button asChild variant="outline">
          <Link to={prev.url}>
            <ArrowLeft />
            {prev.name}
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={next.url}>
            {next.name}
            <ArrowRight />
          </Link>
        </Button>
      </nav>
    </article>
  )
}
