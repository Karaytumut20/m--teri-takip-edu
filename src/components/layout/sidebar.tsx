"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Users, LayoutDashboard, Calendar, Settings, Landmark } from "lucide-react"

import { cn } from "@/lib/utils"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Müşteriler", href: "/customers", icon: Users },
  { name: "Hatırlatıcılar", href: "/reminders", icon: Calendar },
  { name: "Kurum Yönetimi", href: "/institutions", icon: Landmark },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="hidden md:flex flex-col w-64 h-screen border-r bg-card px-4 py-8 sticky top-0 shrink-0">
      <div className="flex items-center gap-2 px-2 mb-10">
        <div className="bg-primary/10 p-2 rounded-lg">
          <Users className="w-6 h-6 text-primary" />
        </div>
        <span className="text-xl font-bold tracking-tight">EduCRM</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="pt-8 border-t mt-auto">
        <Link
          href="#"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Settings className="w-5 h-5" />
          Ayarlar
        </Link>
      </div>
    </div>
  )
}
