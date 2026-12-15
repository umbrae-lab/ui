import { useState } from 'react'
import {
  ArrowLeft,
  Database,
  HardDrive,
  LayoutDashboard,
  Users,
  Files,
  Server,
  ChevronRight,
} from 'lucide-react'
import { Link } from 'react-router'
import { UserAvatar } from '@umbrae-lab/ui/components/avatar'
import { Badge } from '@umbrae-lab/ui/components/badge'
import { Button } from '@umbrae-lab/ui/components/button'
import { LineChart, DonutChart } from '@umbrae-lab/ui/components/chart'
import { Combobox } from '@umbrae-lab/ui/components/combobox'
import { DashboardLayout } from '@umbrae-lab/ui/components/dashboard-layout'
import { DataTable } from '@umbrae-lab/ui/components/data-table'
import { Descriptions } from '@umbrae-lab/ui/components/descriptions'
import { Popconfirm } from '@umbrae-lab/ui/components/popconfirm'
import { Progress } from '@umbrae-lab/ui/components/progress'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@umbrae-lab/ui/components/sheet'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@umbrae-lab/ui/components/sidebar'
import { Statistic } from '@umbrae-lab/ui/components/statistic'
import { TablePanel } from '@umbrae-lab/ui/components/table-panel'
import { Tabs, TabsList, TabsTrigger } from '@umbrae-lab/ui/components/tabs'
import { ToastProvider, useToast } from '@umbrae-lab/ui/components/toast'
import { UmbraLogo } from '@/brand'
import { Appearance } from '@/header'

const sections = [
  { name: '运行概览', Icon: LayoutDashboard },
  { name: '用户管理', Icon: Users },
  { name: '存储节点', Icon: Database },
]
const nodes = [
  { name: '上海', capacity: 2048, used: 1280 },
  { name: '东京', capacity: 1024, used: 380 },
  { name: '新加坡', capacity: 1024, used: 612 },
]
const storageUsed = nodes.reduce((sum, node) => sum + node.used, 0)
const capacity = nodes.reduce((sum, node) => sum + node.capacity, 0)
const users = ['Luna', 'Orion', 'Mira', 'Atlas', 'Nova', 'Lyra', 'Iris', 'Leo', 'Vega', 'Zoe', 'Sora', 'Lynx'].map(
  (name, i) => ({
    id: 1001 + i,
    name,
    enabled: i !== 3,
    tenant: i % 3 ? 'LunaBox' : 'Umbrae Lab',
    node: nodes[i % 3].name,
    used: [46, 23, 118, 72, 35, 66, 12, 81, 47, 26, 98, 14][i],
  }),
)
type User = (typeof users)[number]
const dailyCounts = [212, 319, 282, 401, 368, 412, 506, 436, 538, 491, 633, 602, 771, 715]

function Overview({ enabled }: { enabled: number }) {
  const [period, setPeriod] = useState('7')
  const data = dailyCounts
    .slice(-Number(period))
    .map((value, i) => ({ label: '11 月 ' + (30 - Number(period) + i) + ' 日', value }))
  const total = data.reduce((sum, day) => sum + day.value, 0)
  const pending = Number(period) * 14
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-1 gap-3 @min-[21rem]:grid-cols-2 @lg:gap-4 @min-[55rem]:grid-cols-4">
        <Statistic
          label="用户总数"
          value={users.length}
          icon={<Users className="size-5 text-primary" />}
          description={enabled + ' 位用户处于启用状态'}
        />
        <Statistic
          label="存储节点"
          value={nodes.length}
          icon={<Server className="size-5 text-primary" />}
          description="上海 · 东京 · 新加坡"
        />
        <Statistic
          label="存储用量"
          value={storageUsed.toLocaleString('zh-CN')}
          unit="GiB"
          icon={<HardDrive className="size-5 text-primary" />}
          description={'总容量 ' + capacity.toLocaleString('zh-CN') + ' GiB'}
        />
        <Statistic
          label="新增备份"
          value={total.toLocaleString()}
          icon={<Files className="size-5 text-primary" />}
          description={'近 ' + period + ' 天'}
        />
      </div>
      <div className="grid gap-5 @min-[48rem]:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <section className="grid min-w-0 gap-5 rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">备份趋势</h2>
            <Tabs value={period} onValueChange={setPeriod}>
              <TabsList aria-label="统计范围">
                <TabsTrigger value="7">近 7 天</TabsTrigger>
                <TabsTrigger value="14">近 14 天</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <LineChart label="每日新增备份" data={data} />
        </section>
        <section className="grid gap-5 rounded-2xl border bg-card p-5 shadow-xs">
          <h2 className="font-semibold">备份状态</h2>
          <DonutChart
            label="备份总数"
            data={[
              { label: '完成', value: total - pending },
              { label: '等待中', value: pending },
            ]}
          />
        </section>
      </div>
    </div>
  )
}

