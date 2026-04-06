"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useEffect } from "react"

const statuses = [
  { value: "ALL", label: "Tümü" },
  { value: "YENI_KAYIT", label: "Yeni Kayıt" },
  { value: "GORUSULDU", label: "Görüşüldü" },
  { value: "EVRAK_BEKLIYOR", label: "Evrak Bekliyor" },
  { value: "BASVURU_YAPILDI", label: "Başvuru Yapıldı" },
  { value: "VIZE_ASAMASINDA", label: "Vize Aşamasında" },
  { value: "KABUL_ALDI", label: "Kabul Aldı" },
  { value: "TAMAMLANDI", label: "Tamamlandı" },
  { value: "IPTAL", label: "İptal" },
]

export function CustomerFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [status, setStatus] = useState(searchParams.get("status") || "ALL")

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      if (status && status !== "ALL") params.set("status", status)
      
      router.push(`/customers?${params.toString()}`)
    }, 400)

    return () => clearTimeout(timer)
  }, [search, status, router])

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center">
      <div className="relative w-full sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="İsim, telefon, e-posta..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      
      <Select value={status} onValueChange={(v) => setStatus(v || "ALL")}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Durum Seçin" />
        </SelectTrigger>
        <SelectContent>
          {statuses.map(s => (
            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
