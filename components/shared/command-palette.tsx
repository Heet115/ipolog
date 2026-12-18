"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { DownloadCloud, ArrowUpRight } from "lucide-react"
import { LayoutDashboard } from "@/components/animate-ui/icons/layout-dashboard"
import { Briefcase } from "@/components/animate-ui/icons/briefcase"
import { Layers } from "@/components/animate-ui/icons/layers"
import { Users } from "@/components/animate-ui/icons/users"
import { Landmark } from "@/components/animate-ui/icons/landmark"
import { HandCoins } from "@/components/animate-ui/icons/hand-coins"
import { Settings } from "@/components/animate-ui/icons/settings"
import { Plus } from "@/components/animate-ui/icons/plus"
import { Sun } from "@/components/animate-ui/icons/sun"
import { Moon } from "@/components/animate-ui/icons/moon"
import { Spinner } from "@/components/ui/spinner"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Badge } from "@/components/ui/badge"
import { useAnimatedTheme } from "@/components/theme-provider"
import { useAuth } from "@/lib/firebase/auth-context"
import { getIpos } from "@/lib/firebase/ipos"
import { getApplicationAccounts } from "@/lib/firebase/accounts"
import { getBankAccounts } from "@/lib/firebase/bank-accounts"
import { formatCurrency, getIpoStatus } from "@/lib/utils/ipo"
import {
  formatBankAccount,
  type Ipo,
  type ApplicationAccount,
  type BankAccount,
} from "@/types"

interface CommandPaletteContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  openCommandPalette: () => void
}

const CommandPaletteContext = React.createContext<
  CommandPaletteContextValue | undefined
>(undefined)

export function CommandPaletteProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault()
        setOpen((prev) => !prev)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const openCommandPalette = React.useCallback(() => {
    setOpen(true)
  }, [])

  const value = React.useMemo(
    () => ({ open, setOpen, openCommandPalette }),
    [open, openCommandPalette]
  )

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
    </CommandPaletteContext.Provider>
  )
}

export function useCommandPalette() {
  const ctx = React.useContext(CommandPaletteContext)
  if (!ctx) {
    throw new Error(
      "useCommandPalette must be used within CommandPaletteProvider"
    )
  }
  return ctx
}

