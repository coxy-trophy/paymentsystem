import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY
const PAYSTACK_BASE_URL = "https://api.paystack.co"

export async function POST(req: NextRequest) {
  try {
    if (!PAYSTACK_SECRET_KEY) {
      return NextResponse.json({ error: "Server misconfiguration: PAYSTACK_SECRET_KEY is not set" }, { status: 500 })
    }

    const body = await req.json()
    const { reference } = body as { reference: string }

    if (!reference) {
      return NextResponse.json({ error: "Missing reference" }, { status: 400 })
    }

    const verifyRes = await fetch(`${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
      cache: "no-store",
    })

    const verifyData = await verifyRes.json()
    if (!verifyRes.ok || !verifyData?.status) {
      // Update status to failed if exists
      await prisma.payment.updateMany({ where: { reference }, data: { status: "FAILED", paystackReference: reference } })
      return NextResponse.json({ error: verifyData?.message || "Verification failed" }, { status: 400 })
    }

    const data = verifyData.data
    const status = data.status as string // success | failed | abandoned

    await prisma.payment.updateMany({
      where: { reference },
      data: { status: status === "success" ? "COMPLETED" : "FAILED", paystackReference: reference },
    })

    return NextResponse.json({
      status: status,
      amount: data.amount,
      currency: data.currency,
      paid_at: data.paid_at,
      gateway_response: data.gateway_response,
      metadata: data.metadata,
    })
  } catch (err) {
    console.error("[paystack:verify]", err)
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 })
  }
}
