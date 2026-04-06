"use client"

import { useState, useTransition } from "react"
import { Send, Clock } from "lucide-react"
import { addNote } from "@/app/actions/customers"
import { format, formatDistanceToNow } from "date-fns"
import { tr } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Note = {
  id: string
  content: string
  createdAt: Date
}

export function NotesSection({ customerId, notes }: { customerId: string, notes: Note[] }) {
  const [content, setContent] = useState("")
  const [isPending, startTransition] = useTransition()

  const handleAddNote = () => {
    if (!content.trim()) return

    startTransition(async () => {
      await addNote(customerId, content)
      setContent("")
    })
  }

  return (
    <Card className="shadow-sm border">
      <CardHeader>
        <CardTitle className="text-lg">İletişim Geçmişi ve Notlar</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Textarea 
            placeholder="Müşteri görüşme detaylarını buraya yazın..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[80px] bg-muted/30"
          />
          <Button 
            className="h-auto" 
            onClick={handleAddNote} 
            disabled={isPending || !content.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-3 mt-6">
          {notes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Henüz not eklenmemiş.
            </p>
          ) : (
            notes.map(note => (
              <div key={note.id} className="p-3 bg-muted/40 rounded-lg border text-sm">
                <p className="mb-2 text-foreground/90">{note.content}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium">
                  <Clock className="w-3 h-3" />
                  <span>
                    {formatDistanceToNow(new Date(note.createdAt), { locale: tr, addSuffix: true })} 
                    <span className="mx-1">•</span>
                    {format(new Date(note.createdAt), "dd MMM yyyy HH:mm", { locale: tr })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
