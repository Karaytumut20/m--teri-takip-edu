"use client"

import { useTransition, useState } from "react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { deleteCustomerProfile } from "@/app/actions/customers"

export function DeleteCustomerButton({ customerId, customerName }: { customerId: string, customerName: string }) {
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteCustomerProfile(customerId)
      if (res.success) {
        setOpen(false)
        // Yönlendirme, server action içindeki revalidatePath üzerinden yapılacak
        // fakat anında kullanıcıyı dışarı atması için ek bir useRouter da koyulabilir.
      } else {
        alert("Silme işlemi sırasında hata oluştu. Veritabanı kilidi (dev.db) olabilir.")
      }
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="destructive" className="gap-2" />}>
        <Trash2 className="w-4 h-4" />
        Müşteriyi Sil
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Kalıcı Olarak Silinsin mi?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong className="text-foreground">{customerName}</strong> isimli müşteriyi silmek üzeresiniz. Bu işlem geri alınamaz! 
            Kişiye ait <strong className="text-foreground">Evraklar, Notlar ve Bekleyen tüm Hatırlatıcılar</strong> da veritabanından kalıcı olarak silinecektir. Emin misiniz?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>İptal</AlertDialogCancel>
          <AlertDialogAction 
            onClick={(e: React.MouseEvent) => { e.preventDefault(); handleDelete(); }}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? "Siliniyor..." : "Evet, Tamamen Sil"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
