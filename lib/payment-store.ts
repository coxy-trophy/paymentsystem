// In-memory payment storage (in production, use a database)
export interface Payment {
  id: string
  payerName: string
  amount: number
  reference: string
  status: "pending" | "completed" | "failed"
  createdAt: Date
  paystackReference?: string
  currency: string // e.g., GHS
  fee: number // processing fee added to amount (same currency)
  totalAmount: number // amount + fee
}

class PaymentStore {
  private payments: Map<string, Payment> = new Map()

  addPayment(payment: Omit<Payment, "id" | "createdAt">): Payment {
    const id = Math.random().toString(36).substr(2, 9)
    const fullPayment: Payment = {
      ...payment,
      id,
      createdAt: new Date(),
    }
    this.payments.set(id, fullPayment)
    return fullPayment
  }

  getPayments(): Payment[] {
    return Array.from(this.payments.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  getPaymentById(id: string): Payment | undefined {
    return this.payments.get(id)
  }

  updatePaymentStatus(id: string, status: Payment["status"], paystackReference?: string): void {
    const payment = this.payments.get(id)
    if (payment) {
      payment.status = status
      if (paystackReference) {
        payment.paystackReference = paystackReference
      }
    }
  }

  getPaymentStats() {
    const payments = this.getPayments()
    return {
      total: payments.length,
      completed: payments.filter((p) => p.status === "completed").length,
      pending: payments.filter((p) => p.status === "pending").length,
      failed: payments.filter((p) => p.status === "failed").length,
      totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
    }
  }
}

export const paymentStore = new PaymentStore()
