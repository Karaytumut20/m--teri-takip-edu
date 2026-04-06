import { Badge } from "@/components/ui/badge"

const statusConfig: Record<string, { label: string, color: string }> = {
  YENI_KAYIT: { label: "Yeni Kayıt", color: "bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200" },
  GORUSULDU: { label: "Görüşüldü", color: "bg-purple-100 text-purple-800 hover:bg-purple-200 border-purple-200" },
  ULASILAMADI: { label: "Ulaşılamadı", color: "bg-stone-100 text-stone-800 hover:bg-stone-200 border-stone-200" },
  EVRAK_BEKLIYOR: { label: "Evrak Bekliyor", color: "bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-200" },
  BASVURU_YAPILDI: { label: "Başvuru Yapıldı", color: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200 border-indigo-200" },
  KABUL_ALDI: { label: "Kabul Aldı", color: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-emerald-200" },
  VIZE_ASAMASINDA: { label: "Vize Aşamasında", color: "bg-cyan-100 text-cyan-800 hover:bg-cyan-200 border-cyan-200" },
  TAMAMLANDI: { label: "Tamamlandı", color: "bg-green-100 text-green-800 hover:bg-green-200 border-green-200" },
  IPTAL: { label: "İptal", color: "bg-red-100 text-red-800 hover:bg-red-200 border-red-200" },
}

export function StatusBadge({ status, className }: { status: string, className?: string }) {
  const config = statusConfig[status] || { label: status, color: "bg-gray-100 text-gray-800" }
  
  return (
    <Badge variant="outline" className={`${config.color} ${className} font-medium`}>
      {config.label}
    </Badge>
  )
}
