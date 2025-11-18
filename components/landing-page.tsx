"use client"

import { useState } from "react"
import { PaymentForm } from "./payment-form"
import { Check, Lock, Zap } from "lucide-react"

export function LandingPage() {
  const [showSuccess, setShowSuccess] = useState(false)
  const [successId, setSuccessId] = useState("")

  const handlePaymentSuccess = (id: string) => {
    setSuccessId(id)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 5000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6 text-balance">
              Women In Action Network
          </h1>
          <p className="text-lg uppercase font-bold sm:text-xl text-green-600 text-balance">
              Payment Portal
          </p>
        </div>
      </section>

      {/* Payment Form Section */}
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto">
          <div className="bg-card border border-border rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-foreground mb-8 text-center">Make a Payment</h2>
            <PaymentForm onSuccess={handlePaymentSuccess} />
          </div>
        </div>
      </section>

      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white rounded-lg p-4 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5" />
            <span>Payment processed successfully! ID: {successId.substring(0, 8)}...</span>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bottom-0 w-full bg-muted/50 border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground text-sm ">
          <p className={"pb-1"}>© 2025 Women In Action Network. All rights reserved.</p>
          <p className={"pb-1"}>Built with ❤️ by Odum Technologies LTD. Powered by Paystack</p>
          <img src={"/logo (1).png"} alt={'OTL logo'} width={150} height={150} className="mx-auto" />
        </div>
      </footer>
    </div>
  )
}
