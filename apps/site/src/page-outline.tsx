import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'

export type Section = [id: string, label: string]

export function PageOutline({ sections }: { sections: Section[] }) {
  const { pathname, hash } = useLocation()
  const [active, setActive] = useState(sections[0][0])

  useEffect(() => {
    const headings = sections.map(([id]) => document.getElementById(id))
    const target = headings.find((heading) => heading && '#' + heading.id === hash)
    const update = () => {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      // 较短的章节可能在页面底部同时可见，此时优先标记用户点击的章节。
      if (atEnd && target && target.getBoundingClientRect().top >= 90) {
        setActive(target.id)
        return
      }
      const heading =
        atEnd && window.scrollY > 0
          ? headings.at(-1)
          : headings.findLast((element) => element && element.getBoundingClientRect().top <= 112)
      setActive(heading?.id ?? sections[0][0])
    }
    update()
    window.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [sections, pathname, hash])

  return (
    <nav aria-label="本页目录" className="sticky top-24 hidden self-start text-sm text-muted-foreground xl:block">
      <p className="mb-4 font-medium">本页目录</p>
      <div className="grid gap-3">
        {sections.map(([id, label]) => (
          <Link
            key={id}
            to={{ pathname, hash: '#' + id }}
            aria-current={id === active ? 'location' : undefined}
            className="transition-colors hover:text-foreground aria-[current]:font-medium aria-[current]:text-foreground"
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
