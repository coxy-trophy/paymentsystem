import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

function toNumber(n: any): number {
  if (n == null) return 0
  const v = typeof n === "object" && "toNumber" in n ? // Prisma Decimal
    // @ts-ignore
    n.toNumber() : Number(n)
  return Number.isFinite(v) ? v : 0
}

export async function GET() {
  try {
    const rows = await prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
    })

    const payments = rows.map((p) => ({
      id: p.id,
      payerName: p.payerName,
      email: p.email,
      amount: toNumber(p.amount),
      fee: toNumber(p.fee),
      totalAmount: toNumber(p.totalAmount),
      reference: p.reference,
      status: p.status.toLowerCase() as "pending" | "completed" | "failed",
      currency: p.currency,
      paystackReference: p.paystackReference,
      createdAt: p.createdAt,
    }))

    const stats = {
      total: payments.length,
      completed: payments.filter((p) => p.status === "completed").length,
      pending: payments.filter((p) => p.status === "pending").length,
      failed: payments.filter((p) => p.status === "failed").length,
      totalAmount: payments.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.totalAmount, 0),
    }

    return NextResponse.json({ payments, stats })
  } catch (e) {
    console.error("[admin/payments] GET error", e)
    return NextResponse.json({ error: "Failed to load payments" }, { status: 500 })
  }
}
