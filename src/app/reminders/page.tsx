export const dynamic = "force-dynamic"

import { Calendar } from "lucide-react"
import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RemindersList } from "./reminders-list"
import { Badge } from "@/components/ui/badge"

export default async function RemindersPage() {
  const reminders = await prisma.reminder.findMany({
    where: { isCompleted: false },
    orderBy: { date: 'asc' },
    include: { customer: true }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hatırlatıcılar</h1>
        <p className="text-muted-foreground">Tüm bekleyen aramalar ve görevler.</p>
      </div>

      <Card className="shadow-sm border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Yaklaşan Görevler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RemindersList reminders={reminders} />
        </CardContent>
      </Card>
    </div>
  )
}
