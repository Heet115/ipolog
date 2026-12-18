"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "motion/react"
import { AnimateIcon } from "@animate-ui/react/icons"
import {
  motionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import { LayoutDashboard } from "@/components/animate-ui/icons/layout-dashboard"
import { Briefcase } from "@/components/animate-ui/icons/briefcase"
import { Layers } from "@/components/animate-ui/icons/layers"
import { Users } from "@/components/animate-ui/icons/users"
import { Landmark } from "@/components/animate-ui/icons/landmark"
import { HandCoins } from "@/components/animate-ui/icons/hand-coins"
import { Settings } from "@/components/animate-ui/icons/settings"
import { TrendingUp } from "@/components/animate-ui/icons/trending-up"
import { Search } from "@/components/animate-ui/icons/search"
import { ChevronUpDown } from "@/components/animate-ui/icons/chevron-up-down"
import { LogOut } from "@/components/animate-ui/icons/log-out"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarHighlight,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Kbd } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { useCommandPalette } from "@/components/shared/command-palette"
import { useAuth } from "@/lib/firebase/auth-context"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{
    className?: string
    animate?: boolean
    size?: number
  }>
}

const platformNav: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "IPOs", href: "/ipos", icon: Briefcase },
  { title: "Applications", href: "/applications", icon: Layers },
]

const managementNav: NavItem[] = [
  { title: "Accounts", href: "/accounts", icon: Users },
  { title: "Bank Accounts", href: "/bank-accounts", icon: Landmark },
  { title: "Settlements", href: "/settlements", icon: HandCoins },
]

const secondaryNav: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
]

