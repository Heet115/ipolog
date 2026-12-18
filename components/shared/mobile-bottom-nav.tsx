"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"
import {
  BottomNavigation,
  BottomNavigationAccessory,
  BottomNavigationHighlight,
  BottomNavigationHighlightItem,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "@animate-ui/react/primitives/bottom-navigation"
import {
  motionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import { LayoutDashboard } from "@/components/animate-ui/icons/layout-dashboard"
import { Briefcase } from "@/components/animate-ui/icons/briefcase"
import { Layers } from "@/components/animate-ui/icons/layers"
import { HandCoins } from "@/components/animate-ui/icons/hand-coins"
import { Menu } from "@/components/animate-ui/icons/menu"
import { useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

const MOBILE_TABS = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "IPOs", href: "/ipos", icon: Briefcase },
  { label: "Ledger", href: "/applications", icon: Layers },
  { label: "Settle", href: "/settlements", icon: HandCoins },
] as const

const SECONDARY_ROUTES = ["/accounts", "/bank-accounts", "/settings"] as const

export function MobileBottomNav() {
  const pathname = usePathname()
  const { openMobile, setOpenMobile } = useSidebar()
  const reduceMotion = useShouldReduceMotion()
  const pressTransition = useTempoTransition(motionTokens.spring.press)

  const activeValue = React.useMemo(() => {
    const matched = MOBILE_TABS.find(
      (tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`)
    )
    return matched?.href ?? ""
  }, [pathname])

  const isSecondaryRoute = React.useMemo(
    () =>
      SECONDARY_ROUTES.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`)
      ),
    [pathname]
  )

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md md:hidden">
      <BottomNavigation
        value={activeValue}
        scrollBehavior="none"
        aria-label="Primary mobile navigation"
        className="flex w-full items-center justify-center gap-2"
      >
        {/* Floating Pill Dock */}
        <div className="pointer-events-auto relative min-w-0 flex-1 rounded-full border border-border/85 bg-card/92 p-1.5 shadow-xl ring-1 shadow-slate-950/12 ring-black/5 backdrop-blur-xl dark:bg-card/88 dark:shadow-black/50 dark:ring-white/10">
          <BottomNavigationHighlight className="inset-0 rounded-full bg-primary shadow-sm shadow-primary/25">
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
                        "relative z-10 flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-full px-1.5 py-1.5 text-[10.5px] leading-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden",
                        isActive
                          ? "font-semibold text-primary-foreground"
                          : "font-medium text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Link href={item.href}>
                        <Icon
                          animate={isActive}
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                        <BottomNavigationLabel
                          show="always"
                          className="leading-none tracking-tight"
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

        {/* Floating Circular Menu Pill */}
        <BottomNavigationAccessory className="pointer-events-auto shrink-0">
          <motion.button
            type="button"
            onClick={() => setOpenMobile(true)}
            aria-label="Open full navigation menu"
            aria-expanded={openMobile}
            initial={reduceMotion ? undefined : { transform: "scale(1)" }}
            whileTap={reduceMotion ? undefined : { transform: "scale(0.92)" }}
            transition={pressTransition}
            className={cn(
              "relative flex size-[58px] flex-col items-center justify-center gap-0.5 rounded-full border bg-card/92 text-[10.5px] leading-none shadow-xl ring-1 shadow-slate-950/12 ring-black/5 backdrop-blur-xl transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden dark:bg-card/88 dark:shadow-black/50 dark:ring-white/10",
              isSecondaryRoute || openMobile
                ? "border-primary/50 font-semibold text-primary ring-primary/20"
                : "border-border/85 font-medium text-muted-foreground hover:text-foreground"
            )}
          >
            {isSecondaryRoute && !openMobile && (
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-3 size-1.5 rounded-full bg-primary"
              />
            )}
            <Menu
              animate={openMobile}
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span className="leading-none tracking-tight">More</span>
          </motion.button>
        </BottomNavigationAccessory>
      </BottomNavigation>
    </div>
  )
}
