"use client"

import * as React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { TrendingUp } from "lucide-react"
import { useAuth } from "@/lib/firebase/auth-context"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/shared/app-sidebar"
import { Header } from "@/components/shared/header"
import { AutoRefreshProvider } from "@/components/shared/auto-refresh-provider"
import { PageTitleProvider } from "@/components/shared/page-title-context"
import {
  CommandPalette,
  CommandPaletteProvider,
} from "@/components/shared/command-palette"
import { MobileBottomNav } from "@/components/shared/mobile-bottom-nav"
import { Spinner } from "@/components/ui/spinner"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [user, loading, router])

  if (loading || !user) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background"
      >
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <TrendingUp className="size-5" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner className="size-4" />
          <span>Loading your workspace…</span>
        </div>
      </div>
    )
  }

  return (
    <AutoRefreshProvider>
      <PageTitleProvider>
        <CommandPaletteProvider>
          <SidebarProvider>
            <AppSidebar variant="inset" />
            <SidebarInset id="main-content" tabIndex={-1}>
              <Header />
              <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:pb-8 lg:gap-6 lg:p-8">
                {children}
              </div>
              <MobileBottomNav />
            </SidebarInset>
            <CommandPalette />
          </SidebarProvider>
        </CommandPaletteProvider>
      </PageTitleProvider>
    </AutoRefreshProvider>
  )
}
