import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY
const PAYSTACK_BASE_URL = "https://api.paystack.co"

if (!PAYSTACK_SECRET_KEY) {
  // Do not throw at import time during build for environments without secrets,
  // but fail fast on request if missing.
}

export async function POST(req: NextRequest) {
  try {
    if (!PAYSTACK_SECRET_KEY) {
      return NextResponse.json({ error: "Server misconfiguration: PAYSTACK_SECRET_KEY is not set" }, { status: 500 })
    }

    const body = await req.json()
    const { payerName, email, amount, reference, currency, channels } = body as {
      payerName: string
      email: string
      amount: number
      reference: string
      currency?: string
      channels?: string[]
    }

    if (!payerName || !email || !amount || !reference) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // 1) Compute fees and totals
    const curr = (currency || "GHS").toUpperCase()
    const fee = Number((amount * 0.02).toFixed(2))
    const totalAmount = Number((amount + fee).toFixed(2))

    // 2) Create DB payment record (base amount + fee metadata)
    const payment = await prisma.payment.create({
      data: {
        payerName,
        email,
        amount,
        reference,
        status: "PENDING",
        currency: curr,
        fee,
        totalAmount,
      },
    })

    // 2) Initialize Paystack
    const callbackUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/paystack/callback`

    const initRes = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: Math.round(totalAmount * 100), // minor units (pesewas for GHS)
        reference,
        currency: curr,
        callback_url: callbackUrl,
        ...(Array.isArray(channels) && channels.length ? { channels } : {}),
        metadata: {
          paymentId: payment.id,
          payerName,
          baseAmount: amount,
          fee,
          totalAmount,
          currency: curr,
        },
      }),
    })

    const initData = await initRes.json()
    if (!initRes.ok || !initData?.status) {
      // Mark failed in DB
      await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } })
      return NextResponse.json({ error: initData?.message || "Failed to initialize payment" }, { status: 400 })
    }

    return NextResponse.json({
      authorization_url: initData.data.authorization_url as string,
      access_code: initData.data.access_code as string,
      reference: initData.data.reference as string,
      paymentId: payment.id,
    })
  } catch (err) {
    console.error("[paystack:initialize]", err)
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 })
  }
}
