"use client"

import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { AnimatedPillTabs } from "@/components/ui/animated-pills"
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
      <AnimatedPillTabs
        items={tabs}
        value={statusTab}
        onValueChange={setStatusTab}
        ariaLabel="Filter partners by settlement status"
      />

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
