"use client"

import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"
import type { SettlementFilterTab } from "@/hooks/use-settlement-center"

interface SettlementControlsBarProps {
  statusTab: SettlementFilterTab
  setStatusTab: (tab: SettlementFilterTab) => void
  search: string
  setSearch: (search: string) => void
  totalPartnersCount: number
  pendingPartnersCount: number
  settledPartnersCount: number
  filteredCount: number
}

export function SettlementControlsBar({
  statusTab,
  setStatusTab,
  search,
  setSearch,
  totalPartnersCount,
  pendingPartnersCount,
  settledPartnersCount,
  filteredCount,
}: SettlementControlsBarProps) {
  const tabs: Array<{
    id: SettlementFilterTab
    label: string
    count: number
    dotClass?: string
  }> = [
    { id: "all", label: "All Partners", count: totalPartnersCount },
    {
      id: "pending",
      label: "Needs Settlement",
      count: pendingPartnersCount,
      dotClass:
        pendingPartnersCount > 0 ? "bg-warning" : "bg-muted-foreground",
    },
    { id: "settled", label: "Fully Settled", count: settledPartnersCount },
  ]

  return (
    <div className="flex flex-col gap-3.5">
      {/* Status Filter Pills */}
      <div
        role="group"
        aria-label="Filter partners by settlement status"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const active = statusTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusTab(tab.id)}
              className={cn(
                "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              {tab.dotClass && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    active ? "bg-primary-foreground" : tab.dotClass
                  )}
                />
              )}
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums",
                  active
                    ? "bg-primary-foreground/20 font-semibold text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Search Input & Count */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="w-full sm:w-72 md:w-80">
            <InputGroup className="h-9">
              <InputGroupAddon align="inline-start">
                <Search
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Search partner, phone, PAN, IPO…"
                aria-label="Search partner settlements"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="text-sm"
              />
              {search && (
                <InputGroupAddon align="inline-end">
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>

          {(search || statusTab !== "all") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("")
                setStatusTab("all")
              }}
              className="h-9 gap-1 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            Showing {filteredCount} partner{filteredCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  )
}
