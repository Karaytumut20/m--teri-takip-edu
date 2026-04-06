"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createCustomerProfile(data: {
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
}) {
  try {
    const customer = await prisma.customer.create({
      data: {
        ...data,
        status: "YENI_KAYIT"
      }
    })
    revalidatePath("/customers")
    return { success: true, id: customer.id }
  } catch (error) {
    console.error("Create profile error:", error)
    return { success: false }
  }
}

export async function importCustomers(customersData: Record<string, unknown>[]) {
  try {
    // customersData is expected to be an array of objects
    // Example: { Ad: 'John', Soyad: 'Doe', Telefon: '123...', 'E-posta': 'j@d.com', 'İlgilendiği Ülke': 'İngiltere' }
    
    let count = 0;
    
    for (const row of customersData) {
      if (!row['Ad'] || !row['Soyad']) continue; // Skip invalid
      
      await prisma.customer.create({
        data: {
          firstName: String(row['Ad']),
          lastName: String(row['Soyad']),
          phone: row['Telefon'] ? String(row['Telefon']) : null,
          email: row['E-posta'] ? String(row['E-posta']) : null,
          targetCountry: row['İlgilendiği Ülke'] ? String(row['İlgilendiği Ülke']) : null,
          status: "YENI_KAYIT"
        }
      })
      count++;
    }

    revalidatePath("/customers")
    return { success: true, count }
  } catch (error) {
    console.error("Import error: ", error)
    return { success: false, error: "Hata oluştu." }
  }
}

export async function updateCustomerStatus(id: string, status: string) {
  try {
    await prisma.customer.update({
      where: { id },
      data: { status }
    })
    revalidatePath("/customers")
    revalidatePath(`/customers/${id}`)
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function updateCustomerProfile(id: string, data: {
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
}) {
  try {
    await prisma.customer.update({
      where: { id },
      data
    })
    revalidatePath("/customers")
    revalidatePath(`/customers/${id}`)
    return { success: true }
  } catch (error) {
    console.error(error)
    return { success: false }
  }
}

export async function addNote(customerId: string, content: string) {
  try {
    await prisma.note.create({
      data: {
        content,
        customerId
      }
    })
    revalidatePath(`/customers/${customerId}`)
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function addReminder(customerId: string, title: string, date: Date) {
  try {
    await prisma.reminder.create({
      data: {
        title,
        date,
        customerId
      }
    })
    revalidatePath(`/customers/${customerId}`)
    revalidatePath("/")
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function completeReminder(id: string) {
  try {
    await prisma.reminder.update({
      where: { id },
      data: { isCompleted: true }
    })
    revalidatePath("/")
    return { success: true }
  } catch {
    return { success: false }
  }
}

// === FAZ 3 ACTIONS ===

export async function addDocument(customerId: string, name: string) {
  try {
    await prisma.document.create({
      data: { name, customerId }
    })
    revalidatePath(`/customers/${customerId}`)
    return { success: true }
  } catch (error) {
    console.error(error)
    return { success: false }
  }
}

export async function toggleDocumentStatus(id: string, isCollected: boolean, customerId: string) {
  try {
    await prisma.document.update({
      where: { id },
      data: { isCollected }
    })
    revalidatePath(`/customers/${customerId}`)
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function deleteDocument(id: string, customerId: string) {
  try {
    await prisma.document.delete({ where: { id } })
    revalidatePath(`/customers/${customerId}`)
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function updateCustomerFinance(customerId: string, totalAmount: number | null, paidAmount: number | null) {
  try {
    await prisma.customer.update({
      where: { id: customerId },
      data: { totalAmount, paidAmount }
    })
    revalidatePath(`/customers/${customerId}`)
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function deleteCustomerProfile(id: string) {
  try {
    await prisma.customer.delete({ where: { id } })
    revalidatePath("/customers")
    return { success: true }
  } catch (error) {
    console.error("Delete customer error:", error)
    return { success: false }
  }
}
