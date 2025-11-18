"use client"

import { useEffect, useState } from "react"
import type { Payment } from "@/types/payment"
import { AdminHeader } from "@/components/admin-header"
import { PaymentStats } from "@/components/payment-stats"
import { PaymentTable } from "@/components/payment-table"
import { ThemeProvider } from "@/lib/theme-provider"
import { useRouter } from "next/navigation"

export default function AdminDashboard() {
  const router = useRouter()
  const [payments, setPayments] = useState<Payment[]>([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function ensureAuthAndLoad() {
      // Verify session via API
      const me = await fetch("/api/auth/me", { cache: "no-store" })
      if (!me.ok) {
        router.push("/admin/login")
        return
      }

      setIsAuthenticated(true)

      async function load() {
        try {
          const res = await fetch("/api/admin/payments", { cache: "no-store" })
          const data = await res.json()
          if (res.ok) {
            setPayments(data.payments as Payment[])
          }
        } catch (e) {
          // ignore
        } finally {
          setIsLoading(false)
        }
      }

      load()
      const interval = setInterval(load, 3000)
      return () => clearInterval(interval)
    }

    const cleanup = ensureAuthAndLoad()
    return () => {
      // if ensureAuthAndLoad returned a cleanup, await/ignore
      // no-op
    }
  }, [router])

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/admin/login")
  }

  if (isLoading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <p className="text-foreground">Loading...</p>
          </div>
        </div>
      </ThemeProvider>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        <AdminHeader onLogout={handleLogout} />

        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div>
              <h1 className="text-3xl font-bold text-foreground">Payments Dashboard</h1>
              <p className="text-muted-foreground mt-2">Real-time overview and management of all incoming payments</p>
            </div>

            {/* Statistics */}
            <PaymentStats payments={payments} />

            {/* Payments Table */}
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">Recent Payments</h2>
              <PaymentTable payments={payments} />
            </div>
          </div>
        </main>
      </div>
    </ThemeProvider>
  )
}
