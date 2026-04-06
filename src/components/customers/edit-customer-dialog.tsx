"use client"

import { useState, useTransition } from "react"
import { PenSquare } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateCustomerProfile } from "@/app/actions/customers"
import { useRouter } from "next/navigation"

type School = { id: string, name: string, countryId: string }
type Country = { id: string, name: string, schools: School[] }

type CustomerProps = {
  id: string
  firstName: string
  lastName: string
  phone: string | null
  email: string | null
  targetCountry: string | null
  targetSchool: string | null
  targetMajor: string | null
  gpa: number | null
  languageScores: string | null
  budget: string | null
  selectedPackage: string | null
}

export function EditCustomerDialog({ customer, countries }: { customer: CustomerProps, countries: Country[] }) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  
  const [formData, setFormData] = useState({
    firstName: customer.firstName,
    lastName: customer.lastName,
    phone: customer.phone || "",
    email: customer.email || "",
    targetCountry: customer.targetCountry || "",
    targetSchool: customer.targetSchool || "",
    targetMajor: customer.targetMajor || "",
    gpa: customer.gpa ? customer.gpa.toString() : "",
    languageScores: customer.languageScores || "",
    budget: customer.budget || "",
    selectedPackage: customer.selectedPackage || ""
  })

  // Watch for country change to reset school
  const handleCountryChange = (value: string | null) => {
    setFormData(prev => ({...prev, targetCountry: value || "", targetSchool: ""}))
  }

  const selectedCountryData = countries.find(c => c.name === formData.targetCountry)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    startTransition(async () => {
      const res = await updateCustomerProfile(customer.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone || null,
        email: formData.email || null,
        targetCountry: formData.targetCountry || null,
        targetSchool: formData.targetSchool || null,
        targetMajor: formData.targetMajor || null,
        gpa: formData.gpa ? parseFloat(formData.gpa) : null,
        languageScores: formData.languageScores || null,
        budget: formData.budget || null,
        selectedPackage: formData.selectedPackage || null
      })

      if (res.success) {
        setOpen(false)
        router.refresh()
      } else {
        alert("Güncelleme sırasında bir hata meydana geldi.")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-9 items-center justify-center rounded-md border bg-background px-3 transition-colors hover:bg-muted hover:text-foreground">
        <PenSquare className="mr-2 h-4 w-4" />
        Düzenle
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Profil Bilgilerini Düzenle</DialogTitle>
          <DialogDescription>
            Öğrencinin iletişim, bölüm, skor ve paket bilgilerini güncelleyin.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">Ad</Label>
              <Input 
                id="firstName" 
                value={formData.firstName}
                onChange={e => setFormData(prev => ({...prev, firstName: e.target.value}))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Soyad</Label>
              <Input 
                id="lastName" 
                value={formData.lastName}
                onChange={e => setFormData(prev => ({...prev, lastName: e.target.value}))}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Telefon</Label>
              <Input 
                id="phone" 
                type="tel"
                value={formData.phone}
                onChange={e => setFormData(prev => ({...prev, phone: e.target.value}))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-posta</Label>
              <Input 
                id="email" 
                type="email"
                value={formData.email}
                onChange={e => setFormData(prev => ({...prev, email: e.target.value}))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetCountry">Hedef Ülke</Label>
              <Select value={formData.targetCountry} onValueChange={handleCountryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Ülke Seçin" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map(c => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                  {countries.length === 0 && (
                    <div className="p-2 text-sm text-muted-foreground">Önce Kurum Yönetiminden ülke ekleyin.</div>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="targetSchool">Hedef Okul/Kurum</Label>
              <Select 
                value={formData.targetSchool} 
                onValueChange={(v) => setFormData(prev => ({...prev, targetSchool: v || ""}))}
                disabled={!formData.targetCountry || (selectedCountryData?.schools.length === 0)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Okul Seçin" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCountryData?.schools.map(s => (
                    <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                  ))}
                  {selectedCountryData?.schools.length === 0 && (
                    <div className="p-2 text-sm text-muted-foreground">Bu ülkeye kayıtlı okul yok.</div>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetMajor">Hedef Bölüm</Label>
              <Input 
                id="targetMajor" 
                value={formData.targetMajor}
                onChange={e => setFormData(prev => ({...prev, targetMajor: e.target.value}))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gpa">GPA (Not Ort.)</Label>
              <Input 
                id="gpa" 
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.gpa}
                onChange={e => setFormData(prev => ({...prev, gpa: e.target.value}))}
                placeholder="Örn: 3.20 veya 85"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="languageScores">Dil Skorları</Label>
              <Input 
                id="languageScores" 
                value={formData.languageScores}
                onChange={e => setFormData(prev => ({...prev, languageScores: e.target.value}))}
                placeholder="Örn: IELTS 6.5, TOEFL 90"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Seçilen Paket</Label>
              <Select value={formData.selectedPackage} onValueChange={(v) => setFormData(prev => ({...prev, selectedPackage: v || ""}))}>
                <SelectTrigger>
                  <SelectValue placeholder="Paket Seçin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Temel Paket">Temel Paket</SelectItem>
                  <SelectItem value="Standart Paket">Standart Paket</SelectItem>
                  <SelectItem value="VIP Paket">VIP Paket</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget">Bütçe</Label>
              <Input 
                id="budget" 
                value={formData.budget}
                onChange={e => setFormData(prev => ({...prev, budget: e.target.value}))}
                placeholder="Örn: 15.000$"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
