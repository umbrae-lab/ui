import { useLayoutEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { Button } from '@umbrae-lab/ui/components/button'
import { EmptyState } from '@umbrae-lab/ui/components/page-state'
import { SearchInput } from '@umbrae-lab/ui/components/search-input'
import { catalog, categories, matches } from '@/catalog'
import { CopyPageLinkButton } from '@/copy-page-link'
import { designPages } from '@/design'
import { DocNavigation } from '@/doc-navigation'
import { matchesNative, nativeCatalog, nativeCategories } from '@/native-catalog'
import type { Section } from '@/page-outline'
import type { ThemeProps } from '@/theme'
import { ComponentExample, ComponentProps, Preview } from './component-example'
import { DesignArticle } from './design/article'
import { chapters } from './design/chapters'
import { Guide } from './guide'
import { NativeComponentExample, NativePreview } from './native-component-example'
import { NativeGuide } from './native-guide'
import { Theme } from './theme'

type Item = (typeof catalog)[number]
type NativeItem = (typeof nativeCatalog)[number]

function Overview() {
  const [category, setCategory] = useState('全部')
  const [query, setQuery] = useState('')
  const filtered = catalog.filter(
    (item) => (category === '全部' || item.group === category) && matches(item, query),
  )
  return (
    <div className="@container">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-3xl font-bold">
          组件总览 <span className="text-lg font-medium text-muted-foreground">{filtered.length}</span>
        </h1>
        <div className="w-full sm:w-72">
          <SearchInput
            aria-label="搜索组件"
            placeholder="按名称或用途搜索…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={() => setQuery('')}
          />
        </div>
      </div>
      <div className="mt-6 mb-8 flex flex-wrap gap-2">
        {['全部', ...categories].map((group) => (
          <Button
            key={group}
            size="sm"
            aria-pressed={category === group}
            variant={group === category ? 'default' : 'secondary'}
            onClick={() => setCategory(group)}
          >
            {group}
          </Button>
        ))}
      </div>
      <div className="grid gap-5 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
        {filtered.map((item) => (
          <section
            key={item.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-xs"
          >
            <Link
              to={item.url}
              className="group flex items-center gap-2.5 border-b border-separator px-5 py-4 text-sm hover:bg-primary-soft-hover"
            >
              <item.Icon className="size-4 shrink-0 text-primary" />
              <div className="flex min-w-0 items-baseline gap-2">
                <h2 className="shrink-0 font-semibold">{item.name}</h2>
                <span className="truncate text-xs text-muted-foreground">{item.title}</span>
              </div>
              <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
            </Link>
            <div className="flex min-h-56 flex-1 items-center justify-center bg-muted/20 p-5 text-sm">
              <Preview id={item.id} />
            </div>
          </section>
        ))}
      </div>
      {!filtered.length && (
        <EmptyState
          title="未找到匹配的组件"
          action={
            <Button
              variant="outline"
              onClick={() => {
                setCategory('全部')
                setQuery('')
              }}
            >
              清除筛选
            </Button>
          }
        />
      )}
    </div>
  )
}

function NativeOverview() {
  const [category, setCategory] = useState('全部')
  const [query, setQuery] = useState('')
  const filtered = nativeCatalog.filter(
    (item) => (category === '全部' || item.group === category) && matchesNative(item, query),
  )
  return (
    <div className="@container">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-3xl font-bold">
          Native 组件{' '}
          <span className="text-lg font-medium text-muted-foreground">{filtered.length}</span>
        </h1>
        <div className="w-full sm:w-72">
          <SearchInput
            aria-label="搜索 Native 组件"
            placeholder="按名称或用途搜索…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={() => setQuery('')}
          />
        </div>
      </div>
      <div className="mt-6 mb-8 flex flex-wrap gap-2">
        {['全部', ...nativeCategories].map((group) => (
          <Button
            key={group}
            size="sm"
            aria-pressed={category === group}
            variant={group === category ? 'default' : 'secondary'}
            onClick={() => setCategory(group)}
          >
            {group}
          </Button>
        ))}
      </div>
      <div className="grid gap-5 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
        {filtered.map((item) => (
          <section
            key={item.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-xs"
          >
            <Link
              to={item.url}
              className="group flex items-center gap-2.5 border-b border-separator px-5 py-4 text-sm hover:bg-primary-soft-hover"
            >
              <item.Icon className="size-4 shrink-0 text-primary" />
              <div className="flex min-w-0 items-baseline gap-2">
                <h2 className="shrink-0 font-semibold">{item.name}</h2>
                <span className="truncate text-xs text-muted-foreground">{item.title}</span>
              </div>
              <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
            </Link>
            <div className="flex min-h-56 flex-1 items-center justify-center bg-muted/20">
              <NativePreview id={item.id} compact />
            </div>
          </section>
        ))}
      </div>
      {!filtered.length && (
        <EmptyState
          title="未找到匹配的 Native 组件"
          action={
            <Button
              variant="outline"
              onClick={() => {
                setCategory('全部')
                setQuery('')
              }}
            >
              清除筛选
            </Button>
          }
        />
      )}
    </div>
  )
}

function Detail({ item }: { item: Item }) {
  const index = catalog.indexOf(item)
  const prev = catalog[index - 1]
  const next = catalog[index + 1]
  return (
    <article className="min-w-0">
      <div className="flex items-center justify-between gap-4">
        <h1 id="intro" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-3xl font-bold tracking-tight">
          <span>{item.name}</span>
          <span className="text-lg font-medium text-muted-foreground">{item.title}</span>
        </h1>
        <CopyPageLinkButton />
      </div>
      <p className="mt-3 text-muted-foreground">{item.description}</p>
      <div id="example" className="mt-8">
        <ComponentExample id={item.id} />
      </div>
      <h2 id="props" className="mt-10 mb-4 text-xl font-semibold">
        常用属性
      </h2>
      <ComponentProps props={item.props} />
      <nav className="mt-10 flex flex-wrap justify-between gap-3">
        {prev && (
          <Button variant="outline" asChild>
            <Link to={prev.url}>
              <ArrowLeft />
              {prev.name}
            </Link>
          </Button>
        )}
        {next && (
          <Button className="ml-auto" variant="outline" asChild>
            <Link to={next.url}>
              {next.name}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </nav>
    </article>
  )
}

function NativeDetail({ item }: { item: NativeItem }) {
  const index = nativeCatalog.indexOf(item)
  const prev = nativeCatalog[index - 1]
  const next = nativeCatalog[index + 1]
  return (
    <article className="min-w-0">
      <div className="flex items-center justify-between gap-4">
        <h1 id="intro" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-3xl font-bold tracking-tight">
          <span>{item.name}</span>
          <span className="text-lg font-medium text-muted-foreground">{item.title}</span>
        </h1>
        <CopyPageLinkButton />
      </div>
      <p className="mt-3 text-muted-foreground">{item.description}</p>
      <div id="example" className="mt-8">
        <NativeComponentExample id={item.id} />
      </div>
      <h2 id="props" className="mt-10 mb-4 text-xl font-semibold">
        常用属性
      </h2>
      <ComponentProps props={item.props} />
      <nav className="mt-10 flex flex-wrap justify-between gap-3">
        {prev && (
          <Button variant="outline" asChild>
            <Link to={prev.url}>
              <ArrowLeft />
              {prev.name}
            </Link>
          </Button>
        )}
        {next && (
          <Button className="ml-auto" variant="outline" asChild>
            <Link to={next.url}>
              {next.name}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </nav>
    </article>
  )
}

const guideSections: Section[] = [
  ['intro', '简介'],
  ['install', '在工作区中使用'],
  ['styles', '启用样式'],
  ['usage', '按文件导入组件'],
  ['admin', '后台组件选用'],
]
const nativeGuideSections: Section[] = [
  ['intro', '简介'],
  ['install', '安装依赖'],
  ['styles', '启用样式'],
  ['provider', '挂载 Provider'],
  ['usage', '按文件导入组件'],
  ['architecture', '动画与定位依赖'],
]
const themeSections: Section[] = [
  ['intro', '主题设置'],
  ['brand', '品牌色阶'],
  ['colors', '语义颜色'],
]
const componentSections: Section[] = [
  ['intro', '简介'],
  ['example', '预览与代码'],
  ['props', '常用属性'],
]

const pageSections: Partial<Record<string, Section[]>> = {
  '/guide': guideSections,
  '/native/guide': nativeGuideSections,
  '/theme': themeSections,
  '/native/theme': themeSections,
}

export default function Docs(props: ThemeProps) {
  const { pathname, hash, key } = useLocation()
  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [hash, key])
  const isNative = pathname.startsWith('/native')
  const normalizedPathname = isNative ? pathname.slice('/native'.length) || '/' : pathname
  const design = designPages.find((page) => page.url === normalizedPathname)
  const item = isNative ? undefined : catalog.find((entry) => entry.url === pathname)
  const nativeItem = isNative ? nativeCatalog.find((entry) => entry.url === pathname) : undefined
  const sections = design
    ? chapters[design.id].outline
    : item || nativeItem
      ? componentSections
      : pageSections[pathname]
  return (
    <DocNavigation sections={sections}>
      {design ? (
        <DesignArticle key={pathname} page={design} prefix={isNative ? '/native' : ''} />
      ) : pathname === '/components' ? (
        <Overview />
      ) : pathname === '/native/components' ? (
        <NativeOverview />
      ) : pathname === '/guide' ? (
        <Guide />
      ) : pathname === '/native/guide' ? (
        <NativeGuide />
      ) : pathname === '/theme' || pathname === '/native/theme' ? (
        <Theme {...props} />
      ) : item ? (
        <Detail key={item.id} item={item} />
      ) : nativeItem ? (
        <NativeDetail key={nativeItem.id} item={nativeItem} />
      ) : (
        <EmptyState
          title="找不到该文档"
          action={<Link to={isNative ? '/native/components' : '/components'}>返回组件总览</Link>}
        />
      )}
    </DocNavigation>
  )
}
