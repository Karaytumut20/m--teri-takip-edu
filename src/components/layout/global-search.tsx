"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

export function GlobalSearch() {
  const [search, setSearch] = useState("")
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!search.trim()) return
    
    // Yönlendirme işlemi
    const params = new URLSearchParams()
    params.set("search", search.trim())
    router.push(`/customers?${params.toString()}`)
    setSearch("")
  }

  return (
    <form onSubmit={handleSearch} className="relative w-full max-w-md hidden sm:block">
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        placeholder="Müşteri ara ve enter'a tıkla..."
        className="w-full pl-9 bg-muted/50 border-none focus-visible:ring-1"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
    </form>
  )
}
