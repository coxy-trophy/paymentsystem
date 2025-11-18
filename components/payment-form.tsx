"use client"

import React from "react"

import { useState } from "react"
// paymentStore is now managed server-side via API, no direct import needed here

interface PaymentFormProps {
  onSuccess?: (paymentId: string) => void
}

export function PaymentForm({ onSuccess }: PaymentFormProps) {
  const [formData, setFormData] = useState({
    payerName: "",
    email: "",
    amount: "",
    reference: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [applePayAvailable, setApplePayAvailable] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Validation
    if (!formData.payerName.trim()) {
      setError("Payer name is required")
      setLoading(false)
      return
    }

    const amount = Number.parseFloat(formData.amount)
    if (!amount || amount <= 0) {
      setError("Amount must be a positive number")
      setLoading(false)
      return
    }

    // Basic email validation
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("A valid email address is required")
      setLoading(false)
      return
    }

    if (!formData.reference.trim()) {
      setError("Reference identifier is required")
      setLoading(false)
      return
    }

    try {
      await initializeAndRedirect({ amount, channels: undefined })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.")
      setLoading(false)
    }
  }

  async function initializeAndRedirect({ amount, channels }: { amount: number; channels?: string[] | undefined }) {
    const res = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        payerName: formData.payerName,
        email: formData.email,
        amount,
        reference: formData.reference,
        currency: "GHS",
        ...(channels ? { channels } : {}),
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      throw new Error(data?.error || "Failed to initialize payment")
    }

    // Reset form and redirect to Paystack authorization URL
    setFormData({ payerName: "", email: "", amount: "", reference: "" })
    onSuccess?.(data.paymentId)
    window.location.href = data.authorization_url
  }

  // Detect Apple Pay availability (Safari on supported devices)
  // Safe-access window to avoid SSR issues; this is a client component.
  React.useEffect(() => {
    try {
      const available = typeof window !== "undefined" &&
        // @ts-ignore - ApplePaySession may not exist on Window type
        (window.ApplePaySession && window.ApplePaySession.canMakePayments && window.ApplePaySession.canMakePayments())
      setApplePayAvailable(Boolean(available))
    } catch {
      setApplePayAvailable(false)
    }
  }, [])
  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-md">
      {/* Payer Name */}
      <div className="space-y-2">
        <label htmlFor="payerName" className="block text-sm font-medium text-foreground">
          Payer Name
        </label>
        <input
          id="payerName"
          type="text"
          name="payerName"
          value={formData.payerName}
          onChange={handleChange}
          placeholder="Enter full name"
          className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
          disabled={loading}
          required
        />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-medium text-foreground">
          Email
        </label>
        <input
          id="email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email"
          className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
          disabled={loading}
          required
        />
      </div>

      {/* Amount */}
      <div className="space-y-2">
        <label htmlFor="amount" className="block text-sm font-medium text-foreground">
          Amount (GHS)
        </label>
        <input
          id="amount"
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          placeholder="Enter amount"
          min="1"
          step="0.01"
          className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
          disabled={loading}
          required
        />
      </div>

      {/* Fee and Total (calculated) */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">Fee</label>
          <div className="w-full px-4 py-3 rounded-lg border border-input bg-muted/40 text-foreground">
            {(() => {
              const amt = Number.parseFloat(formData.amount || "0")
              const fee = isNaN(amt) ? 0 : Number((amt * 0.02).toFixed(2))
              return `GH₵${fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            })()}
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">Total</label>
          <div className="w-full px-4 py-3 rounded-lg border border-input bg-muted/40 text-foreground">
            {(() => {
              const amt = Number.parseFloat(formData.amount || "0")
              const fee = isNaN(amt) ? 0 : Number((amt * 0.02).toFixed(2))
              const total = amt + fee
              return `GH₵${(isNaN(total) ? 0 : total).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            })()}
          </div>
        </div>
      </div>

      {/* Reference */}
      <div className="space-y-2">
        <label htmlFor="reference" className="block text-sm font-medium text-foreground">
          Reference Identifier
        </label>
        <input
          id="reference"
          type="text"
          name="reference"
          value={formData.reference}
          onChange={handleChange}
          placeholder="e.g., INV-2024-001"
          className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
          disabled={loading}
          required
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full px-6 py-3 bg-accent text-accent-foreground rounded-lg font-semibold hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
      >
        {loading ? "Processing..." : "Proceed to Payment"}
      </button>

      {/* Apple Pay Button (if available) */}
      {applePayAvailable && (
        <button
          type="button"
          onClick={async () => {
            setError("")
            setLoading(true)
            // Reuse same validation as normal submit
            const amt = Number.parseFloat(formData.amount)
            if (!formData.payerName.trim()) {
              setError("Payer name is required")
              setLoading(false)
              return
            }
            if (!amt || amt <= 0) {
              setError("Amount must be a positive number")
              setLoading(false)
              return
            }
            if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
              setError("A valid email address is required")
              setLoading(false)
              return
            }
            if (!formData.reference.trim()) {
              setError("Reference identifier is required")
              setLoading(false)
              return
            }
            try {
              await initializeAndRedirect({ amount: amt, channels: ["apple_pay"] })
            } catch (err) {
              setError(err instanceof Error ? err.message : "Payment failed. Please try again.")
              setLoading(false)
            }
          }}
          disabled={loading}
          className="w-full px-6 py-3 bg-black text-white rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          {loading ? "Processing..." : "Pay with Apple Pay"}
        </button>
      )}
    </form>
  )
}
