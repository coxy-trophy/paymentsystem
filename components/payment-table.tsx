"use client"

import type { Payment } from "@/types/payment"
import { CheckCircle, Clock, XCircle, Copy } from "lucide-react"
import { useState } from "react"

interface PaymentTableProps {
  payments: Payment[]
}

export function PaymentTable({ payments }: PaymentTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const getStatusBadge = (status: Payment["status"]) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-500/20 text-green-700 dark:text-green-400 text-xs font-medium">
            <CheckCircle className="w-3 h-3" />
            Completed
          </span>
        )
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-medium">
            <Clock className="w-3 h-3" />
            Pending
          </span>
        )
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-500/20 text-red-700 dark:text-red-400 text-xs font-medium">
            <XCircle className="w-3 h-3" />
            Failed
          </span>
        )
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (payments.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No payments yet</p>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Payer Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Reference</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Total (GHS)</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-foreground">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment, index) => (
              <tr
                key={payment.id}
                className={`border-b border-border hover:bg-muted/50 transition-colors ${
                  index % 2 === 0 ? "bg-background" : "bg-muted/30"
                }`}
              >
                <td className="px-6 py-4 text-sm font-medium text-foreground">{payment.payerName}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2 group">
                    <code className="font-mono text-xs">{payment.reference}</code>
                    <button
                      onClick={() => copyToClipboard(payment.reference, payment.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                      title="Copy reference"
                    >
                      {copiedId === payment.id ? (
                        <span className="text-xs text-green-600">Copied!</span>
                      ) : (
                        <Copy className="w-3 h-3 text-muted-foreground hover:text-foreground" />
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-foreground text-right">
                  {payment.currency === "GHS"
                    ? `GH₵${payment.totalAmount.toLocaleString()}`
                    : `${payment.currency} ${payment.totalAmount.toLocaleString()}`}
                </td>
                <td className="px-6 py-4 text-center">{getStatusBadge(payment.status)}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {new Date(payment.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
