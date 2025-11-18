"use client"

import type { Payment } from "@/types/payment"
import { TrendingUp } from "lucide-react"

interface PaymentStatsProps {
  payments: Payment[]
}

export function PaymentStats({ payments }: PaymentStatsProps) {
  const stats = {
    total: payments.length,
    completed: payments.filter((p) => p.status === "completed").length,
    pending: payments.filter((p) => p.status === "pending").length,
    totalAmount: payments
      .filter((p) => p.status === "completed")
      .reduce((sum, p) => sum + (p.totalAmount ?? p.amount), 0),
  }

  return (
    <div className="grid md:grid-cols-4 gap-4">
      {/* Total Payments */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Total Payments</p>
            <p className="text-3xl font-bold text-foreground">{stats.total}</p>
          </div>
          <TrendingUp className="w-5 h-5 text-accent" />
        </div>
      </div>

      {/* Completed */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Completed</p>
          <p className="text-3xl font-bold text-foreground">{stats.completed}</p>
        </div>
      </div>

      {/* Pending */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Pending</p>
          <p className="text-3xl font-bold text-accent">{stats.pending}</p>
        </div>
      </div>

      {/* Total Amount */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Total Amount (GHS)</p>
          <p className="text-3xl font-bold text-foreground">GH₵{stats.totalAmount.toLocaleString()}</p>
        </div>
      </div>
    </div>
  )
}
