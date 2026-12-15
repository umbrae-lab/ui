import { useState } from 'react'
import { Cloud, House } from 'lucide-react'
import { DashboardLayout } from '@umbrae-lab/ui/components/dashboard-layout'
import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@umbrae-lab/ui/components/sidebar'

export default function Demo() {
  const [view, setView] = useState('概览')
  return (
    <DashboardLayout
      embedded
      defaultOpen={false}
      brand={<Cloud />}
      heading={view}
      navigation={
        <SidebarGroup>
          <SidebarMenu>
            {[
              { name: '概览', Icon: House },
              { name: '存储', Icon: Cloud },
            ].map(({ name, Icon }) => (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton isActive={view === name} tooltip={name} onClick={() => setView(name)}>
                  <Icon />
                  <span>{name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      }
    >
      {view === '概览' ? '共 3 个节点' : '剩余 128 GB'}
    </DashboardLayout>
  )
}
