import { useState } from 'react'
import {
  ArrowRight,
  BookHeart,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Cloud,
  Gamepad2,
  Heart,
  Library,
  Languages,
  Plus,
  Save,
  SlidersHorizontal,
  Timer,
} from 'lucide-react'
import { Link } from 'react-router'
import { UserAvatar } from '@umbrae-lab/ui/components/avatar'
import { Button } from '@umbrae-lab/ui/components/button'
import { Card, CardTitle } from '@umbrae-lab/ui/components/card'
import { Checkbox } from '@umbrae-lab/ui/components/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@umbrae-lab/ui/components/dialog'
import { Dropzone } from '@umbrae-lab/ui/components/dropzone'
import { Input } from '@umbrae-lab/ui/components/input'
import { Label } from '@umbrae-lab/ui/components/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@umbrae-lab/ui/components/select'
import { Switch } from '@umbrae-lab/ui/components/switch'
import { TagInput } from '@umbrae-lab/ui/components/tag-input'
import { Tooltip, TooltipContent, TooltipTrigger } from '@umbrae-lab/ui/components/tooltip'
import { UmbraLogo } from '@/brand'

const games = [
  {
    name: 'ATRI',
    subtitle: '-My Dear Moments-',
    time: '12 小时 36 分',
    status: '在玩',
    src: '/galgame/atri.jpg',
    alt: '亚托莉提着鞋，在飞溅的水花中微笑',
    thumbnail: '[&_img]:object-right',
  },
  {
    name: '苍之彼方的四重奏',
    subtitle: '蒼の彼方のフォーリズム',
    time: '23 小时 08 分',
    status: '通关',
    src: '/galgame/cangbi.webp',
    alt: '粉色长发的少女迎着光微笑',
    thumbnail: '[&_img]:object-right',
  },
  {
    name: '素晴日',
    subtitle: '素晴らしき日々',
    time: '尚未游玩',
    status: '想玩',
    src: '/galgame/wonderful-days.jpg',
    alt: '蓝天白云下，黑裙少女站在屋顶的围栏旁',
    thumbnail: '[&_img]:object-left',
  },
]

type GalleryProps = { index: number; onSelect: (index: number) => void }

