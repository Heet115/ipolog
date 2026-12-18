"use client"

import {
  Search,
  LayoutGrid,
  Table as TableIcon,
  ArrowUpDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BANK_SORT_LABELS, type BankSortOption } from "@/types/bank-account"

interface BankAccountListHeaderProps {
  search: string
  onSearchChange: (value: string) => void
  showArchived: boolean
  onToggleArchived: () => void
  archivedCount: number
  sortBy: BankSortOption
  onSortByChange: (val: BankSortOption) => void
  viewMode: "grid" | "table"
  onViewModeChange: (val: "grid" | "table") => void
}

export function BankAccountListHeader({
  search,
  onSearchChange,
  showArchived,
  onToggleArchived,
  archivedCount,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
}: BankAccountListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-xs md:max-w-sm">
        <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search bank name, nickname, last 4 digits..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-8 w-full bg-background pl-8 text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {archivedCount > 0 && (
          <Button
            variant="outline"
            size="xs"
            onClick={onToggleArchived}
            className="h-8 text-xs"
          >
            {showArchived
              ? "Hide Archived"
              : `Show Archived (${archivedCount})`}
          </Button>
        )}

        {/* Grid Sort Selector */}
        <div className="flex shrink-0 items-center">
          <Select
            value={sortBy}
            onValueChange={(val) =>
              val && onSortByChange(val as BankSortOption)
            }
          >
            <SelectTrigger
              className="h-9 gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium"
              aria-label="Sort Bank Accounts"
            >
              <ArrowUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <SelectValue placeholder="Sort by">
                {(val) => BANK_SORT_LABELS[val as BankSortOption] || "Sort"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {Object.entries(BANK_SORT_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key} label={label}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {/* View Mode Toggle */}
        <div
          role="group"
          aria-label="Bank view mode"
          className="flex h-9 items-center rounded-lg border border-border bg-muted/40 p-0.5"
        >
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            className={`flex h-full items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors ${
              viewMode === "grid"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="Grid View"
          >
            <LayoutGrid className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("table")}
            aria-label="Table view"
            aria-pressed={viewMode === "table"}
            className={`flex h-full items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors ${
              viewMode === "table"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="Table View"
          >
            <TableIcon className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
