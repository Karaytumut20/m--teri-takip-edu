"use client"

import { useTransition } from "react"
import Link from "next/link"
import { Check } from "lucide-react"
import { format, isPast, isToday } from "date-fns"
import { tr } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { completeReminder } from "@/app/actions/customers"

type ReminderItem = {
  id: string
  title: string
  date: Date
  customerId: string
  customer: {
    firstName: string
    lastName: string
  }
}

export function RemindersList({ reminders }: { reminders: ReminderItem[] }) {
  const [isPending, startTransition] = useTransition()

  const handleComplete = (id: string) => {
    startTransition(async () => {
      await completeReminder(id)
    })
  }

  if (reminders.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        Şu an bekleyen herhangi bir hatırlatıcınız bulunmuyor. 🎉
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {reminders.map((reminder) => {
        const past = isPast(new Date(reminder.date)) && !isToday(new Date(reminder.date))
        const today = isToday(new Date(reminder.date))
        
        return (
          <div key={reminder.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
            <Link href={`/customers/${reminder.customerId}`} className="flex-1 group">
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-sm group-hover:text-primary transition-colors">
                  {reminder.customer.firstName} {reminder.customer.lastName}
                </span>
                <span className="text-sm text-foreground/80">{reminder.title}</span>
              </div>
            </Link>
            <div className="flex items-center gap-4">
              <Badge variant={past || today ? "destructive" : "secondary"}>
                {format(new Date(reminder.date), "dd MMM yyyy, HH:mm", { locale: tr })}
              </Badge>
              <Button 
                variant="outline" 
                size="sm"
                className="h-8 gap-2 text-primary hover:text-primary hover:bg-primary/10"
                onClick={() => handleComplete(reminder.id)}
                disabled={isPending}
              >
                <Check className="h-4 w-4" />
                Tamamlandı
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
