"use client"

import { Search, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getBankDisplayName } from "@/lib/utils/bank-helpers"
import { ALL_CATEGORIES, CATEGORY_CONFIG } from "@/lib/calculations/categories"
import type {
  Ipo,
  ApplicationAccount,
  BankAccount,
  ApplicationCategory,
} from "@/types"

interface LedgerFiltersProps {
  searchQuery: string
  onSearchQueryChange: (q: string) => void
  isAnyFilterActive: boolean
  onResetFilters: () => void
  selectedIpoId: string
  onSelectedIpoIdChange: (id: string) => void
  ipos: Ipo[]
  ipoMap: Map<string, Ipo>
  ipoApplicationCounts: Map<string, number>
  totalApplicationsCount: number
  selectedAccountId: string
  onSelectedAccountIdChange: (id: string) => void
  accounts: ApplicationAccount[]
  accountMap: Map<string, ApplicationAccount>
  selectedBankId: string
  onSelectedBankIdChange: (id: string) => void
  bankAccounts: BankAccount[]
  bankMap: Map<string, BankAccount>
  selectedCategory: string
  onSelectedCategoryChange: (cat: string) => void
}

export function LedgerFilters({
  searchQuery,
  onSearchQueryChange,
  isAnyFilterActive,
  onResetFilters,
  selectedIpoId,
  onSelectedIpoIdChange,
  ipos,
  ipoMap,
  ipoApplicationCounts,
  totalApplicationsCount,
  selectedAccountId,
  onSelectedAccountIdChange,
  accounts,
  accountMap,
  selectedBankId,
  onSelectedBankIdChange,
  bankAccounts,
  bankMap,
  selectedCategory,
  onSelectedCategoryChange,
}: LedgerFiltersProps) {
  return (
    <Card className="min-w-0 rounded-xl border border-border/80 bg-card shadow-xs">
      <CardContent className="flex flex-col gap-3.5 p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              placeholder="Search IPO, account, bank, notes…"
              aria-label="Search applications ledger"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              className="h-9 rounded-lg bg-background pr-8 pl-9 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange("")}
                className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {isAnyFilterActive && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="h-9 w-fit gap-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear Filters
            </Button>
          )}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0">
          <div className="flex flex-col gap-1.5">
            <FieldLabel
              htmlFor="filter-ipo"
              className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
            >
              IPO
            </FieldLabel>
            <Select
              value={selectedIpoId}
              onValueChange={(val) => val && onSelectedIpoIdChange(val)}
            >
              <SelectTrigger
                id="filter-ipo"
                className="h-9 w-full truncate rounded-lg bg-background text-xs"
              >
                <SelectValue placeholder="All IPOs">
                  {(val) => {
                    if (!val || val === "all") return "All IPOs"
                    const ipo = ipoMap.get(val)
                    return ipo ? ipo.name : "All IPOs"
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectGroup>
                  <SelectItem value="all" label="All IPOs">
                    All IPOs ({totalApplicationsCount})
                  </SelectItem>
                  {ipos.map((ipo) => (
                    <SelectItem key={ipo.id} value={ipo.id} label={ipo.name}>
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="truncate">{ipo.name}</span>
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          {ipoApplicationCounts.get(ipo.id) || 0}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <FieldLabel
              htmlFor="filter-account"
              className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
            >
              Account
            </FieldLabel>
            <Select
              value={selectedAccountId}
              onValueChange={(val) => val && onSelectedAccountIdChange(val)}
            >
              <SelectTrigger
                id="filter-account"
                className="h-9 w-full truncate rounded-lg bg-background text-xs"
              >
                <SelectValue placeholder="All Accounts">
                  {(val) => {
                    if (!val || val === "all") return "All Accounts"
                    const acc = accountMap.get(val)
                    return acc ? acc.name : "All Accounts"
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectGroup>
                  <SelectItem value="all" label="All Accounts">
                    All Accounts ({accounts.length})
                  </SelectItem>
                  {accounts.map((acc) => (
                    <SelectItem key={acc.id} value={acc.id} label={acc.name}>
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="truncate">{acc.name}</span>
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          {acc.type === "my"
                            ? "My"
                            : `${acc.profitSharePercent}%`}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <FieldLabel
              htmlFor="filter-bank"
              className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
            >
              Bank Account
            </FieldLabel>
            <Select
              value={selectedBankId}
              onValueChange={(val) => val && onSelectedBankIdChange(val)}
            >
              <SelectTrigger
                id="filter-bank"
                className="h-9 w-full truncate rounded-lg bg-background text-xs"
              >
                <SelectValue placeholder="All Banks">
                  {(val) => {
                    if (!val || val === "all") return "All Banks"
                    const bank = bankMap.get(val)
                    return bank ? getBankDisplayName(bank) : "All Banks"
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectGroup>
                  <SelectItem value="all" label="All Banks">
                    All Banks ({bankAccounts.length})
                  </SelectItem>
                  {bankAccounts.map((b) => (
                    <SelectItem
                      key={b.id}
                      value={b.id}
                      label={getBankDisplayName(b)}
                    >
                      {getBankDisplayName(b)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <FieldLabel
              htmlFor="filter-category"
              className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
            >
              Quota Category
            </FieldLabel>
            <Select
              value={selectedCategory}
              onValueChange={(val) => val && onSelectedCategoryChange(val)}
            >
              <SelectTrigger
                id="filter-category"
                className="h-9 w-full truncate rounded-lg bg-background text-xs"
              >
                <SelectValue placeholder="All Categories">
                  {(val) => {
                    if (!val || val === "all") return "All Categories"
                    return (
                      CATEGORY_CONFIG[val as ApplicationCategory]?.label || val
                    )
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all" label="All Categories">
                    All Categories
                  </SelectItem>
                  {ALL_CATEGORIES.map((cat) => (
                    <SelectItem
                      key={cat}
                      value={cat}
                      label={`${CATEGORY_CONFIG[cat].shortLabel} (${CATEGORY_CONFIG[cat].amountLimitText})`}
                    >
                      {CATEGORY_CONFIG[cat].label} (
                      {CATEGORY_CONFIG[cat].amountLimitText})
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
