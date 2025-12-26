'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Network,
  Server,
  Upload,
  Settings,
  Map,
  LayoutDashboard
} from 'lucide-react'

const menuItems = [
  { name: '대시보드', href: '/', icon: LayoutDashboard },
  { name: 'IP 관리', href: '/ip', icon: Server },
  { name: '네트워크', href: '/networks', icon: Network },
  { name: '가져오기', href: '/import', icon: Upload },
  { name: '네트워크 맵', href: '/map', icon: Map, disabled: true },
  { name: '설정', href: '/settings', icon: Settings, disabled: true },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-[200px] bg-black border-r border-[#333] min-h-screen flex flex-col">
      <div className="h-14 flex items-center px-4 border-b border-[#333]">
        <span className="text-[13px] font-medium text-white tracking-[-0.01em]">
          IP Manager
        </span>
      </div>

      <nav className="flex-1 py-2">
        <ul>
          {menuItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <li key={item.href}>
                {item.disabled ? (
                  <span className="flex items-center gap-2 mx-2 px-2 h-8 text-[13px] text-[#666] cursor-not-allowed rounded-md">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className={`flex items-center gap-2 mx-2 px-2 h-8 text-[13px] rounded-md ${
                      isActive
                        ? 'bg-[#333] text-white'
                        : 'text-[#888] hover:text-white hover:bg-[#222]'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    {item.name}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
