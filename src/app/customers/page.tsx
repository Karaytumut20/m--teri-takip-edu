export const dynamic = "force-dynamic"

import Link from "next/link"
import { Eye } from "lucide-react"

import prisma from "@/lib/prisma"
import { ExcelUpload } from "@/components/customers/excel-upload"
import { CustomerFilters } from "@/components/customers/customer-filters"
import { StatusBadge } from "@/components/customers/status-badge"
import { NewCustomerDialog } from "@/components/customers/new-customer-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Prisma } from "@prisma/client"

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default async function CustomersPage({ searchParams }: { searchParams: SearchParams }) {
  const resolvedParams = await searchParams
  const search = typeof resolvedParams.search === 'string' ? resolvedParams.search : undefined
  const status = typeof resolvedParams.status === 'string' ? resolvedParams.status : undefined

  const where: Prisma.CustomerWhereInput = {}
  if (status && status !== 'ALL') {
    where.status = status
  }
  if (search) {
    where.OR = [
      { firstName: { contains: search } },
      { lastName: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
    ]
  }

  const customers = await prisma.customer.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  })

  const countries = await prisma.country.findMany({
    include: { schools: true },
    orderBy: { name: 'asc' }
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Müşteriler</h1>
          <p className="text-muted-foreground">Tüm öğrenci ve aday kayıtlarını yönetin.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <ExcelUpload />
          <NewCustomerDialog countries={countries} />
        </div>
      </div>

      <Card className="shadow-sm border">
        <CardHeader className="pb-4">
          <CustomerFilters />
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Ad Soyad</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Hedef</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      Kayıt bulunamadı.
                    </TableCell>
                  </TableRow>
                ) : (
                  customers.map((c) => (
                    <TableRow key={c.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">
                        {c.firstName} {c.lastName}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 text-sm">
                          {c.phone && <span className="text-muted-foreground">{c.phone}</span>}
                          {c.email && <span className="text-muted-foreground">{c.email}</span>}
                          {!c.phone && !c.email && <span className="text-xs text-muted-foreground italic">Girilmemiş</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        {c.targetCountry ? (
                          <span className="font-medium">{c.targetCountry}</span>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Belirsiz</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={c.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/customers/${c.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted text-blue-500 hover:text-blue-600 transition-colors">
                          <Eye className="h-4 w-4" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
