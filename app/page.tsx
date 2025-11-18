import { LandingPage } from "@/components/landing-page"
import { ThemeProvider } from "@/lib/theme-provider"

export default function Home() {
  return (
    <ThemeProvider>
      <LandingPage />
    </ThemeProvider>
  )
}
