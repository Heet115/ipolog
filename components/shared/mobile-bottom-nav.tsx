"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Briefcase,
  FileSpreadsheet,
  HandCoins,
  Menu,
} from "lucide-react"
import {
  BottomNavigation,
  BottomNavigationHighlight,
  BottomNavigationHighlightItem,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "@animate-ui/react/primitives/bottom-navigation"
import { useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

const MOBILE_TABS = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "IPOs", href: "/ipos", icon: Briefcase },
  { label: "Ledger", href: "/applications", icon: FileSpreadsheet },
  { label: "Settle", href: "/settlements", icon: HandCoins },
] as const

export function MobileBottomNav() {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  const activeValue = React.useMemo(() => {
    const matched = MOBILE_TABS.find(
      (tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`)
    )
    return matched?.href ?? ""
  }, [pathname])

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/92 backdrop-blur-lg md:hidden">
      <BottomNavigation
        value={activeValue}
        scrollBehavior="none"
        aria-label="Primary mobile navigation"
        className="mx-auto grid max-w-md grid-cols-5 items-center gap-1 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
      >
        <div className="col-span-4">
          <BottomNavigationHighlight className="rounded-xl bg-primary/12 dark:bg-primary/18">
            <div className="grid grid-cols-4 items-center gap-1">
              {MOBILE_TABS.map((item) => {
                const Icon = item.icon
                const isActive = activeValue === item.href

                return (
                  <BottomNavigationHighlightItem
                    key={item.href}
                    value={item.href}
                    className="min-w-0"
                  >
                    <BottomNavigationItem
                      value={item.href}
                      asChild
                      className={cn(
                        "relative flex min-h-12 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40",
                        isActive
                          ? "font-semibold text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Link href={item.href}>
                        <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                        <BottomNavigationLabel
                          show="always"
                          className="leading-none"
                        >
                          {item.label}
                        </BottomNavigationLabel>
                      </Link>
                    </BottomNavigationItem>
                  </BottomNavigationHighlightItem>
                )
              })}
            </div>
          </BottomNavigationHighlight>
        </div>

        <button
          type="button"
          onClick={() => setOpenMobile(true)}
          aria-label="Open full navigation menu"
          className="col-span-1 flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Menu className="size-4.5 shrink-0" aria-hidden="true" />
          <span className="leading-none">More</span>
        </button>
      </BottomNavigation>
    </div>
  )
}