function UserPanel({ records, toggle }: { records: User[]; toggle: (id: number) => void }) {
  const [query, setQuery] = useState('')
  const [tenant, setTenant] = useState<string>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selected, setSelected] = useState<User>()
  const matches = records.filter(
    (user) =>
      (!tenant || user.tenant === tenant) &&
      (user.name + ' ' + user.id).toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <TablePanel
      title="用户列表"
      count={matches.length}
      search={{
        value: query,
        onChange: (q) => {
          setQuery(q)
          setPage(1)
        },
        placeholder: '搜索用户名或 ID',
      }}
      actions={
        <Combobox
          className="w-40"
          placeholder="全部租户"
          value={tenant}
          options={['LunaBox', 'Umbrae Lab'].map((value) => ({ value, label: value }))}
          onValueChange={(value) => {
            setTenant(value)
            setPage(1)
          }}
          onClear={() => {
            setTenant(undefined)
            setPage(1)
          }}
        />
      }
    >
      <DataTable
        label="用户列表"
        rows={matches}
        rowKey={(user) => user.id}
        empty="没有匹配的用户"
        scrollClassName="max-h-[28rem]"
        columns={[
          {
            key: 'user',
            title: '用户',
            compare: (a, b) => a.name.localeCompare(b.name),
            cell: (user) => (
              <button
                type="button"
                className="flex items-center gap-3 font-medium hover:text-primary"
                onClick={() => setSelected(user)}
              >
                <span aria-hidden>
                  <UserAvatar name={user.name} />
                </span>
                <span>{user.name}</span>
              </button>
            ),
          },
          { key: 'tenant', title: '租户', cell: (user) => user.tenant },
          {
            key: 'used',
            title: '存储用量',
            compare: (a, b) => a.used - b.used,
            cell: (user) => (
              <div className="flex items-center gap-3 tabular-nums">
                <Progress className="w-20" max={128} value={user.used} aria-label={user.name + ' 的用量'} />
                {user.used} GiB
              </div>
            ),
          },
          {
            key: 'status',
            title: '状态',
            cell: (user) => (
              <Badge variant={user.enabled ? 'success' : 'secondary'}>{user.enabled ? '启用' : '停用'}</Badge>
            ),
          },
          {
            key: 'actions',
            title: '操作',
            cell: (user) => (
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => setSelected(user)}>
                  详情
                  <ChevronRight />
                </Button>
                <Popconfirm
                  title={(user.enabled ? '停用' : '启用') + ' ' + user.name + '？'}
                  description="仅更改当前示例的数据。"
                  destructive={user.enabled}
                  onConfirm={() => toggle(user.id)}
                >
                  <Button size="sm" variant="ghost" className={user.enabled ? 'text-destructive' : 'text-primary'}>
                    {user.enabled ? '停用' : '启用'}
                  </Button>
                </Popconfirm>
              </div>
            ),
          },
        ]}
        pagination={{
          page,
          pageSize,
          pageSizes: [5, 10, 20],
          onPageChange: (next, size) => {
            setPage(next)
            setPageSize(size)
          },
        }}
      />
      <Sheet
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(undefined)
        }}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>用户详情</SheetTitle>
            <SheetDescription>当前记录为演示数据。</SheetDescription>
          </SheetHeader>
          {selected && (
            <Descriptions
              columns={1}
              className="px-4"
              items={[
                { label: '用户 ID', value: selected.id },
                { label: '用户名', value: selected.name },
                { label: '租户', value: selected.tenant },
                { label: '节点', value: selected.node },
                { label: '存储用量', value: selected.used + ' GiB' },
                { label: '状态', value: selected.enabled ? '启用' : '停用' },
              ]}
            />
          )}
        </SheetContent>
      </Sheet>
    </TablePanel>
  )
}

function Workspace() {
  const [section, setSection] = useState(sections[0].name)
  const [records, setRecords] = useState(users)
  const notify = useToast()
  const toggle = (id: number) => {
    setRecords((current) => current.map((user) => (user.id === id ? { ...user, enabled: !user.enabled } : user)))
    notify({ variant: 'success', title: '用户状态更新成功' })
  }
  return (
    <DashboardLayout
      className="admin-preview"
      brand={
        <Link to="/" aria-label="Umi UI" className="flex items-center">
          <UmbraLogo product="admin" className="h-7 group-data-[collapsible=icon]:h-6" />
        </Link>
      }
      heading="管理面板"
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link to="/components/dashboard-layout">
              <ArrowLeft />
              返回文档
            </Link>
          </Button>
          <Appearance />
        </div>
      }
      navigation={
        <SidebarGroup>
          <SidebarGroupLabel>工作区</SidebarGroupLabel>
          <SidebarMenu>
            {sections.map(({ name, Icon }) => (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton isActive={section === name} tooltip={name} onClick={() => setSection(name)}>
                  <Icon />
                  <span>{name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      }
      footer={<span className="p-2 text-xs text-muted-foreground">Umi UI · 后台示例</span>}
    >
      <div className="@container mx-auto grid max-w-7xl gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{section}</h1>
          <Badge variant="soft">演示数据</Badge>
        </div>
        {section === '运行概览' && <Overview enabled={records.filter((user) => user.enabled).length} />}
        {section === '存储节点' ? (
          <DataTable
            label="存储节点"
            rows={nodes}
            rowKey={(node) => node.name}
            columns={[
              { key: 'name', title: '节点', cell: (node) => node.name },
              { key: 'capacity', title: '容量', cell: (node) => node.capacity + ' GiB' },
              { key: 'used', title: '用量', compare: (a, b) => a.used - b.used, cell: (node) => node.used + ' GiB' },
            ]}
            expandedContent={(node) => <Progress aria-label="节点用量" value={node.used} max={node.capacity} />}
          />
        ) : (
          <UserPanel records={records} toggle={toggle} />
        )}
      </div>
    </DashboardLayout>
  )
}

export default function AdminPreview() {
  return (
    <ToastProvider>
      <Workspace />
    </ToastProvider>
  )
}
