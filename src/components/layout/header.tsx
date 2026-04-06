import { Bell, Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import Link from "next/link"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import prisma from "@/lib/prisma"
import { MobileSidebar } from "./mobile-sidebar"
import { GlobalSearch } from "./global-search"

export async function Header() {
  const pendingReminders = await prisma.reminder.findMany({
    where: { isCompleted: false },
    orderBy: { date: 'asc' },
    take: 5,
    include: { customer: true }
  })

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-2 md:gap-4 flex-1">
        <MobileSidebar />
        <GlobalSearch />
      </div>
      
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="relative text-muted-foreground hover:text-foreground hover:bg-muted p-2 rounded-md transition-colors focus:outline-none">
            <Bell className="h-5 w-5" />
            {pendingReminders.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-destructive border-[1.5px] border-background"></span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="px-2 py-1.5 text-sm font-semibold">
              Bildirimler ({pendingReminders.length})
            </div>
            <DropdownMenuSeparator />
            {pendingReminders.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                Yeni bildirim yok.
              </div>
            ) : (
              pendingReminders.map((reminder) => (
                <Link key={reminder.id} href={`/customers/${reminder.customerId}`} className="w-full block">
                  <DropdownMenuItem className="flex flex-col items-start gap-1 p-3 cursor-pointer">
                    <span className="font-semibold text-sm">
                      {reminder.customer.firstName} {reminder.customer.lastName}
                    </span>
                    <span className="text-xs text-foreground/80">{reminder.title}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {format(new Date(reminder.date), "dd MMM HH:mm", { locale: tr })}
                    </span>
                  </DropdownMenuItem>
                </Link>
              ))
            )}
            <DropdownMenuSeparator />
            <Link href="/reminders" className="w-full block">
              <DropdownMenuItem className="w-full justify-center text-primary cursor-pointer font-medium">
                Tümünü Gör
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
        
        <DropdownMenu>
          <DropdownMenuTrigger className="relative h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center hover:bg-primary/30 transition-colors focus:outline-none">
            <span className="text-sm font-medium text-primary">UA</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5 text-sm font-semibold">Hesabım</div>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profil</DropdownMenuItem>
            <DropdownMenuItem>Ayarlar</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">Çıkış Yap</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
