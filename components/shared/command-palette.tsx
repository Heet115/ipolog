"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowUpRight, DownloadCloud, SearchX, X } from "lucide-react"
import { LayoutDashboard } from "@/components/animate-ui/icons/layout-dashboard"
import { Briefcase } from "@/components/animate-ui/icons/briefcase"
import { Layers } from "@/components/animate-ui/icons/layers"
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
import { AnimatedPillTabs } from "@/components/ui/animated-pills"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { useAnimatedTheme } from "@/components/theme-provider"
import { useAuth } from "@/lib/firebase/auth-context"
import { getIpos } from "@/lib/firebase/ipos"
import { getBankAccounts } from "@/lib/firebase/bank-accounts"
import { cn } from "@/lib/utils"
import { formatCurrency, getIpoStatus } from "@/lib/utils/ipo"
import { formatBankAccount, type Ipo, type BankAccount } from "@/types"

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

type CommandScope = "all" | "actions" | "pages" | "ipos" | "banks"

const STALE_TIME_MS = 30_000

const NAVIGATION_ITEMS = [
  {
    label: "Dashboard",
    description: "KPIs, MTM profit & action queue",
    href: "/dashboard",
    icon: LayoutDashboard,
    keywords: "home overview kpi analytics",
  },
  {
    label: "IPOs & Issues",
    description: "Browse Mainboard & SME IPOs",
    href: "/ipos",
    icon: Briefcase,
    keywords: "mainboard sme gmp issues",
  },
  {
    label: "All Applications",
    description: "Cross-IPO application ledger",
    href: "/applications",
    icon: Layers,
    keywords: "ledger bids applications",
  },
  {
    label: "Bank Accounts",
    description: "ASBA capital limits & UPI IDs",
    href: "/bank-accounts",
    icon: Landmark,
    keywords: "asba upi limit banks",
  },
  {
    label: "Settlements",
    description: "Partner payouts & WhatsApp ledgers",
    href: "/settlements",
    icon: HandCoins,
    keywords: "payouts partners whatsapp",
  },
  {
    label: "Settings",
    description: "Profile, security & account details",
    href: "/settings",
    icon: Settings,
    keywords: "profile preferences password",
  },
] as const

