"use client"

import {
  Search,
  Layers,
  LayoutGrid,
  Table as TableIcon,
  X,
  ArrowUpDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  AnimatedPillTabs,
  AnimatedSegmentedControl,
} from "@/components/ui/animated-pills"
import {
  IPO_SORT_LABELS,
  type StatusFilter,
  type TypeFilter,
  type IpoSortOption,
} from "@/types/ipo"

interface IpoListFiltersProps {
  search: string
  onSearchChange: (val: string) => void
  statusFilter: StatusFilter
  onStatusFilterChange: (val: StatusFilter) => void
  typeFilter: TypeFilter
  onTypeFilterChange: (val: TypeFilter) => void
  sortBy: IpoSortOption
  onSortByChange: (val: IpoSortOption) => void
  viewMode: "grid" | "table"
  onViewModeChange: (val: "grid" | "table") => void
  statusCounts: {
    all: number
    open: number
    upcoming: number
    allotment: number
    listed: number
    archived: number
  }
  totalFiltered: number
  onReset: () => void
}

export function IpoListFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
  statusCounts,
  totalFiltered,
  onReset,
}: IpoListFiltersProps) {
  const isFiltered = Boolean(
    search || typeFilter !== "all" || statusFilter !== "all"
  )

  const statusTabs: Array<{
    id: StatusFilter
    label: string
    count: number
    dotClass?: string
  }> = [
    { id: "all", label: "All", count: statusCounts.all },
    {
      id: "open",
      label: "Open",
      count: statusCounts.open,
      dotClass: statusCounts.open > 0 ? "bg-success" : "bg-muted-foreground",
    },
    { id: "upcoming", label: "Upcoming", count: statusCounts.upcoming },
    {
      id: "allotment_pending",
      label: "Allotment",
      count: statusCounts.allotment,
    },
    { id: "listed", label: "Listed", count: statusCounts.listed },
  ]

  if (statusCounts.archived > 0) {
    statusTabs.push({
      id: "archived",
      label: "Archived",
      count: statusCounts.archived,
    })
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Status Filter Pills */}
      <AnimatedPillTabs
        items={statusTabs}
        value={statusFilter}
        onValueChange={onStatusFilterChange}
        ariaLabel="Filter IPOs by status"
        className="w-full"
      />

      {/* Search, Type, Sort & View Toggle */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="w-full sm:w-64 md:w-72">
            <InputGroup className="h-9">
              <InputGroupAddon align="inline-start">
                <Search
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Search IPO, company, notes…"
                aria-label="Search IPOs"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="text-sm"
              />
              {search && (
                <InputGroupAddon align="inline-end">
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>

          <Select
            value={typeFilter}
            onValueChange={(val) =>
              val && onTypeFilterChange(val as TypeFilter)
            }
          >
            <SelectTrigger
              className="h-9 w-[140px] gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium"
              aria-label="Filter by IPO type"
            >
              <Layers
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <SelectValue placeholder="All Types">
                {(val) =>
                  val === "mainboard"
                    ? "Mainboard"
                    : val === "sme"
                      ? "SME"
                      : "All Types"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="w-[140px]">
              <SelectGroup>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="mainboard">Mainboard</SelectItem>
                <SelectItem value="sme">SME</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          {isFiltered && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-9 gap-1 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          )}
        </div>

        <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <span className="hidden font-mono text-xs text-muted-foreground tabular-nums lg:inline">
            {totalFiltered} {totalFiltered === 1 ? "IPO" : "IPOs"}
          </span>

          <Select
            value={sortBy}
            onValueChange={(val) => val && onSortByChange(val as IpoSortOption)}
          >
            <SelectTrigger
              className="h-9 min-w-0 flex-1 gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium sm:w-[172px] sm:flex-none"
              aria-label="Sort IPOs"
            >
              <ArrowUpDown
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <SelectValue placeholder="Sort by">
                {(val) => IPO_SORT_LABELS[val as IpoSortOption] || "Sort"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="w-[185px]">
              <SelectGroup>
                {Object.entries(IPO_SORT_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <AnimatedSegmentedControl
            value={viewMode}
            onValueChange={onViewModeChange}
            ariaLabel="View layout"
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
        </div>
      </div>
    </div>
  )
}
