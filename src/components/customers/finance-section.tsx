"use client"

import { useState, useTransition } from "react"
import { DollarSign, Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { updateCustomerFinance } from "@/app/actions/customers"

export function FinanceSection({ customerId, totalAmount, paidAmount }: { customerId: string, totalAmount: number | null, paidAmount: number | null }) {
  const [total, setTotal] = useState<string>(totalAmount?.toString() || "")
  const [paid, setPaid] = useState<string>(paidAmount?.toString() || "")
  const [isPending, startTransition] = useTransition()

  const handleSave = () => {
    startTransition(async () => {
      const parsedTotal = total ? parseFloat(total) : null
      const parsedPaid = paid ? parseFloat(paid) : null
      await updateCustomerFinance(customerId, parsedTotal, parsedPaid)
    })
  }

  const numericTotal = total ? parseFloat(total) : 0
  const numericPaid = paid ? parseFloat(paid) : 0
  const balance = numericTotal - numericPaid

  return (
    <Card className="shadow-sm border">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          Finans Özeti
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Toplam Tutar</Label>
            <Input 
              type="number"
              placeholder="0.00"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Ödenen Tutar</Label>
            <Input 
              type="number"
              placeholder="0.00"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-muted/40 p-3 rounded-md flex items-center justify-between">
          <span className="text-sm font-medium">Kalan Bakiye:</span>
          <span className={`text-lg font-bold ${balance > 0 ? 'text-destructive' : 'text-primary'}`}>
            {balance > 0 ? `${balance.toLocaleString()} ₺/$/€` : 'Borç Yok'}
          </span>
        </div>

        <Button 
          className="w-full" 
          variant="secondary"
          onClick={handleSave} 
          disabled={isPending}
        >
          {isPending ? "Kaydediliyor..." : (
            <>
               <Save className="w-4 h-4 mr-2" />
               Kaydet
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
