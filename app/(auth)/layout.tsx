import { ThemeToggle } from "@/components/shared/theme-toggle"
import {
  AuthAmbientBackdrop,
  AuthFooterFade,
} from "@/components/auth/auth-motion"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">
      {/* Subtle Ocean Teal atmospheric glow */}
      <AuthAmbientBackdrop>
        <div className="absolute -top-36 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px] dark:bg-primary/15" />
        <div className="absolute right-0 -bottom-40 h-80 w-80 rounded-full bg-success/8 blur-[110px]" />
      </AuthAmbientBackdrop>

      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex w-full max-w-[440px] flex-col items-center gap-6 outline-none"
      >
        {children}

        <AuthFooterFade>
          <footer className="text-center text-xs text-muted-foreground">
            <p>IPOLOG · Multi-Account IPO Portfolio &amp; Settlement Ledger</p>
          </footer>
        </AuthFooterFade>
      </main>
    </div>
  )
}
