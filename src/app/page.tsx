export const dynamic = "force-dynamic"

import { Users, UserCheck, PhoneCall, Plane } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import prisma from "@/lib/prisma"
import { format, isPast, isToday } from "date-fns"
import { tr } from "date-fns/locale"
import Link from "next/link"
import { TargetCountriesChart } from "@/components/dashboard/target-countries-chart"

async function getDashboardData() {
  const [totalStudents, activeProcess, inVisa, todayCalls, upcomingReminders, countriesDist] = await Promise.all([
    prisma.customer.count(),
    prisma.customer.count({
      where: {
        status: { notIn: ["TAMAMLANDI", "IPTAL", "YENI_KAYIT"] }
      }
    }),
    prisma.customer.count({
      where: { status: "VIZE_ASAMASINDA" }
    }),
    prisma.reminder.count({
      where: {
        isCompleted: false,
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999))
        }
      }
    }),
    prisma.reminder.findMany({
      where: {
        isCompleted: false,
      },
      include: {
        customer: true,
      },
      orderBy: {
        date: 'asc'
      },
      take: 5
    }),
    prisma.customer.groupBy({
      by: ['targetCountry'],
      _count: { targetCountry: true },
      where: { targetCountry: { not: null } }
    })
  ])

  const chartData = countriesDist
    .filter(c => c.targetCountry)
    .map(c => ({
      name: c.targetCountry as string,
      value: c._count.targetCountry
    }))
    .sort((a,b) => b.value - a.value).slice(0, 5)

  return { totalStudents, activeProcess, inVisa, todayCalls, upcomingReminders, chartData }
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Hoşgeldiniz, İyi Çalışmalar! 👋</h1>
        <p className="text-muted-foreground">Sisteminizin bugünkü genel durumuna buradan göz atabilirsiniz.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-blue-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Toplam Öğrenci</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.totalStudents}</div>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-amber-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Aktif Süreçte</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.activeProcess}</div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-destructive">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Bugünkü Aramalar</CardTitle>
            <PhoneCall className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{data.todayCalls}</div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Vize Aşamasında</CardTitle>
            <Plane className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.inVisa}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="col-span-1 border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PhoneCall className="h-5 w-5 text-primary" />
              Yaklaşan Aramalar ve Görevler
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.upcomingReminders.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                Bekleyen özel bir hatırlatma bulunmuyor. 🎉
              </div>
            ) : (
              <div className="space-y-4">
                {data.upcomingReminders.map((reminder) => {
                  const past = isPast(reminder.date) && !isToday(reminder.date)
                  const today = isToday(reminder.date)
                  
                  return (
                    <Link href={`/customers/${reminder.customerId}`} key={reminder.id} className="block group">
                      <div className="flex items-center justify-between p-4 border rounded-lg bg-card group-hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col gap-1">
                          <span className="font-semibold text-sm group-hover:text-primary transition-colors">{reminder.customer.firstName} {reminder.customer.lastName}</span>
                          <span className="text-xs text-muted-foreground">{reminder.title}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={past || today ? "destructive" : "secondary"}>
                            {format(new Date(reminder.date), "dd MMM yyyy, HH:mm", { locale: tr })}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="col-span-1 shadow-sm border opacity-50 bg-muted/20">
          <CardHeader>
            <CardTitle className="text-lg">Hedef Ülkeler Dağılımı</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center p-0 pb-4">
            <TargetCountriesChart data={data.chartData} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
