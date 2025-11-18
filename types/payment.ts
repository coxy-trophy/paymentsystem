export type PaymentStatus = "pending" | "completed" | "failed"

export interface Payment {
  id: string
  payerName: string
  email: string
  amount: number
  fee: number
  totalAmount: number
  reference: string
  status: PaymentStatus
  currency: string
  paystackReference?: string | null
  createdAt: string | Date
}
