"use client"

import { ThemeToggle } from "./ui/theme-toggle"
import { LogOut } from "lucide-react"

interface AdminHeaderProps {
  onLogout?: () => void
}

export function AdminHeader({ onLogout }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <span className="text-accent-foreground font-bold text-sm">PP</span>
          </div>
          <h1 className="text-xl font-bold text-foreground">Payment Portal</h1>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline text-sm">Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}
