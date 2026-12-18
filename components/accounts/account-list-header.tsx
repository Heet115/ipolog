"use client"

import {
  Search,
  LayoutGrid,
  Table as TableIcon,
  GripVertical,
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
import { ACCOUNT_SORT_LABELS, type AccountSortOption } from "@/types/account"

interface AccountListHeaderProps {
  search: string
  onSearchChange: (value: string) => void
  showArchived: boolean
  onToggleArchived: () => void
  archivedCount: number
  hasActiveAccounts: boolean
  reorderMode: boolean
  onEnterReorderMode: () => void
  sortBy: AccountSortOption
  onSortByChange: (val: AccountSortOption) => void
  viewMode: "grid" | "table"
  onViewModeChange: (val: "grid" | "table") => void
}

export function AccountListHeader({
  search,
  onSearchChange,
  showArchived,
  onToggleArchived,
  archivedCount,
  hasActiveAccounts,
  reorderMode,
  onEnterReorderMode,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
}: AccountListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-xs md:max-w-sm">
        <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search accounts or PAN..."
          aria-label="Search application accounts"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-8 w-full bg-background pl-8 text-xs"
          disabled={reorderMode}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {archivedCount > 0 && !reorderMode && (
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

        {/* Reorder Button — enabled when active accounts exist, hidden in reorder mode */}
        {!reorderMode && hasActiveAccounts && (
          <Button
            variant="outline"
            size="xs"
            onClick={onEnterReorderMode}
            className="h-8 text-xs"
          >
            <GripVertical data-icon="inline-start" />
            Reorder
          </Button>
        )}

        {/* Grid Sort Selector — hidden during reorder */}
        {!reorderMode && (
          <div className="flex shrink-0 items-center">
            <Select
              value={sortBy}
              onValueChange={(val) =>
                val && onSortByChange(val as AccountSortOption)
              }
            >
              <SelectTrigger
                className="h-9 gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium"
                aria-label="Sort Accounts"
              >
                <ArrowUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <SelectValue placeholder="Sort by">
                  {(val) =>
                    ACCOUNT_SORT_LABELS[val as AccountSortOption] || "Sort"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Object.entries(ACCOUNT_SORT_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key} label={label}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* View Mode Toggle — hidden during reorder */}
        {!reorderMode && (
          <div
            role="group"
            aria-label="Account view mode"
            className="flex h-9 shrink-0 items-center rounded-lg border border-border bg-muted/40 p-0.5"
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
        )}
      </div>
    </div>
  )
}
