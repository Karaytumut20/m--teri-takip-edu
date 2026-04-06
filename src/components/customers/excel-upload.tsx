"use client"

import { useState } from "react"
import { Upload, Loader2 } from "lucide-react"
import * as xlsx from "xlsx"

import { Button } from "@/components/ui/button"
import { importCustomers } from "@/app/actions/customers"

export function ExcelUpload() {
  const [isUploading, setIsUploading] = useState(false)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const data = await file.arrayBuffer()
      const workbook = xlsx.read(data, { type: "array" })
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]
      const jsonData = xlsx.utils.sheet_to_json(worksheet) as Record<string, unknown>[]

      // Send JSON to server action
      const result = await importCustomers(jsonData)
      
      if (result.success) {
        alert(`Başarıyla ${result.count} öğrenci eklendi!`)
      } else {
        alert(`Hata: ${result.error}`)
      }
    } catch (error) {
      console.error(error)
      alert("Dosya okunurken bir hata oluştu.")
    } finally {
      setIsUploading(false)
      e.target.value = "" // reset input
    }
  }

  return (
    <div className="relative">
      <input
        type="file"
        accept=".xlsx, .xls, .csv"
        onChange={handleFileUpload}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={isUploading}
      />
      <Button variant="outline" className="flex items-center gap-2" disabled={isUploading}>
        {isUploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        Excel&apos;den İçe Aktar
      </Button>
    </div>
  )
}
