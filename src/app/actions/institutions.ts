"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createCountry(name: string) {
  try {
    if (!name.trim()) return { success: false, error: "Ülke adı boş olamaz" }
    
    await prisma.country.create({
      data: { name: name.trim() }
    })
    
    revalidatePath("/institutions")
    return { success: true }
  } catch (error) {
    console.error("Country creation err:", error)
    return { success: false, error: "Bu ülke zaten ekli veya hata oluştu." }
  }
}

export async function deleteCountry(id: string) {
  try {
    await prisma.country.delete({ where: { id } })
    revalidatePath("/institutions")
    return { success: true }
  } catch (error) {
    console.error("Country deletion err:", error)
    return { success: false, error: "Silinirken hata oluştu" }
  }
}

export async function createSchool(countryId: string, name: string) {
  try {
    if (!name.trim() || !countryId) return { success: false, error: "Eksik bilgi" }
    
    await prisma.school.create({
      data: { 
        name: name.trim(),
        countryId 
      }
    })
    
    revalidatePath("/institutions")
    return { success: true }
  } catch (error) {
    console.error("School creation err:", error)
    return { success: false, error: "Hata oluştu." }
  }
}

export async function deleteSchool(id: string) {
  try {
    await prisma.school.delete({ where: { id } })
    revalidatePath("/institutions")
    return { success: true }
  } catch (error) {
    console.error("School deletion err:", error)
    return { success: false, error: "Silinirken hata oluştu" }
  }
}