function GameLibrary({ index, onSelect }: GalleryProps) {
  const [library, setLibrary] = useState(() =>
    games.map(({ name, time, status, src }) => ({ name, time, status, src })),
  )
  const [open, setOpen] = useState(false)

  return (
    <Card className="w-full gap-5 p-5 lg:p-6">
      <div className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Gamepad2 size={20} />
          我的游戏库
        </CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <Plus />
              入库
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>添加游戏</DialogTitle>
            <DialogDescription>游戏仅保留在本次预览中，刷新页面后清除。</DialogDescription>
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault()
                const name = String(new FormData(event.currentTarget).get('name')).trim()
                setLibrary([...library, { name, time: '尚未游玩', status: '想玩', src: '' }])
                setOpen(false)
              }}
            >
              <Label htmlFor="game-name">游戏名称</Label>
              <Input id="game-name" name="name" required pattern=".*\S.*" placeholder="请输入游戏名称" />
              <Button>加入游戏库</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      {library.map(({ name, time, src, status }, i) => (
        <div key={i} className="flex items-center gap-3">
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left enabled:hover:text-primary aria-pressed:text-primary-soft-foreground"
            disabled={!src}
            aria-label={src ? '查看《' + name + '》的 CG' : name}
            aria-pressed={src ? i === index : undefined}
            onClick={() => onSelect(i)}
          >
            <UserAvatar
              name={name}
              src={src}
              className={'size-11 rounded-lg [&_img]:object-cover ' + (games[i]?.thumbnail ?? '')}
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block truncate text-xs leading-5 text-muted-foreground">{time}</span>
            </span>
          </button>
          <Select defaultValue={status}>
            <SelectTrigger size="sm" className="gap-1.5 px-2 text-xs" aria-label={name + ' 的游玩状态'}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['想玩', '在玩', '搁置', '通关'].map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </Card>
  )
}

function Gallery({ index, onSelect }: GalleryProps) {
  const [likes, setLikes] = useState<number[]>([])
  const liked = likes.includes(index)
  const game = games[index]
  return (
    <Card className="w-full gap-0 overflow-hidden p-2">
      <div className="relative">
        <img className="aspect-[4/3] w-full rounded-lg object-cover object-right" src={game.src} alt={game.alt} />
        <Button
          aria-label="收藏 CG"
          aria-pressed={liked}
          size="icon-sm"
          variant="ghost"
          className="absolute top-3 left-3 rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-md hover:bg-black/50 hover:text-white"
          onClick={() => setLikes(liked ? likes.filter((n) => n !== index) : [...likes, index])}
        >
          <Heart className={liked ? 'fill-rose-400 text-rose-400' : ''} />
        </Button>
      </div>
      <div className="flex items-center gap-2 px-3 pt-4 pb-3">
        <div className="mr-auto" aria-live="polite">
          <CardTitle className="leading-6">{game.name}</CardTitle>
          <p className="text-xs leading-5 text-muted-foreground">{game.subtitle}</p>
        </div>
        <Button
          size="icon-sm"
          variant="outline"
          aria-label="上一张 CG"
          onClick={() => onSelect((index + games.length - 1) % games.length)}
        >
          <ChevronLeft />
        </Button>
        <Button
          size="icon-sm"
          variant="outline"
          aria-label="下一张 CG"
          onClick={() => onSelect((index + 1) % games.length)}
        >
          <ChevronRight />
        </Button>
      </div>
    </Card>
  )
}

const syncOptions = [
  {
    Icon: Library,
    title: '游戏收藏',
    text: '在各台设备间同步游戏列表',
    enabled: true,
    color: 'bg-sky-400/15 text-sky-600 dark:text-sky-300',
  },
  {
    Icon: Save,
    title: '云存档',
    text: '退出游戏时保存最新进度',
    enabled: true,
    color: 'bg-violet-400/15 text-violet-600 dark:text-violet-300',
  },
  {
    Icon: Timer,
    title: '游玩记录',
    text: '合并各台设备的游玩时长',
    enabled: false,
    color: 'bg-rose-400/15 text-rose-600 dark:text-rose-300',
  },
]

function CloudSync() {
  return (
    <div className="grid w-full max-w-72 gap-4">
      <h2 className="flex items-center gap-2 font-semibold">
        <Cloud size={20} />
        云端同步
      </h2>
      {syncOptions.map(({ Icon, title, text, enabled, color }) => (
        <div key={title} className="flex min-h-11 items-center gap-3">
          <div className={'grid size-10 shrink-0 place-items-center rounded-lg ' + color}>
            <Icon size={19} />
          </div>
          <div className="flex-1">
            <Label htmlFor={title} className="leading-5">
              {title}
            </Label>
            <p className="text-xs leading-5 text-muted-foreground">{text}</p>
          </div>
          <Switch id={title} defaultChecked={enabled} />
        </div>
      ))}
    </div>
  )
}

const tasks = ['通关《苍之彼方的四重奏》', '收集《ATRI》的全部 CG', '开始《素晴日》第一章']

function Walkthrough() {
  const [done, setDone] = useState([tasks[0]])
  return (
    <Card className="w-full max-w-xs gap-4 p-6">
      <div className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <BookHeart size={18} />
          攻略手帐
        </CardTitle>
        <span className="text-sm text-muted-foreground">
          {done.length} / {tasks.length}
        </span>
      </div>
      {tasks.map((task) => (
        <Label key={task} className="gap-3 has-[[aria-checked=true]]:text-muted-foreground">
          <Checkbox
            checked={done.includes(task)}
            onCheckedChange={(checked) => setDone(checked ? [...done, task] : done.filter((t) => t !== task))}
          />
          <span className={done.includes(task) ? 'line-through' : ''}>{task}</span>
        </Label>
      ))}
    </Card>
  )
}

const minutes = [45, 90, 30, 120, 75, 180, 135]
const total = minutes.reduce((sum, value) => sum + value, 0)
const longest = Math.max(...minutes)

function Playtime() {
  return (
    <div className="grid w-full max-w-72 gap-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <Clock3 size={18} />
          本周游玩
        </h2>
        <span className="text-sm text-muted-foreground">
          {Math.floor(total / 60)} 小时 {total % 60} 分
        </span>
      </div>
      <div className="flex h-20 gap-2">
        {minutes.map((value, i) => (
          <Tooltip key={i}>
            <TooltipTrigger asChild>
              <div tabIndex={0} className="group flex flex-1 flex-col items-center gap-2 text-xs text-muted-foreground">
                <div className="flex w-full flex-1 items-end">
                  <span
                    className="w-full rounded-sm bg-primary/55 group-hover:bg-primary group-focus:bg-primary data-[peak=true]:bg-primary"
                    data-peak={value === longest}
                    style={{ height: (value / longest) * 100 + '%' }}
                  />
                </div>
                周{'一二三四五六日'[i]}
                <span className="sr-only">{value} 分钟</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>{value} 分钟</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}

function GameTags() {
  const [tags, setTags] = useState(['纯爱', '校园'])
  return (
    <div className="grid w-full max-w-72 gap-3">
      <Label htmlFor="game-tags">偏好标签</Label>
      <TagInput
        id="game-tags"
        value={tags}
        onValueChange={setTags}
        suggestions={['日常', '悬疑', '奇幻', '治愈']}
        placeholder="回车添加"
      />
    </div>
  )
}

function Plugin() {
  const [installed, setInstalled] = useState(false)
  return (
    <Card className="w-full max-w-xs flex-row items-center gap-3 p-5">
      <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-soft-foreground">
        <Languages size={22} />
      </div>
      <div className="min-w-0 flex-1">
        <CardTitle className="text-sm leading-6">日文注音</CardTitle>
        <p className="text-xs text-muted-foreground">LunaBox 插件</p>
      </div>
      <Button size="sm" variant={installed ? 'outline' : 'default'} onClick={() => setInstalled(!installed)}>
        {installed ? '卸载' : '安装'}
      </Button>
    </Card>
  )
}

function CloudStorage() {
  return (
    <div className="grid w-full max-w-72 gap-3">
      <div className="flex items-center justify-between text-sm">
        <h2 className="font-medium">云端空间</h2>
        <span className="text-muted-foreground">7.6 GB / 10 GB</span>
      </div>
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted">
        <span className="w-[42%] bg-brand-500" />
        <span className="w-[23%] bg-indigo-400" />
        <span className="w-[11%] bg-amber-400" />
      </div>
      <p className="text-xs text-muted-foreground">存档 4.2 GB · 截图 2.3 GB · 其他 1.1 GB</p>
    </div>
  )
}

function SaveImport() {
  const [file, setFile] = useState<File>()
  return (
    <div className="grid w-full max-w-72 gap-3 lg:order-last">
      <h2 className="text-sm font-medium">导入存档</h2>
      <Dropzone accept=".zip" file={file} onFileChange={setFile} description="ZIP 格式，仅在本地预览" />
    </div>
  )
}

export default function Home() {
  const [index, setIndex] = useState(0)
  return (
    <main className="pb-20">
      <section className="flex flex-col items-center px-4 py-20 text-center sm:py-28 lg:py-[clamp(5rem,15svh,9rem)]">
        <h1 className="flex flex-col items-center gap-[0.08em] text-[min(11vw,4.75rem)] leading-[1.12] font-bold tracking-tight whitespace-nowrap">
          <span className="flex items-center gap-[0.16em]">
            构建
            <UmbraLogo className="h-[1em]" />
            的
          </span>
          <span className="flex items-center gap-[0.1em] text-muted-foreground">
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="size-[0.82em] -rotate-[9deg] fill-white drop-shadow-md"
            >
              <rect x="4" y="8" width="56" height="48" rx="10" className="fill-brand-400 stroke-white" strokeWidth="4" />
              <circle cx="14" cy="17" r="2.5" />
              <circle cx="22" cy="17" r="2.5" />
              <circle cx="30" cy="17" r="2.5" />
              <path d="M5 25h54M22 25v30" className="stroke-white" strokeWidth="3.5" />
            </svg>
            界面与
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="size-[0.82em] -rotate-12 stroke-white drop-shadow-md"
              strokeWidth="4"
              strokeLinejoin="round"
            >
              <path className="fill-amber-400" d="M26 9Q30 31 49 35Q30 39 26 60Q22 39 3 35Q22 31 26 9Z" />
              <path className="fill-amber-300" d="M51 4Q53 13 61 15Q53 17 51 26Q49 17 41 15Q49 13 51 4Z" />
            </svg>
            体验
          </span>
        </h1>
        <p className="mt-6 text-base leading-relaxed text-balance text-foreground/70 sm:text-xl">
          覆盖 Web（Radix UI）与 React Native（Reanimated）的 Tailwind CSS v4 组件库
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 sm:mt-10">
          <Button asChild size="lg" className="h-11 text-base">
            <Link to="/guide">开始使用</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11 text-base has-[>svg]:px-5">
            <Link to="/components">
              Web 组件
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="h-11 text-base has-[>svg]:px-5">
            <Link to="/native/guide">
              React Native
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
      <section
        aria-label="LunaBox 组件组合示例"
        className="showcase mx-auto grid max-w-md items-start justify-items-center gap-8 px-5 sm:max-w-3xl sm:grid-cols-2 lg:max-w-6xl lg:grid-cols-3 lg:px-6"
      >
        <div className="flex w-full min-w-0 flex-col items-center gap-8">
          <GameLibrary index={index} onSelect={setIndex} />
          <Playtime />
          <Walkthrough />
        </div>
        <div className="flex w-full min-w-0 flex-col items-center gap-8 max-sm:order-first">
          <Gallery index={index} onSelect={setIndex} />
          <GameTags />
          <Card className="w-full max-w-xs gap-4 p-6">
            <Link to="/theme" className="flex items-center gap-2 text-base font-semibold hover:text-primary">
              <SlidersHorizontal size={17} />
              品牌色阶
              <ChevronRight className="ml-auto size-4" />
            </Link>
            <div className="flex gap-1">
              {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => (
                <div key={n} style={{ background: 'var(--brand-' + n + ')' }} className="h-12 flex-1 rounded-md" />
              ))}
            </div>
          </Card>
        </div>
        <div className="flex w-full min-w-0 flex-col items-center gap-8 sm:max-lg:contents">
          <div className="flex w-full min-w-0 flex-col items-center gap-8 lg:contents">
            <Plugin />
            <SaveImport />
          </div>
          <div className="flex w-full min-w-0 flex-col items-center gap-8 lg:contents">
            <CloudSync />
            <CloudStorage />
          </div>
        </div>
      </section>
    </main>
  )
}
