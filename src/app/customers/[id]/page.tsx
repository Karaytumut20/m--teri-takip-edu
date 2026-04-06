export const dynamic = "force-dynamic"

import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Mail, Phone, MapPin, GraduationCap, DollarSign, Package } from "lucide-react"

import prisma from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ProcessTracker } from "@/components/customers/process-tracker"
import { NotesSection } from "@/components/customers/notes-section"
import { RemindersSection } from "@/components/customers/reminders-section"
import { EditCustomerDialog } from "@/components/customers/edit-customer-dialog"
import { DeleteCustomerButton } from "@/components/customers/delete-customer-button"
import { FinanceSection } from "@/components/customers/finance-section"
import { DocumentsSection } from "@/components/customers/documents-section"

type Params = Promise<{ id: string }>

export default async function CustomerDetailPage({ params }: { params: Params }) {
  const { id } = await params

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      notes: { orderBy: { createdAt: "desc" } },
      reminders: { orderBy: { date: "asc" } },
      documents: { orderBy: { createdAt: "asc" } }
    }
  })

  // Fetch countries and schools for the edit dialog
  const countries = await prisma.country.findMany({
    include: { schools: true },
    orderBy: { name: 'asc' }
  })

  if (!customer) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/customers" className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{customer.firstName} {customer.lastName}</h1>
          <p className="text-sm text-muted-foreground">Müşteri Detayları ve Süreç Yönetimi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* SOL PANEL: Öğrenci Profili */}
        <div className="md:col-span-1 space-y-6">
          <Card className="shadow-sm border">
            <CardHeader className="pb-4 border-b bg-muted/20">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">Profil Bilgileri</CardTitle>
                <div className="flex gap-2">
                  <EditCustomerDialog customer={customer as any} countries={countries} />
                  <DeleteCustomerButton customerId={customer.id} customerName={`${customer.firstName} ${customer.lastName}`} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Telefon</p>
                  <p className="text-muted-foreground">{customer.phone || "Belirtilmemiş"}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="font-medium">E-posta</p>
                  <p className="text-muted-foreground break-all">{customer.email || "Belirtilmemiş"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Hedef Ülke</p>
                  <p className="text-muted-foreground">{customer.targetCountry || "Belirtilmemiş"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <GraduationCap className="w-4 h-4 mt-0.5 text-muted-foreground" />
                <div className="grid grid-cols-2 w-full gap-2">
                  <div className="col-span-2">
                    <p className="font-medium">Hedef Okul/Kurum</p>
                    <p className="text-muted-foreground">{(customer as any).targetSchool || "-"}</p>
                  </div>
                  <div>
                    <p className="font-medium">Hedef Bölüm</p>
                    <p className="text-muted-foreground">{customer.targetMajor || "-"}</p>
                  </div>
                  <div>
                    <p className="font-medium">GPA</p>
                    <p className="text-muted-foreground">{customer.gpa || "-"}</p>
                  </div>
                  <div className="col-span-2 mt-1">
                    <p className="font-medium">Dil Skorları</p>
                    <p className="text-muted-foreground">{customer.languageScores || "-"}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <DollarSign className="w-4 h-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Bütçe / Finansman</p>
                  <p className="text-muted-foreground">{customer.budget || "Belirtilmemiş"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Package className="w-4 h-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Seçilen Paket</p>
                  <p className="text-muted-foreground font-semibold">{(customer as any).selectedPackage || "Paket Seçilmedi"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <FinanceSection 
            customerId={customer.id} 
            totalAmount={(customer as any).totalAmount} 
            paidAmount={(customer as any).paidAmount} 
          />
        </div>

        {/* SAĞ PANEL: Süreç, Notlar, Hatırlatmalar */}
        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-sm border">
            <CardHeader className="pb-2">
              <CardTitle>Süreç Adımları</CardTitle>
              <CardDescription>
                Müşterinin durumunu değiştirmek için ilgili adıma tıklayın.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 overflow-hidden">
              <ProcessTracker customerId={customer.id} currentStatus={customer.status} />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DocumentsSection customerId={customer.id} documents={(customer as any).documents} />
            <RemindersSection customerId={customer.id} reminders={customer.reminders} />
            <div className="lg:col-span-2">
              <NotesSection customerId={customer.id} notes={customer.notes} />
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
