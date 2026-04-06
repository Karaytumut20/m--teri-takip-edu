export const dynamic = "force-dynamic"

import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { Prisma } from "@prisma/client"

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const search = searchParams.get('search')
    const status = searchParams.get('status')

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
      orderBy: { createdAt: 'desc' },
      include: {
        reminders: {
          take: 1,
          where: { isCompleted: false },
          orderBy: { date: 'asc' }
        }
      }
    })

    return NextResponse.json(customers)
  } catch (error) {
    console.error("Customers GET err", error)
    return NextResponse.json({ error: "Veriler getirilemedi" }, { status: 500 })
  }
}