function CommandIconFrame({
  children,
  accent = false,
}: {
  children: React.ReactNode
  accent?: boolean
}) {
  return (
    <span
      data-slot="command-icon-frame"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors motion-reduce:transition-none group-data-[selected=true]/command-item:border-primary/30 group-data-[selected=true]/command-item:bg-primary/15 group-data-[selected=true]/command-item:text-primary",
        accent
          ? "border-primary/20 bg-primary/10 text-primary"
          : "border-border/70 bg-muted/50 text-muted-foreground"
      )}
    >
      {children}
    </span>
  )
}

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette()
  const { user } = useAuth()
  const router = useRouter()
  const { resolved: resolvedTheme, toggleTheme } = useAnimatedTheme()

  const inputRef = React.useRef<HTMLInputElement>(null)
  const lastPointerPosRef = React.useRef<{ x: number; y: number } | null>(null)

  const [search, setSearch] = React.useState("")
  const [scope, setScope] = React.useState<CommandScope>("all")
  const [disablePointerSelection, setDisablePointerSelection] =
    React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [ipos, setIpos] = React.useState<Ipo[]>([])
  const [banks, setBanks] = React.useState<BankAccount[]>([])
  const cacheMetaRef = React.useRef<{ uid: string; fetchedAt: number } | null>(
    null
  )

  const focusSearchInput = React.useCallback(() => {
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })
  }, [])

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen)
      if (!nextOpen) {
        setSearch("")
        setScope("all")
        setDisablePointerSelection(false)
      }
    },
    [setOpen]
  )

  const handleScopeChange = React.useCallback((nextScope: CommandScope) => {
    setScope(nextScope)
    setDisablePointerSelection(false)
  }, [])

  React.useEffect(() => {
    if (!open || !user) return

    const meta = cacheMetaRef.current
    const isFresh =
      meta !== null &&
      meta.uid === user.uid &&
      Date.now() - meta.fetchedAt < STALE_TIME_MS
    if (isFresh) return

    let cancelled = false

    const loadEntities = async () => {
      if (meta?.uid !== user.uid) {
        setIpos([])
        setBanks([])
      }
      setLoading(true)
      try {
        const [ipoList, bankList] = await Promise.all([
          getIpos(user.uid, false),
          getBankAccounts(user.uid, false),
        ])
        if (cancelled) return
        setIpos(ipoList.slice(0, 25))
        setBanks(bankList.slice(0, 25))
        cacheMetaRef.current = { uid: user.uid, fetchedAt: Date.now() }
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
      handleOpenChange(false)
      router.push(href)
    },
    [router, handleOpenChange]
  )

  const handleToggleTheme = React.useCallback(() => {
    const next = resolvedTheme === "dark" ? "light" : "dark"
    handleOpenChange(false)
    toggleTheme(next)
  }, [resolvedTheme, toggleTheme, handleOpenChange])

  const handleCommandKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Home" ||
        event.key === "End"
      ) {
        // Keep focus inside the input/command list so arrow keys navigate rows continuously,
        // and suspend synthetic pointermove re-selection while the list scrolls under a resting cursor.
        setDisablePointerSelection(true)
        const active = document.activeElement
        if (active && active !== inputRef.current) {
          inputRef.current?.focus({ preventScroll: true })
        }
      }
    },
    []
  )

  const handleListPointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const prev = lastPointerPosRef.current
      lastPointerPosRef.current = { x: event.clientX, y: event.clientY }
      if (!prev) return
      if (
        disablePointerSelection &&
        (Math.abs(event.clientX - prev.x) > 1 ||
          Math.abs(event.clientY - prev.y) > 1)
      ) {
        setDisablePointerSelection(false)
      }
    },
    [disablePointerSelection]
  )

  const scopeTabs = React.useMemo(
    () => [
      { id: "all" as const, label: "All" },
      { id: "actions" as const, label: "Actions", count: 4 },
      { id: "pages" as const, label: "Pages", count: NAVIGATION_ITEMS.length },
      { id: "ipos" as const, label: "IPOs", count: ipos.length },
      { id: "banks" as const, label: "Banks", count: banks.length },
    ],
    [ipos.length, banks.length]
  )

  const showActions = scope === "all" || scope === "actions"
  const showPages = scope === "all" || scope === "pages"
  const showIpos = (scope === "all" || scope === "ipos") && ipos.length > 0
  const showBanks = (scope === "all" || scope === "banks") && banks.length > 0

  const ipoItems = React.useMemo(() => {
    const seen = new Map<string, number>()
    return ipos.map((ipo) => {
      const primaryName = ipo.name || ipo.companyName
      const status = getIpoStatus(ipo)
      const baseValue =
        `ipo ${primaryName} ${ipo.companyName || ""} ${ipo.symbol || ""} ${status.label}`
          .trim()
      const count = seen.get(baseValue) ?? 0
      seen.set(baseValue, count + 1)
      const value = count > 0 ? `${baseValue} ${count + 1}` : baseValue
      return { ipo, primaryName, status, value }
    })
  }, [ipos])

  const bankItems = React.useMemo(() => {
    const seen = new Map<string, number>()
    return banks.map((bank) => {
      const baseValue =
        `bank ${bank.bankName} ${bank.nickname || ""} ${bank.last4 || ""} ${bank.upiId || ""}`
          .trim()
      const count = seen.get(baseValue) ?? 0
      seen.set(baseValue, count + 1)
      const value = count > 0 ? `${baseValue} ${count + 1}` : baseValue
      return { bank, value }
    })
  }, [banks])

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      initialFocus={inputRef}
      title="Quick Command & Navigation"
      description="Jump to any page, IPO, bank account, or quick action."
    >
      <Command
        loop
        shouldFilter
        disablePointerSelection={disablePointerSelection}
        onKeyDown={handleCommandKeyDown}
      >
        <CommandInput
          ref={inputRef}
          autoFocus
          value={search}
          onValueChange={(nextValue) => {
            setSearch(nextValue)
            setDisablePointerSelection(false)
          }}
          placeholder="Search IPOs, banks, pages, or actions…"
          endAddon={
            <div className="flex items-center gap-1.5">
              {search && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => {
                    setSearch("")
                    focusSearchInput()
                  }}
                  aria-label="Clear command search"
                  className="size-6 rounded-md text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </Button>
              )}
              <Kbd className="hidden sm:inline-flex">Esc</Kbd>
            </div>
          }
        />

        {/* Scope Filter Pills */}
        <div
          className="border-b border-border/60 bg-muted/20 px-3 py-2"
          onMouseDown={(e) => e.preventDefault()}
        >
          <AnimatedPillTabs
            items={scopeTabs}
            value={scope}
            onValueChange={handleScopeChange}
            ariaLabel="Filter command categories"
            variant="soft"
            className="pb-0"
          />
        </div>

        <CommandList key={scope} onPointerMove={handleListPointerMove}>
          <CommandEmpty>
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <Spinner className="size-5 text-primary" aria-hidden="true" />
                <span>Syncing your IPOs and bank accounts…</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2.5 text-muted-foreground">
                <SearchX className="size-6 opacity-60" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium text-foreground">
                    No matching results
                  </span>
                  <span>
                    Nothing matched in{" "}
                    {scope === "all" ? "your workspace" : scope}.
                  </span>
                </div>
                {(search || scope !== "all") && (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      setSearch("")
                      setScope("all")
                      focusSearchInput()
                    }}
                    className="mt-1 h-7 rounded-lg text-xs"
                  >
                    Reset search &amp; filter
                  </Button>
                )}
              </div>
            )}
          </CommandEmpty>

          {showActions && (
            <CommandGroup heading="Quick Actions">
              <CommandItem
                value="Import Live IPO Market Data"
                onSelect={() => runNavigation("/ipos?import=true")}
              >
                <CommandIconFrame accent>
                  <DownloadCloud aria-hidden="true" />
                </CommandIconFrame>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium">Import Live IPO</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Sync latest Mainboard &amp; SME issues
                  </span>
                </div>
                <ArrowUpRight
                  className="ml-auto size-3.5 text-muted-foreground/70 transition-transform group-data-[selected=true]/command-item:translate-x-0.5 group-data-[selected=true]/command-item:-translate-y-0.5 group-data-[selected=true]/command-item:text-primary motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </CommandItem>

              <CommandItem
                value="Manage Partner Settlements Payouts"
                onSelect={() => runNavigation("/settlements")}
              >
                <CommandIconFrame accent>
                  <HandCoins aria-hidden="true" />
                </CommandIconFrame>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium">
                    Manage Partner Settlements
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Review payouts &amp; share statements
                  </span>
                </div>
                <ArrowUpRight
                  className="ml-auto size-3.5 text-muted-foreground/70 transition-transform group-data-[selected=true]/command-item:translate-x-0.5 group-data-[selected=true]/command-item:-translate-y-0.5 group-data-[selected=true]/command-item:text-primary motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </CommandItem>

              <CommandItem
                value="Add Bank Account ASBA Limit UPI"
                onSelect={() => runNavigation("/bank-accounts?add=true")}
              >
                <CommandIconFrame accent>
                  <Plus aria-hidden="true" />
                </CommandIconFrame>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium">Add Bank Account</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Set ASBA funding limit &amp; UPI handle
                  </span>
                </div>
                <ArrowUpRight
                  className="ml-auto size-3.5 text-muted-foreground/70 transition-transform group-data-[selected=true]/command-item:translate-x-0.5 group-data-[selected=true]/command-item:-translate-y-0.5 group-data-[selected=true]/command-item:text-primary motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </CommandItem>

              <CommandItem
                value="Toggle Light Dark Theme Appearance"
                onSelect={handleToggleTheme}
              >
                <CommandIconFrame accent>
                  {resolvedTheme === "dark" ? (
                    <Sun aria-hidden="true" />
                  ) : (
                    <Moon aria-hidden="true" />
                  )}
                </CommandIconFrame>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium">
                    Switch to {resolvedTheme === "dark" ? "Light" : "Dark"}{" "}
                    Theme
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Toggle color mode across workspace
                  </span>
                </div>
                <CommandShortcut>D</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          )}

          {showActions && (showPages || showIpos || showBanks) && (
            <CommandSeparator />
          )}

          {showPages && (
            <CommandGroup heading="Pages">
              {NAVIGATION_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <CommandItem
                    key={item.href}
                    value={`${item.label} ${item.description} ${item.keywords}`}
                    onSelect={() => runNavigation(item.href)}
                  >
                    <CommandIconFrame>
                      <Icon aria-hidden="true" />
                    </CommandIconFrame>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate font-medium">{item.label}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="ml-auto size-3.5 text-muted-foreground/70 transition-transform group-data-[selected=true]/command-item:translate-x-0.5 group-data-[selected=true]/command-item:-translate-y-0.5 group-data-[selected=true]/command-item:text-primary motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </CommandItem>
                )
              })}
            </CommandGroup>
          )}

          {showPages && (showIpos || showBanks) && <CommandSeparator />}

          {showIpos && (
            <CommandGroup heading="IPOs">
              {ipoItems.map(({ ipo, primaryName, status, value }) => {
                const hasSubMeta =
                  Boolean(
                    ipo.companyName && ipo.name && ipo.companyName !== ipo.name
                  ) || ipo.lotSize > 0

                return (
                  <CommandItem
                    key={ipo.id}
                    value={value}
                    keywords={[ipo.id]}
                    onSelect={() => runNavigation(`/ipos/${ipo.id}`)}
                  >
                    <CommandIconFrame>
                      <Briefcase aria-hidden="true" />
                    </CommandIconFrame>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate font-medium">
                        {primaryName}
                      </span>
                      {hasSubMeta && (
                        <span className="truncate text-xs text-muted-foreground">
                          {[
                            ipo.companyName && ipo.companyName !== primaryName
                              ? ipo.companyName
                              : null,
                            ipo.lotSize > 0
                              ? `${ipo.lotSize} shares / lot`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {ipo.issuePrice > 0 && (
                        <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                          {formatCurrency(ipo.issuePrice)}
                        </span>
                      )}
                      <Badge
                        variant={status.variant}
                        className="h-5 px-2 text-[10px]"
                      >
                        {status.label}
                      </Badge>
                    </div>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          )}

          {showIpos && showBanks && <CommandSeparator />}

          {showBanks && (
            <CommandGroup heading="Bank Accounts">
              {bankItems.map(({ bank, value }) => (
                <CommandItem
                  key={bank.id}
                  value={value}
                  keywords={[bank.id]}
                  onSelect={() => runNavigation("/bank-accounts")}
                >
                  <CommandIconFrame>
                    <Landmark aria-hidden="true" />
                  </CommandIconFrame>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate font-medium">
                      {formatBankAccount(bank)}
                    </span>
                    <span className="truncate font-mono text-[11px] text-muted-foreground">
                      {bank.upiId ? `UPI: ${bank.upiId}` : "ASBA Linked Bank"}
                    </span>
                  </div>
                  {bank.asbaLimit ? (
                    <Badge
                      variant="outline"
                      className="shrink-0 font-mono text-[10px] tabular-nums"
                    >
                      {formatCurrency(bank.asbaLimit)}
                    </Badge>
                  ) : null}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>

        {/* Keyboard Footer Bar */}
        <div className="flex items-center justify-between gap-3 border-t border-border/60 bg-muted/25 px-3.5 py-2 text-[11px] text-muted-foreground">
          <span className="sm:hidden">Tap any result to jump right in</span>

          <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <KbdGroup>
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd>
              </KbdGroup>
              <span>Navigate</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>↵</Kbd>
              <span>Open</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>Esc</Kbd>
              <span>Close</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {loading ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Spinner className="size-3" aria-hidden="true" />
                <span>Syncing…</span>
              </span>
            ) : (
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <Kbd>⌘K</Kbd>
                <span>Toggle</span>
              </span>
            )}
          </div>
        </div>
      </Command>
    </CommandDialog>
  )
}
