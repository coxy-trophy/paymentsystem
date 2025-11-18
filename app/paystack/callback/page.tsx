"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

export default function PaystackCallbackPage() {
  const [status, setStatus] = useState<"pending" | "success" | "failed">("pending")
  const [message, setMessage] = useState<string>("Verifying payment...")

  useEffect(() => {
    const url = new URL(window.location.href)
    const reference = url.searchParams.get("reference")

    async function verify() {
      if (!reference) {
        setStatus("failed")
        setMessage("Missing payment reference.")
        return
      }
      try {
        const res = await fetch("/api/paystack/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference }),
        })
        const data = await res.json()
        if (!res.ok) {
          setStatus("failed")
          setMessage(data?.error || "Verification failed.")
          return
        }
        setStatus(data.status === "success" ? "success" : "failed")
        setMessage(
          data.status === "success"
            ? "Payment successful! You may close this page or return to home."
            : "Payment not successful. If funds were deducted, it may be reversed."
        )
      } catch (e) {
        setStatus("failed")
        setMessage("Network error during verification.")
      }
    }

    verify()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 shadow-lg text-center space-y-4">
        <h1 className="text-2xl font-bold text-foreground">Payment {status === "pending" ? "Verification" : "Status"}</h1>
        <p className="text-muted-foreground">{message}</p>
        <div className="pt-4">
          <Link href="/" className="inline-block px-6 py-3 bg-accent text-accent-foreground rounded-lg font-semibold">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  )
}
