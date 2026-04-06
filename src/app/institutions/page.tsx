export const dynamic = "force-dynamic"

import prisma from "@/lib/prisma"
import { InstitutionClient } from "./client"

export default async function InstitutionsPage() {
  const countries = await prisma.country.findMany({
    include: { schools: true },
    orderBy: { name: 'asc' }
  })

  // We are going to pass countries down to a client component to handle the UI state cleanly
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Kurum Yönetimi</h1>
        <p className="text-muted-foreground">Hedef ülkeleri ve bu ülkelere ait hedef bölümleri (okulları) tanımlayın.</p>
      </div>

      <InstitutionClient initialCountries={countries} />
    </div>
  )
}