function isRouteActive(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function getInitials(
  displayName?: string | null,
  email?: string | null
): string {
  const source = (displayName || email || "U").trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, signOut } = useAuth()
  const { isMobile, setOpenMobile } = useSidebar()
  const { openCommandPalette } = useCommandPalette()
  const reduceMotion = useShouldReduceMotion()
  const pillTransition = useTempoTransition(motionTokens.spring.selection)

  const [hoveredHref, setHoveredHref] = React.useState<string | null>(null)
  const [brandHovered, setBrandHovered] = React.useState(false)
  const [searchHovered, setSearchHovered] = React.useState(false)
  const [accountHovered, setAccountHovered] = React.useState(false)
  const [logoutOpen, setLogoutOpen] = React.useState(false)
  const [signingOut, setSigningOut] = React.useState(false)

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const handleOpenSearch = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
    openCommandPalette()
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
      setLogoutOpen(false)
      router.replace("/login")
      toast.add({
        title: "Signed out",
        description: "You have been logged out securely.",
        type: "success",
      })
    } catch {
      toast.add({
        title: "Sign out failed",
        description: "Could not sign out. Please try again.",
        type: "error",
      })
    } finally {
      setSigningOut(false)
    }
  }

  const initials = getInitials(user?.displayName, user?.email)
  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "Investor"

  const renderNavGroup = (label: string, items: NavItem[]) => {
    return (
      <SidebarGroup className="py-1.5">
        <SidebarGroupLabel className="px-2.5 text-[10px] font-semibold tracking-widest text-muted-foreground/80">
          {label}
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu className="gap-1">
            {items.map((item) => {
              const Icon = item.icon
              const isActive = isRouteActive(item.href, pathname)
              const isHovered = hoveredHref === item.href

              return (
                <SidebarMenuItem key={item.href}>
                  {isActive && (
                    <motion.span
                      layoutId="ipolog-sidebar-active-pill"
                      aria-hidden="true"
                      transition={
                        reduceMotion ? { duration: 0 } : pillTransition
                      }
                      className="pointer-events-none absolute inset-y-1.5 -left-1 z-10 w-[3px] rounded-full bg-primary group-data-[collapsible=icon]:hidden"
                    />
                  )}
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.title}
                    onClick={handleNavClick}
                    onPointerEnter={() => setHoveredHref(item.href)}
                    onPointerLeave={() =>
                      setHoveredHref((prev) =>
                        prev === item.href ? null : prev
                      )
                    }
                    className={cn(
                      "rounded-lg hover:bg-sidebar-accent/85",
                      isActive &&
                        "bg-primary/10 font-semibold text-primary ring-1 ring-primary/20 dark:bg-primary/16 dark:ring-primary/30 [&_svg]:text-primary"
                    )}
                    render={<Link href={item.href} />}
                  >
                    <Icon
                      animate={isHovered}
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    )
  }

  return (
    <>
      <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="gap-2.5 p-2.5 pb-1.5">
          <SidebarMenu className="in-data-[mobile=true]:pr-9">
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                tooltip="IPOLOG Dashboard"
                onClick={handleNavClick}
                onPointerEnter={() => setBrandHovered(true)}
                onPointerLeave={() => setBrandHovered(false)}
                className="rounded-xl hover:bg-sidebar-accent/70"
                render={<Link href="/dashboard" />}
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-sm shadow-primary/20">
                  <TrendingUp
                    animate={brandHovered}
                    className="size-4"
                    aria-hidden="true"
                  />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-heading text-sm font-bold tracking-tight text-foreground">
                    IPOLOG
                  </span>
                  <span className="truncate text-[11px] font-medium text-muted-foreground">
                    Portfolio Ledger
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={handleOpenSearch}
                onPointerEnter={() => setSearchHovered(true)}
                onPointerLeave={() => setSearchHovered(false)}
                tooltip="Quick search (⌘K)"
                className="h-9 rounded-lg border border-border/80 bg-background/85 text-muted-foreground shadow-xs group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:shadow-none hover:border-primary/35 hover:bg-background hover:text-foreground"
              >
                <Search
                  animate={searchHovered}
                  className="size-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="flex-1 truncate text-xs font-medium">
                  Quick jump…
                </span>
                <Kbd className="group-data-[collapsible=icon]:hidden">⌘K</Kbd>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarHighlight className="gap-0.5 pt-1">
            {renderNavGroup("Platform", platformNav)}
            {renderNavGroup("Operations", managementNav)}
            <SidebarSeparator className="my-1.5 opacity-60 group-data-[collapsible=icon]:hidden" />
            {renderNavGroup("Preferences", secondaryNav)}
          </SidebarHighlight>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border/60 p-2.5 in-data-[mobile=true]:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton
                      size="lg"
                      tooltip={displayName}
                      onPointerEnter={() => setAccountHovered(true)}
                      onPointerLeave={() => setAccountHovered(false)}
                      className="rounded-xl border border-transparent hover:border-border/70 hover:bg-sidebar-accent data-[popup-open]:border-border/70 data-[popup-open]:bg-sidebar-accent"
                    />
                  }
                >
                  <div className="relative shrink-0">
                    <Avatar className="size-8 rounded-lg border border-border/70">
                      {user?.photoURL && (
                        <AvatarImage src={user.photoURL} alt={displayName} />
                      )}
                      <AvatarFallback className="rounded-lg bg-primary/12 text-xs font-semibold text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      aria-hidden="true"
                      className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full bg-success ring-2 ring-sidebar"
                    />
                  </div>
                  <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate text-sm font-medium text-foreground">
                      {displayName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user?.email || ""}
                    </span>
                  </div>
                  <ChevronUpDown
                    animate={accountHovered}
                    className="ml-auto size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  side={isMobile ? "top" : "right"}
                  align="end"
                  sideOffset={8}
                  className="w-60 rounded-xl"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="p-2 font-normal">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8 rounded-lg border border-border/70">
                          {user?.photoURL && (
                            <AvatarImage
                              src={user.photoURL}
                              alt={displayName}
                            />
                          )}
                          <AvatarFallback className="rounded-lg bg-primary/12 text-xs font-semibold text-primary">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid min-w-0 flex-1 text-left leading-tight">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {displayName}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {user?.email || ""}
                          </span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <AnimateIcon animateOnHover asChild>
                      <DropdownMenuItem
                        onClick={() => {
                          handleNavClick()
                          router.push("/settings")
                        }}
                      >
                        <Settings className="size-4" aria-hidden="true" />
                        <span>Account Settings</span>
                      </DropdownMenuItem>
                    </AnimateIcon>
                    <AnimateIcon animateOnHover asChild>
                      <DropdownMenuItem onClick={handleOpenSearch}>
                        <Search className="size-4" aria-hidden="true" />
                        <span>Command Palette</span>
                        <Kbd className="ml-auto">⌘K</Kbd>
                      </DropdownMenuItem>
                    </AnimateIcon>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <AnimateIcon animateOnHover asChild>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setLogoutOpen(true)}
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        <span>Sign Out</span>
                      </DropdownMenuItem>
                    </AnimateIcon>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of IPOLOG?</AlertDialogTitle>
            <AlertDialogDescription>
              You can sign back in anytime with your email or Google account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={signingOut}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut && (
                <Spinner className="size-4" data-icon="inline-start" />
              )}
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
