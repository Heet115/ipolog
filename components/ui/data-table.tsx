"use client"

import * as React from "react"
import { motion } from "motion/react"
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
  AlignJustify,
  Rows3,
} from "lucide-react"
import {
  motionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { AnimatedSegmentedControl } from "@/components/ui/animated-pills"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty"
import { cn } from "@/lib/utils"
import { useLocalStorage } from "@/hooks/use-local-storage"

export interface DataTableColumn<TData> {
  id: string
  header:
    | React.ReactNode
    | ((context: {
        sortDirection?: "asc" | "desc" | null
        toggleSort: () => void
      }) => React.ReactNode)
  accessorKey?: keyof TData
  accessorFn?: (row: TData) => unknown
  cell?: (row: TData, index: number) => React.ReactNode
  sortable?: boolean
  sortFn?: (a: TData, b: TData) => number
  align?: "left" | "center" | "right"
  className?: string
  headClassName?: string
}

export interface DataTableFilterPill {
  id: string
  label: string
  count?: number
  active: boolean
  onToggle: () => void
}

export interface DataTableProps<TData> {
  data: TData[]
  columns: DataTableColumn<TData>[]
  keyExtractor: (row: TData, index: number) => string
  searchable?: boolean
  searchPlaceholder?: string
  searchFields?: ((row: TData) => string | undefined | null)[]
  filterPills?: DataTableFilterPill[]
  toolbarRight?: React.ReactNode
  pageSize?: number
  pageSizeOptions?: number[]
  selectable?: boolean
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  batchActions?: (selectedRows: TData[]) => React.ReactNode
  footer?: React.ReactNode
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: React.ReactNode
  emptyIcon?: React.ReactNode
  className?: string
  tableClassName?: string
  bordered?: boolean
  densityToggle?: boolean
  renderMobileCard?: (
    row: TData,
    index: number,
    selection?: { selected: boolean; toggle: () => void }
  ) => React.ReactNode
}

export function DataTable<TData>({
  data,
  columns,
  keyExtractor,
  searchable = false,
  searchPlaceholder = "Search records...",
  searchFields,
  filterPills,
  toolbarRight,
  pageSize,
  pageSizeOptions = [10, 20, 50],
  selectable = false,
  selectedIds,
  onSelectionChange,
  batchActions,
  footer,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "No data matches your current search or filters.",
  emptyAction,
  emptyIcon,
  className,
  tableClassName,
  bordered = true,
  densityToggle,
  renderMobileCard,
}: DataTableProps<TData>) {
  const [searchTerm, setSearchTerm] = React.useState("")
  const [sortColumnId, setSortColumnId] = React.useState<string | null>(null)
  const [sortDirection, setSortDirection] = React.useState<
    "asc" | "desc" | null
  >(null)
  const [currentPage, setCurrentPage] = React.useState(1)
  const [currentPageSize, setCurrentPageSize] = React.useState(pageSize || 10)
  const [density, setDensity] = useLocalStorage<"comfortable" | "compact">(
    "ipolog:table-density",
    "comfortable"
  )
  const showDensityToggle = densityToggle ?? Boolean(searchable || pageSize)
  const reduceMotion = useShouldReduceMotion()
  const pressTransition = useTempoTransition(motionTokens.spring.press)

  // Filtering
  const filteredData = React.useMemo(() => {
    if (!searchable || !searchTerm.trim()) return data

    const query = searchTerm.toLowerCase()

    return data.filter((row) => {
      if (searchFields && searchFields.length > 0) {
        return searchFields.some((fieldFn) => {
          const val = fieldFn(row)
          return val ? String(val).toLowerCase().includes(query) : false
        })
      }

      // Default fallback search: search across all column accessors
      return columns.some((col) => {
        let val: unknown
        if (col.accessorFn) {
          val = col.accessorFn(row)
        } else if (col.accessorKey) {
          val = row[col.accessorKey]
        }
        return val ? String(val).toLowerCase().includes(query) : false
      })
    })
  }, [data, searchable, searchTerm, searchFields, columns])

  // Sorting
  const sortedData = React.useMemo(() => {
    if (!sortColumnId || !sortDirection) return filteredData

    const col = columns.find((c) => c.id === sortColumnId)
    if (!col) return filteredData

    return [...filteredData].sort((a, b) => {
      if (col.sortFn) {
        const res = col.sortFn(a, b)
        return sortDirection === "asc" ? res : -res
      }

      let valA: unknown
      let valB: unknown

      if (col.accessorFn) {
        valA = col.accessorFn(a)
        valB = col.accessorFn(b)
      } else if (col.accessorKey) {
        valA = a[col.accessorKey]
        valB = b[col.accessorKey]
      }

      if (valA === valB) return 0
      if (valA === null || valA === undefined) return 1
      if (valB === null || valB === undefined) return -1

      if (typeof valA === "number" && typeof valB === "number") {
        return sortDirection === "asc" ? valA - valB : valB - valA
      }

      const strA = String(valA).toLowerCase()
      const strB = String(valB).toLowerCase()
      const comp = strA.localeCompare(strB)
      return sortDirection === "asc" ? comp : -comp
    })
  }, [filteredData, sortColumnId, sortDirection, columns])

  // Pagination
  const totalPages = pageSize
    ? Math.max(1, Math.ceil(sortedData.length / currentPageSize))
    : 1
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedData = React.useMemo(() => {
    if (!pageSize) return sortedData
    const start = (safeCurrentPage - 1) * currentPageSize
    return sortedData.slice(start, start + currentPageSize)
  }, [sortedData, pageSize, safeCurrentPage, currentPageSize])

  // Handle Sort Toggle
  const handleToggleSort = (columnId: string) => {
    if (sortColumnId !== columnId) {
      setSortColumnId(columnId)
      setSortDirection("asc")
    } else if (sortDirection === "asc") {
      setSortDirection("desc")
    } else {
      setSortColumnId(null)
      setSortDirection(null)
    }
  }

  // Handle Selection
  const allPageIds = React.useMemo(
    () => paginatedData.map((row, idx) => keyExtractor(row, idx)),
    [paginatedData, keyExtractor]
  )

  const isAllSelected =
    allPageIds.length > 0 &&
    Boolean(selectedIds && allPageIds.every((id) => selectedIds.includes(id)))

  const isSomeSelected = Boolean(
    selectedIds &&
    selectedIds.length > 0 &&
    allPageIds.some((id) => selectedIds.includes(id)) &&
    !isAllSelected
  )

  const toggleSelectAll = () => {
    if (!onSelectionChange) return
    if (isAllSelected) {
      const remaining = (selectedIds || []).filter(
        (id) => !allPageIds.includes(id)
      )
      onSelectionChange(remaining)
    } else {
      const next = Array.from(new Set([...(selectedIds || []), ...allPageIds]))
      onSelectionChange(next)
    }
  }

  const toggleSelectRow = (id: string) => {
    if (!onSelectionChange) return
    const current = selectedIds || []
    if (current.includes(id)) {
      onSelectionChange(current.filter((item) => item !== id))
    } else {
      onSelectionChange([...current, id])
    }
  }

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      {/* Top Toolbar (Search, Filter Pills, Batch Actions, Right Slot) */}
      {(searchable ||
        filterPills ||
        toolbarRight ||
        showDensityToggle ||
        (selectable && selectedIds && selectedIds.length > 0)) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Left: Search & Filter Pills */}
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            {searchable && (
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  aria-label={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="h-9 rounded-lg bg-background pr-8 pl-9 text-sm"
                />
                {searchTerm && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchTerm("")
                      setCurrentPage(1)
                    }}
                    className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-hidden"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Filter Pills */}
            {filterPills && filterPills.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Table filters"
              >
                {filterPills.map((pill) => (
                  <motion.button
                    key={pill.id}
                    type="button"
                    aria-pressed={pill.active}
                    onClick={pill.onToggle}
                    initial={
                      reduceMotion ? undefined : { transform: "scale(1)" }
                    }
                    whileTap={
                      reduceMotion ? undefined : { transform: "scale(0.96)" }
                    }
                    transition={pressTransition}
                    className={cn(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-hidden motion-reduce:transition-none",
                      pill.active
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <span>{pill.label}</span>
                    {pill.count !== undefined && (
                      <span
                        className={cn(
                          "font-mono text-[11px] tabular-nums",
                          pill.active
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        )}
                      >
                        ({pill.count})
                      </span>
                    )}
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Batch Actions or Density Toggle + Toolbar Right */}
          <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
            {selectable &&
            selectedIds &&
            selectedIds.length > 0 &&
            batchActions ? (
              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                <span className="text-xs font-semibold text-foreground tabular-nums">
                  {selectedIds.length} selected
                </span>
                {batchActions(
                  data.filter((r, idx) =>
                    selectedIds.includes(keyExtractor(r, idx))
                  )
                )}
              </div>
            ) : (
              <>
                {showDensityToggle && (
                  <AnimatedSegmentedControl
                    value={density}
                    onValueChange={setDensity}
                    ariaLabel="Row density"
                    className="hidden h-8 md:inline-flex"
                    itemClassName="px-2"
                    options={[
                      {
                        value: "comfortable",
                        ariaLabel: "Comfortable row density",
                        title: "Comfortable rows",
                        label: (
                          <AlignJustify
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        ),
                      },
                      {
                        value: "compact",
                        ariaLabel: "Compact row density",
                        title: "Compact rows",
                        label: (
                          <Rows3 className="size-3.5" aria-hidden="true" />
                        ),
                      },
                    ]}
                  />
                )}
                {toolbarRight}
              </>
            )}
          </div>
        </div>
      )}

      {/* Mobile Card List (when renderMobileCard is supplied) */}
      {renderMobileCard && (
        <div className="flex flex-col gap-3 md:hidden">
          {selectable && paginatedData.length > 0 && !loading && (
            <label className="flex min-h-11 cursor-pointer items-center justify-between rounded-xl border border-border/80 bg-card px-3.5 py-2 text-sm font-medium">
              <span className="flex items-center gap-2.5">
                <Checkbox
                  checked={isAllSelected}
                  indeterminate={isSomeSelected}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all on page"
                />
                <span>Select all on page</span>
              </span>
              {selectedIds && selectedIds.length > 0 && (
                <span className="font-mono text-xs text-primary tabular-nums">
                  {selectedIds.length} selected
                </span>
              )}
            </label>
          )}

          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4"
              >
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-3 w-4/5" />
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Skeleton className="h-8" />
                  <Skeleton className="h-8" />
                </div>
              </div>
            ))
          ) : paginatedData.length === 0 ? (
            <div className="rounded-xl border border-border/80 bg-card p-8">
              <Empty className="border-0 p-0">
                <EmptyHeader>
                  {emptyIcon && <EmptyMedia>{emptyIcon}</EmptyMedia>}
                  <EmptyTitle>{emptyTitle}</EmptyTitle>
                  <EmptyDescription>{emptyDescription}</EmptyDescription>
                </EmptyHeader>
                {emptyAction && <div className="mt-3">{emptyAction}</div>}
              </Empty>
            </div>
          ) : (
            paginatedData.map((row, index) => {
              const rowKey = keyExtractor(row, index)
              const isSelected = Boolean(
                selectedIds && selectedIds.includes(rowKey)
              )
              return (
                <React.Fragment key={rowKey}>
                  {renderMobileCard(
                    row,
                    index,
                    selectable
                      ? {
                          selected: isSelected,
                          toggle: () => toggleSelectRow(rowKey),
                        }
                      : undefined
                  )}
                </React.Fragment>
              )
            })
          )}

          {footer && (
            <div className="overflow-hidden rounded-xl border border-border/80 bg-card">
              {footer}
            </div>
          )}
        </div>
      )}

      {/* Main Table Container */}
      <div
        data-density={density}
        className={cn(
          "w-full max-w-full min-w-0 overflow-x-auto rounded-xl bg-card",
          bordered && "border border-border/80 shadow-xs",
          renderMobileCard && "hidden md:block"
        )}
      >
        <Table className={tableClassName}>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-b border-border/70 hover:bg-transparent">
              {selectable && (
                <TableHead className="w-10 px-2 text-center">
                  <Checkbox
                    checked={isAllSelected}
                    indeterminate={isSomeSelected}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
              )}

              {columns.map((col) => {
                const isSorted = sortColumnId === col.id
                const isSortable =
                  col.sortable !== false &&
                  (col.sortable ||
                    col.sortFn ||
                    col.accessorKey ||
                    col.accessorFn)

                return (
                  <TableHead
                    key={col.id}
                    aria-sort={
                      isSortable
                        ? isSorted
                          ? sortDirection === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                    className={cn(
                      "text-xs font-semibold tracking-wider text-muted-foreground uppercase select-none",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center",
                      col.headClassName
                    )}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => handleToggleSort(col.id)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-1 py-0.5 font-semibold transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-hidden",
                          col.align === "right" && "ml-auto flex-row-reverse",
                          col.align === "center" && "mx-auto",
                          isSorted && "text-foreground"
                        )}
                      >
                        {typeof col.header === "function"
                          ? col.header({
                              sortDirection: isSorted ? sortDirection : null,
                              toggleSort: () => handleToggleSort(col.id),
                            })
                          : col.header}
                        {isSorted ? (
                          sortDirection === "asc" ? (
                            <ArrowUp className="size-3 text-foreground" />
                          ) : (
                            <ArrowDown className="size-3 text-foreground" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3 opacity-30 hover:opacity-100" />
                        )}
                      </button>
                    ) : typeof col.header === "function" ? (
                      col.header({
                        sortDirection: null,
                        toggleSort: () => {},
                      })
                    ) : (
                      col.header
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {selectable && (
                    <TableCell className="p-3 text-center">
                      <Skeleton className="mx-auto size-4 rounded-sm" />
                    </TableCell>
                  )}
                  {columns.map((col) => (
                    <TableCell key={col.id} className="p-3">
                      <Skeleton className="h-4 w-3/4 rounded-md" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : paginatedData.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="py-12 text-center"
                >
                  <Empty className="border-0 p-0">
                    <EmptyHeader>
                      {emptyIcon && <EmptyMedia>{emptyIcon}</EmptyMedia>}
                      <EmptyTitle>{emptyTitle}</EmptyTitle>
                      <EmptyDescription>{emptyDescription}</EmptyDescription>
                    </EmptyHeader>
                    {emptyAction && <div className="mt-3">{emptyAction}</div>}
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, index) => {
                const rowKey = keyExtractor(row, index)
                const isSelected = Boolean(
                  selectedIds && selectedIds.includes(rowKey)
                )

                return (
                  <TableRow
                    key={rowKey}
                    data-state={isSelected ? "selected" : undefined}
                    className={cn(
                      "border-b border-border/40 transition-colors",
                      isSelected && "bg-muted/40"
                    )}
                  >
                    {selectable && (
                      <TableCell className="px-2 text-center">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSelectRow(rowKey)}
                          aria-label={`Select row ${index + 1}`}
                        />
                      </TableCell>
                    )}

                    {columns.map((col) => {
                      let cellContent: React.ReactNode
                      if (col.cell) {
                        cellContent = col.cell(row, index)
                      } else if (col.accessorFn) {
                        cellContent = String(col.accessorFn(row) ?? "")
                      } else if (col.accessorKey) {
                        cellContent = String(row[col.accessorKey] ?? "")
                      } else {
                        cellContent = null
                      }

                      return (
                        <TableCell
                          key={col.id}
                          className={cn(
                            "text-sm [[data-density=compact]_&]:text-xs",
                            col.align === "right" && "text-right",
                            col.align === "center" && "text-center",
                            col.className
                          )}
                        >
                          {cellContent}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>

        {/* Custom Footer or Metric Strip */}
        {footer && <div className="border-t border-border/60">{footer}</div>}
      </div>

      {/* Pagination Footer */}
      {pageSize && totalPages > 1 && (
        <div className="flex flex-col gap-2 pt-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="tabular-nums">
            Showing{" "}
            <strong className="text-foreground">
              {(safeCurrentPage - 1) * currentPageSize + 1}–
              {Math.min(safeCurrentPage * currentPageSize, sortedData.length)}
            </strong>{" "}
            of <strong className="text-foreground">{sortedData.length}</strong>{" "}
            records
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
            {pageSizeOptions.length > 1 && (
              <div className="flex items-center gap-1.5 text-xs sm:mr-2">
                <span className="text-muted-foreground">Rows:</span>
                <Select
                  value={String(currentPageSize)}
                  onValueChange={(val) => {
                    if (val) {
                      setCurrentPageSize(Number(val))
                      setCurrentPage(1)
                    }
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-8 w-[72px] gap-1 rounded-lg px-2.5 font-mono text-xs font-medium"
                    aria-label="Rows per page"
                  >
                    <SelectValue>
                      {(val) => val || String(currentPageSize)}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="w-[72px] min-w-[72px]">
                    <SelectGroup>
                      {pageSizeOptions.map((opt) => (
                        <SelectItem key={opt} value={String(opt)}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            )}

            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setCurrentPage(1)}
              disabled={safeCurrentPage <= 1}
              title="First Page"
              aria-label="First Page"
            >
              <ChevronsLeft className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() =>
                setCurrentPage((p) => Math.max(1, Math.min(p, totalPages) - 1))
              }
              disabled={safeCurrentPage <= 1}
              title="Previous Page"
              aria-label="Previous Page"
            >
              <ChevronLeft className="size-3.5" />
            </Button>

            <span className="px-2 font-mono text-xs font-semibold text-foreground tabular-nums">
              {safeCurrentPage} / {totalPages}
            </span>

            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage >= totalPages}
              title="Next Page"
              aria-label="Next Page"
            >
              <ChevronRight className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setCurrentPage(totalPages)}
              disabled={safeCurrentPage >= totalPages}
              title="Last Page"
              aria-label="Last Page"
            >
              <ChevronsRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
