"use client"

import { Check } from "lucide-react"
import { updateCustomerStatus } from "@/app/actions/customers"
import { useTransition } from "react"

const processSteps = [
  "YENI_KAYIT",
  "GORUSULDU",
  "EVRAK_BEKLIYOR",
  "BASVURU_YAPILDI",
  "KABUL_ALDI",
  "VIZE_ASAMASINDA",
  "TAMAMLANDI",
]

const stepLabels: Record<string, string> = {
  YENI_KAYIT: "Yeni",
  GORUSULDU: "Görüşüldü",
  EVRAK_BEKLIYOR: "Evraklar",
  BASVURU_YAPILDI: "Başvuru",
  KABUL_ALDI: "Kabul",
  VIZE_ASAMASINDA: "Vize",
  TAMAMLANDI: "Tamamlandı",
}

export function ProcessTracker({ customerId, currentStatus }: { customerId: string, currentStatus: string }) {
  const [isPending, startTransition] = useTransition()
  
  // If status is iptal or ulasilamadi, we just show a message instead of the tracker
  if (currentStatus === "IPTAL" || currentStatus === "ULASILAMADI") {
    return (
      <div className="p-4 border rounded-md bg-destructive/10 text-destructive text-center font-medium">
        Bu müşteri süreci iptal edilmiş veya ulaşılamamıştır.
      </div>
    )
  }

  const currentIndex = processSteps.indexOf(currentStatus)

  const handleStepClick = (step: string) => {
    startTransition(async () => {
      await updateCustomerStatus(customerId, step)
    })
  }

  return (
    <div className="flex items-center justify-between w-full overflow-x-auto pb-4">
      {processSteps.map((step, index) => {
        const isCompleted = index < currentIndex
        const isCurrent = index === currentIndex

        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center gap-2 group relative">
              <button
                onClick={() => handleStepClick(step)}
                disabled={isPending}
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300
                  ${isCompleted ? "bg-primary border-primary text-primary-foreground" : ""}
                  ${isCurrent ? "border-primary bg-primary/10 text-primary ring-4 ring-primary/20" : ""}
                  ${!isCompleted && !isCurrent ? "border-muted-foreground/30 text-muted-foreground hover:border-primary/50" : ""}
                `}
              >
                {isCompleted ? <Check className="w-5 h-5" /> : <span className="text-sm font-semibold">{index + 1}</span>}
              </button>
              <span className={`text-xs font-medium whitespace-nowrap ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>
                {stepLabels[step]}
              </span>
            </div>

            {index < processSteps.length - 1 && (
              <div className={`w-8 sm:w-12 h-1 mx-2 rounded ${index < currentIndex ? "bg-primary" : "bg-muted"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
