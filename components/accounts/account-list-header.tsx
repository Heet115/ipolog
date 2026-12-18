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
import { AnimatedSegmentedControl } from "@/components/ui/animated-pills"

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
          placeholder="Search accounts, phone, or notes..."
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
                <ArrowUpDown
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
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
          <AnimatedSegmentedControl
            value={viewMode}
            onValueChange={onViewModeChange}
            ariaLabel="Account view mode"
            options={[
              {
                value: "grid",
                ariaLabel: "Grid view",
                title: "Grid View",
                label: <LayoutGrid className="size-3.5" aria-hidden="true" />,
              },
              {
                value: "table",
                ariaLabel: "Table view",
                title: "Table View",
                label: <TableIcon className="size-3.5" aria-hidden="true" />,
              },
            ]}
          />
        )}
      </div>
    </div>
  )
}
