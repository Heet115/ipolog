"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { DownloadCloud } from "lucide-react"
import { AnimateIcon } from "@animate-ui/react/icons"
import { Search } from "@/components/animate-ui/icons/search"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { usePageTitleContext } from "@/components/shared/page-title-context"
import { useCommandPalette } from "@/components/shared/command-palette"

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  ipos: "IPOs & Issues",
  applications: "All Applications",
  accounts: "Demat Accounts",
  "bank-accounts": "Bank Accounts",
  settlements: "Settlements",
  settings: "Settings",
}

export function Header() {
  const pathname = usePathname()
  const pageTitleCtx = usePageTitleContext()
  const { openCommandPalette } = useCommandPalette()

  const segments = pathname.split("/").filter(Boolean)

  const breadcrumbs = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/")
    const isLast = index === segments.length - 1
    let label = ROUTE_LABELS[segment] || segment

    if (isLast && pageTitleCtx?.customTitle) {
      label = pageTitleCtx.customTitle
    }

    return { href, label, isLast }
  })

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 rounded-t-2xl border-b border-border/70 bg-background/85 px-3 backdrop-blur-md transition-[width,height] ease-linear motion-reduce:transition-none sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="size-8 rounded-lg" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList>
            {breadcrumbs.length === 0 ? (
              <BreadcrumbItem>
                <BreadcrumbPage className="font-heading text-sm font-semibold">
                  Dashboard
                </BreadcrumbPage>
              </BreadcrumbItem>
            ) : (
              breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.href}>
                  {index > 0 && <BreadcrumbSeparator />}
                  <BreadcrumbItem className="min-w-0">
                    {crumb.isLast ? (
                      <BreadcrumbPage className="max-w-[180px] truncate font-heading text-sm font-semibold sm:max-w-xs">
                        {crumb.label}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink
                        render={<Link href={crumb.href} />}
                        className="text-sm text-muted-foreground hover:text-foreground"
                      >
                        {crumb.label}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              ))
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <AnimateIcon animateOnHover asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openCommandPalette}
            aria-label="Open quick search"
            className="hidden h-9 gap-2 rounded-lg border-border/80 px-2.5 text-muted-foreground hover:text-foreground sm:inline-flex"
          >
            <Search className="size-3.5" aria-hidden="true" />
            <span className="text-xs font-medium">Search</span>
            <Kbd>⌘K</Kbd>
          </Button>
        </AnimateIcon>

        <AnimateIcon animateOnHover asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={openCommandPalette}
            aria-label="Open quick search"
            className="size-9 rounded-lg border-border/80 text-muted-foreground hover:text-foreground sm:hidden"
          >
            <Search className="size-4" aria-hidden="true" />
          </Button>
        </AnimateIcon>

        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-lg border-border/80"
          render={<Link href="/ipos?import=true" />}
          nativeButton={false}
        >
          <DownloadCloud
            className="size-3.5 text-primary"
            data-icon="inline-start"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Import IPO</span>
        </Button>

        <ThemeToggle />
      </div>
    </header>
  )
}
