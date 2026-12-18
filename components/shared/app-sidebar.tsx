"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Briefcase,
  FileSpreadsheet,
  Users,
  Landmark,
  HandCoins,
  Settings,
  LogOut,
  ChevronsUpDown,
  TrendingUp,
  Search,
  Loader2,
} from "lucide-react"
import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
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
import { useCommandPalette } from "@/components/shared/command-palette"
import { useAuth } from "@/lib/firebase/auth-context"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const platformNav: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "IPOs", href: "/ipos", icon: Briefcase },
  { title: "Applications", href: "/applications", icon: FileSpreadsheet },
]

const managementNav: NavItem[] = [
  { title: "Accounts", href: "/accounts", icon: Users },
  { title: "Bank Accounts", href: "/bank-accounts", icon: Landmark },
  { title: "Settlements", href: "/settlements", icon: HandCoins },
]

const secondaryNav: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
]

function getActiveGroupHref(items: NavItem[], pathname: string): string | null {
  const match = items.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  )
  return match?.href ?? null
}

function getInitials(displayName?: string | null, email?: string | null): string {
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
  const displayName = user?.displayName || user?.email?.split("@")[0] || "Investor"

  const renderNavGroup = (label: string, items: NavItem[]) => {
    const activeHref = getActiveGroupHref(items, pathname)

    return (
      <SidebarGroup>
        <SidebarGroupLabel>{label}</SidebarGroupLabel>
        <SidebarGroupContent>
          <Highlight
            mode="parent"
            controlledItems
            value={activeHref}
            forceUpdateBounds
            className="rounded-lg bg-primary/10 dark:bg-primary/15"
          >
            <SidebarMenu>
              {items.map((item) => {
                const Icon = item.icon
                const isActive = activeHref === item.href
                return (
                  <HighlightItem key={item.href} value={item.href}>
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={item.title}
                        onClick={handleNavClick}
                        className={cn(
                          isActive &&
                            "bg-transparent! font-semibold text-primary! [&_svg]:text-primary!"
                        )}
                        render={<Link href={item.href} />}
                      >
                        <Icon aria-hidden="true" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </HighlightItem>
                )
              })}
            </SidebarMenu>
          </Highlight>
        </SidebarGroupContent>
      </SidebarGroup>
    )
  }

  return (
    <>
      <Sidebar collapsible="icon" {...props}>
        <SidebarHeader className="gap-2 pt-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                onClick={handleNavClick}
                tooltip="IPOLOG Dashboard"
                className="hover:bg-sidebar-accent/70"
                render={<Link href="/dashboard" />}
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                  <TrendingUp className="size-4" aria-hidden="true" />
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
                tooltip="Quick search (⌘K)"
                className="border border-border/70 bg-background/80 text-muted-foreground shadow-xs hover:bg-background hover:text-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:shadow-none"
              >
                <Search className="size-4 shrink-0" aria-hidden="true" />
                <span className="flex-1 truncate text-xs">Quick jump…</span>
                <Kbd className="group-data-[collapsible=icon]:hidden">⌘K</Kbd>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          {renderNavGroup("Platform", platformNav)}
          {renderNavGroup("Operations", managementNav)}
          {renderNavGroup("Preferences", secondaryNav)}
        </SidebarContent>

        <SidebarFooter className="pb-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton
                      size="lg"
                      tooltip={displayName}
                      className="rounded-xl border border-transparent hover:border-border/70 hover:bg-sidebar-accent data-[popup-open]:bg-sidebar-accent"
                    />
                  }
                >
                  <Avatar className="size-8 rounded-lg border border-border/70">
                    {user?.photoURL && (
                      <AvatarImage src={user.photoURL} alt={displayName} />
                    )}
                    <AvatarFallback className="rounded-lg bg-primary/12 text-xs font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate text-sm font-medium text-foreground">
                      {displayName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user?.email || ""}
                    </span>
                  </div>
                  <ChevronsUpDown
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
                            <AvatarImage src={user.photoURL} alt={displayName} />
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
                    <DropdownMenuItem
                      onClick={() => {
                        handleNavClick()
                        router.push("/settings")
                      }}
                    >
                      <Settings className="size-4" aria-hidden="true" />
                      <span>Account Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleOpenSearch}>
                      <Search className="size-4" aria-hidden="true" />
                      <span>Command Palette</span>
                      <Kbd className="ml-auto">⌘K</Kbd>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setLogoutOpen(true)}
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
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
                <Loader2 className="size-4 animate-spin" data-icon="inline-start" aria-hidden="true" />
              )}
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
