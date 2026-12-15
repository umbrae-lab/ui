import { useState, type CSSProperties } from 'react'
import { Folder, Star, Trash2 } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@umbrae-lab/ui/components/sidebar'

const folders = [
  { title: '文件', Icon: Folder, count: 12 },
  { title: '收藏', Icon: Star, count: 3 },
  { title: '回收站', Icon: Trash2, count: 0 },
]

function FileBrowser() {
  const [folder, setFolder] = useState(folders[0])
  const { setOpenMobile } = useSidebar()
  return (
    <>
      <Sidebar collapsible="icon" className="relative h-auto">
        <SidebarContent className="pt-10 md:pt-0">
          <SidebarGroup>
            <SidebarMenu>
              {folders.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={folder === item}
                    onClick={() => {
                      setFolder(item)
                      setOpenMobile(false)
                    }}
                  >
                    <item.Icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <div className="flex-1 p-3">
        <SidebarTrigger aria-label="切换文件目录" />
        <p className="mt-3">
          {folder.title} · {folder.count} 项
        </p>
      </div>
    </>
  )
}

export default function Demo() {
  return (
    <SidebarProvider
      keyboardShortcut={false}
      className="min-h-0 max-w-md overflow-hidden rounded-lg border"
      style={{ '--sidebar-width': '8rem' } as CSSProperties}
    >
      <FileBrowser />
    </SidebarProvider>
  )
}