const NAVIGATION_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    keywords: "home overview kpi",
  },
  {
    label: "IPOs & Issues",
    href: "/ipos",
    icon: Briefcase,
    keywords: "mainboard sme gmp",
  },
  {
    label: "All Applications",
    href: "/applications",
    icon: Layers,
    keywords: "ledger bids",
  },
  {
    label: "Demat Accounts",
    href: "/accounts",
    icon: Users,
    keywords: "pan demat partners",
  },
  {
    label: "Bank Accounts",
    href: "/bank-accounts",
    icon: Landmark,
    keywords: "asba upi limit",
  },
  {
    label: "Settlements",
    href: "/settlements",
    icon: HandCoins,
    keywords: "payouts partners",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    keywords: "profile preferences password",
  },
] as const

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette()
  const { user } = useAuth()
  const router = useRouter()
  const { resolved: resolvedTheme, toggleTheme } = useAnimatedTheme()

  const [loading, setLoading] = React.useState(false)
  const [ipos, setIpos] = React.useState<Ipo[]>([])
  const [accounts, setAccounts] = React.useState<ApplicationAccount[]>([])
  const [banks, setBanks] = React.useState<BankAccount[]>([])
  const fetchedUidRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (!open || !user) return
    if (fetchedUidRef.current === user.uid) return

    let cancelled = false

    const loadEntities = async () => {
      setLoading(true)
      try {
        const [ipoList, accountList, bankList] = await Promise.all([
          getIpos(user.uid, false),
          getApplicationAccounts(user.uid, false),
          getBankAccounts(user.uid, false),
        ])
        if (cancelled) return
        setIpos(ipoList.slice(0, 25))
        setAccounts(accountList.slice(0, 25))
        setBanks(bankList.slice(0, 25))
        fetchedUidRef.current = user.uid
      } catch (err) {
        console.warn("Command palette fetch failed:", err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadEntities()
    return () => {
      cancelled = true
    }
  }, [open, user])

  const runNavigation = React.useCallback(
    (href: string) => {
      setOpen(false)
      router.push(href)
    },
    [router, setOpen]
  )

  const handleToggleTheme = React.useCallback(() => {
    const next = resolvedTheme === "dark" ? "light" : "dark"
    setOpen(false)
    toggleTheme(next)
  }, [resolvedTheme, toggleTheme, setOpen])

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Quick Command & Navigation"
      description="Jump to any page, IPO, demat account, bank account, or quick action."
    >
      <Command shouldFilter>
        <CommandInput placeholder="Search IPOs, accounts, banks, pages, or actions…" />
        <CommandList className="max-h-[380px] overscroll-contain">
          <CommandEmpty>
            {loading ? (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Spinner className="size-4" aria-hidden="true" />
                Loading your portfolio…
              </span>
            ) : (
              "No matching pages, IPOs, or accounts found."
            )}
          </CommandEmpty>

          <CommandGroup heading="Quick Actions">
            <CommandItem
              value="Import New IPO from Market Data"
              onSelect={() => runNavigation("/ipos?import=true")}
            >
              <DownloadCloud className="text-primary" aria-hidden="true" />
              <span>Import Live IPO</span>
              <CommandShortcut>Action</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="Record Partner Settlement"
              onSelect={() => runNavigation("/settlements")}
            >
              <HandCoins className="text-primary" aria-hidden="true" />
              <span>Manage Partner Settlements</span>
              <CommandShortcut>Action</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="Add Demat Account PAN Partner"
              onSelect={() => runNavigation("/accounts?add=true")}
            >
              <Plus aria-hidden="true" />
              <span>Add Demat Account</span>
            </CommandItem>
            <CommandItem
              value="Add Bank Account ASBA"
              onSelect={() => runNavigation("/bank-accounts?add=true")}
            >
              <Plus aria-hidden="true" />
              <span>Add Bank Account</span>
            </CommandItem>
            <CommandItem
              value="Toggle Light Dark Theme Appearance"
              onSelect={handleToggleTheme}
            >
              {resolvedTheme === "dark" ? (
                <Sun aria-hidden="true" />
              ) : (
                <Moon aria-hidden="true" />
              )}
              <span>
                Switch to {resolvedTheme === "dark" ? "Light" : "Dark"} Theme
              </span>
              <CommandShortcut>D</CommandShortcut>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Pages">
            {NAVIGATION_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <CommandItem
                  key={item.href}
                  value={`${item.label} ${item.keywords}`}
                  onSelect={() => runNavigation(item.href)}
                >
                  <Icon aria-hidden="true" />
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="ml-auto size-3.5 text-muted-foreground opacity-60"
                    aria-hidden="true"
                  />
                </CommandItem>
              )
            })}
          </CommandGroup>

          {ipos.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="IPOs">
                {ipos.map((ipo) => {
                  const status = getIpoStatus(ipo)
                  return (
                    <CommandItem
                      key={ipo.id}
                      value={`ipo ${ipo.companyName || ipo.name} ${ipo.symbol || ""} ${status.label}`}
                      onSelect={() => runNavigation(`/ipos/${ipo.id}`)}
                    >
                      <Briefcase
                        className="text-muted-foreground"
                        aria-hidden="true"
                      />
                      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span className="truncate font-medium">
                          {ipo.companyName || ipo.name}
                        </span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="font-mono text-xs text-muted-foreground tabular-nums">
                            {formatCurrency(ipo.issuePrice)}
                          </span>
                          <Badge variant="outline" className="text-[10px]">
                            {status.label}
                          </Badge>
                        </div>
                      </div>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </>
          )}

          {accounts.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Demat Accounts">
                {accounts.map((account) => (
                  <CommandItem
                    key={account.id}
                    value={`account ${account.name} ${account.pan || ""} ${account.type}`}
                    onSelect={() => runNavigation("/accounts")}
                  >
                    <Users
                      className="text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span className="truncate font-medium">
                        {account.name}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">
                        {account.pan ||
                          (account.type === "my"
                            ? "Personal"
                            : `${account.profitSharePercent}% share`)}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          {banks.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Bank Accounts">
                {banks.map((bank) => (
                  <CommandItem
                    key={bank.id}
                    value={`bank ${bank.bankName} ${bank.nickname || ""} ${bank.last4 || ""}`}
                    onSelect={() => runNavigation("/bank-accounts")}
                  >
                    <Landmark
                      className="text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span className="truncate font-medium">
                        {formatBankAccount(bank)}
                      </span>
                      {bank.asbaLimit ? (
                        <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                          {formatCurrency(bank.asbaLimit)}
                        </span>
                      ) : null}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
