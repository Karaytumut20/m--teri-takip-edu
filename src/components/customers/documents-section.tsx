"use client"

import { useState, useTransition } from "react"
import { FileText, Plus, CheckCircle2, Circle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { addDocument, toggleDocumentStatus, deleteDocument } from "@/app/actions/customers"

type DocumentItem = {
  id: string
  name: string
  isCollected: boolean
}

export function DocumentsSection({ customerId, documents }: { customerId: string, documents: DocumentItem[] }) {
  const [docName, setDocName] = useState("")
  const [isPending, startTransition] = useTransition()

  const handleAdd = () => {
    if (!docName.trim()) return
    startTransition(async () => {
      await addDocument(customerId, docName)
      setDocName("")
    })
  }

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      await toggleDocumentStatus(id, !currentStatus, customerId)
    })
  }
  
  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteDocument(id, customerId)
    })
  }

  return (
    <Card className="shadow-sm border">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Evrak Takibi
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input 
            placeholder="Örn: Pasaport, Transkript..."
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <Button onClick={handleAdd} disabled={isPending || !docName.trim()} variant="secondary">
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-2 mt-4">
          {documents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-2">
              Henüz evrak eklenmemiş.
            </p>
          ) : (
            documents.map(doc => (
              <div 
                key={doc.id} 
                className={`flex items-center justify-between p-3 border rounded-md transition-colors ${doc.isCollected ? 'bg-primary/5 border-primary/20' : 'bg-background hover:bg-muted/30'}`}
              >
                <div 
                  className="flex items-center gap-3 cursor-pointer flex-1"
                  onClick={() => handleToggle(doc.id, doc.isCollected)}
                >
                  {doc.isCollected ? (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground" />
                  )}
                  <span className={`text-sm font-medium ${doc.isCollected ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {doc.name}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(doc.id)}
                  disabled={isPending}
                >
                  Sil
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
