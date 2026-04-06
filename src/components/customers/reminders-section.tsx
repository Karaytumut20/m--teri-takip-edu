"use client"

import { useState, useTransition } from "react"
import { CalendarIcon, BellRing, Check } from "lucide-react"
import { addReminder, completeReminder } from "@/app/actions/customers"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

type Reminder = {
  id: string
  title: string
  date: Date
  isCompleted: boolean
}

export function RemindersSection({ customerId, reminders }: { customerId: string, reminders: Reminder[] }) {
  const [title, setTitle] = useState("")
  const [dateStr, setDateStr] = useState("")
  const [timeStr, setTimeStr] = useState("")
  
  const [isPending, startTransition] = useTransition()

  const handleAddReminder = () => {
    if (!title || !dateStr || !timeStr) return

    const [year, month, day] = dateStr.split("-")
    const [hours, minutes] = timeStr.split(":")
    
    const dateTime = new Date(Number(year), Number(month) - 1, Number(day), Number(hours), Number(minutes))

    startTransition(async () => {
      await addReminder(customerId, title, dateTime)
      setTitle("")
      setDateStr("")
      setTimeStr("")
    })
  }

  const handleComplete = (id: string) => {
    startTransition(async () => {
      await completeReminder(id)
    })
  }

  const pendingReminders = reminders.filter(r => !r.isCompleted)
  const completedReminders = reminders.filter(r => r.isCompleted)

  return (
    <Card className="shadow-sm border">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <BellRing className="w-5 h-5 text-amber-500" />
          Hatırlatmalar
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3 bg-muted/20 p-4 rounded-lg border border-dashed">
          <h4 className="text-sm font-medium">Yeni Hatırlatma Kur</h4>
          <div className="space-y-3">
            <div className="grid gap-1">
              <Label htmlFor="title" className="text-xs">Konu</Label>
              <Input 
                id="title"
                placeholder="Örn: Evrak durumu sorulacak" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-9"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor="date" className="text-xs">Tarih</Label>
                <Input 
                  id="date"
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="h-9"
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="time" className="text-xs">Saat</Label>
                <Input 
                  id="time"
                  type="time"
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  className="h-9"
                />
              </div>
            </div>
            
            <Button 
              className="w-full h-9" 
              onClick={handleAddReminder}
              disabled={isPending || !title || !dateStr || !timeStr}
            >
              Kaydet
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {pendingReminders.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Bekleyenler</h4>
              {pendingReminders.map(reminder => (
                <div key={reminder.id} className="flex items-center justify-between p-3 border rounded-md bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{reminder.title}</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <CalendarIcon className="w-3 h-3" />
                      {format(new Date(reminder.date), "dd MMM yyyy, HH:mm", { locale: tr })}
                    </span>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => handleComplete(reminder.id)} disabled={isPending} className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-100">
                    <Check className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          
          {completedReminders.length > 0 && (
            <div className="space-y-2 mt-4 pt-4 border-t">
              <h4 className="text-sm font-medium text-muted-foreground">Tamamlananlar</h4>
              {completedReminders.map(reminder => (
                <div key={reminder.id} className="flex flex-col p-2 bg-muted/50 rounded-md opacity-70">
                  <span className="text-sm line-through text-muted-foreground">{reminder.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
