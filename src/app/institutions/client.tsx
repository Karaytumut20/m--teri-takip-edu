"use client"

import { useState, useTransition } from "react"
import { Plus, Trash2, MapPin, GraduationCap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createCountry, deleteCountry, createSchool, deleteSchool } from "@/app/actions/institutions"

type School = { id: string, name: string, countryId: string }
type Country = { id: string, name: string, schools: School[] }

export function InstitutionClient({ initialCountries }: { initialCountries: Country[] }) {
  const [countries, setCountries] = useState<Country[]>(initialCountries) // optimistic or just relying on prop
  const [newCountry, setNewCountry] = useState("")
  const [newSchool, setNewSchool] = useState<{ [key: string]: string }>({})
  const [isPending, startTransition] = useTransition()

  // We should ideally just rely on the prop from parent rendering Server Data, but since Actions revalidatePath, 
  // Next.js will auto-refresh initialCountries on mutation success! We just pass it through.
  
  const handleAddCountry = () => {
    if (!newCountry.trim()) return
    startTransition(async () => {
      await createCountry(newCountry)
      setNewCountry("")
    })
  }

  const handleAddSchool = (countryId: string) => {
    const schoolName = newSchool[countryId]
    if (!schoolName || !schoolName.trim()) return
    startTransition(async () => {
      await createSchool(countryId, schoolName)
      setNewSchool(prev => ({ ...prev, [countryId]: "" }))
    })
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      
      {/* Yeni Ülke Ekleme Kartı */}
      <Card className="col-span-full shadow-sm bg-primary/5 border-primary/20">
        <CardContent className="pt-6 flex flex-col sm:flex-row gap-4 items-center">
          <Input 
            placeholder="Örn: İngiltere, Amerika, Almanya..." 
            value={newCountry}
            onChange={(e) => setNewCountry(e.target.value)}
            className="flex-1 bg-background"
            onKeyDown={(e) => e.key === "Enter" && handleAddCountry()}
          />
          <Button onClick={handleAddCountry} disabled={isPending || !newCountry.trim()}>
            <Plus className="mr-2 h-4 w-4" />
            Ülke Ekle
          </Button>
        </CardContent>
      </Card>

      {/* Ülke Listesi ve Okulları */}
      {initialCountries.map(country => (
        <Card key={country.id} className="shadow-sm border flex flex-col">
          <CardHeader className="pb-3 border-b bg-muted/30">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                {country.name}
              </CardTitle>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                onClick={() => startTransition(async () => { await deleteCountry(country.id) })}
                disabled={isPending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-4 flex-1 flex flex-col gap-4">
            <div className="flex gap-2">
              <Input 
                placeholder="Yeni okul/kurum adı..." 
                className="h-9 text-sm"
                value={newSchool[country.id] || ""}
                onChange={(e) => setNewSchool(prev => ({ ...prev, [country.id]: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && handleAddSchool(country.id)}
              />
              <Button 
                size="icon" 
                className="h-9 w-9 shrink-0" 
                onClick={() => handleAddSchool(country.id)}
                disabled={isPending || !newSchool[country.id]?.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2 mt-2">
              {country.schools.map(school => (
                <div key={school.id} className="flex items-center justify-between text-sm py-1.5 px-2 bg-muted/40 rounded-md border">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{school.name}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
                    onClick={() => startTransition(async () => { await deleteSchool(school.id) })}
                    disabled={isPending}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              {country.schools.length === 0 && (
                <div className="text-xs text-center text-muted-foreground py-2 italic">
                  Henüz kurum eklenmemiş.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      {initialCountries.length === 0 && (
        <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg">
          Sistemde henüz hedef ülke tanımlı değil. Lütfen yukarıdan ülke arşivi oluşturmaya başlayın.
        </div>
      )}
    </div>
  )
}
