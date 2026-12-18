"use client"

import {
  Search,
  RefreshCw,
  Building2,
  AlertCircle,
  CircleDot,
  Lock,
  TrendingUp,
  X,
  Radio,
  Calendar,
} from "lucide-react"
import { WorkflowSheet } from "@/components/ui/workflow-sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty"
import { useImportIpo, type StatusTab } from "@/hooks/use-import-ipo"
import { ImportIpoCard } from "@/components/ipo/import-ipo-card"
import { cn } from "@/lib/utils"
import type { Ipo } from "@/types"

interface ImportIpoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  existingIpos: Ipo[]
  onSuccess?: (importedIpoId?: string) => void
  onViewIpo?: (ipoId: string) => void
}

const STATUS_TABS: Array<{
  id: StatusTab
  label: string
  icon: typeof CircleDot
}> = [
  { id: "open", label: "Open Now", icon: Radio },
  { id: "upcoming", label: "Upcoming", icon: Calendar },
  { id: "closed", label: "Closed", icon: Lock },
  { id: "listed", label: "Listed", icon: TrendingUp },
]

export function ImportIpoDialog({
  open,
  onOpenChange,
  existingIpos,
  onSuccess,
  onViewIpo,
}: ImportIpoDialogProps) {
  const {
    status,
    setStatus,
    issueType,
    setIssueType,
    searchQuery,
    setSearchQuery,
    loading,
    error,
    importingId,
    filteredIpos,
    existingMap,
    importedCount,
    handleRefresh,
    handleImportClick,
  } = useImportIpo({ open, existingIpos, onSuccess })

  return (
    <WorkflowSheet
      open={open}
      onOpenChange={onOpenChange}
      size="4xl"
      title="Import Live IPOs"
      badge={
        <Badge
          variant="outline"
          className="border-primary/30 bg-primary/8 font-mono text-[10px] font-semibold text-primary uppercase"
        >
          NSE / BSE Feed
        </Badge>
      }
      description="Import Mainboard & SME IPO schedules, price bands, lot sizes, and registrar links directly from market data."
      bodyClassName="flex flex-col gap-4"
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground tabular-nums">
            <span
              className="size-2 rounded-full bg-primary"
              aria-hidden="true"
            />
            <span>
              {filteredIpos.length}{" "}
              {filteredIpos.length === 1 ? "issue" : "issues"} available
              {importedCount > 0 && ` · ${importedCount} already tracked`}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-lg"
          >
            Done
          </Button>
        </div>
      }
    >
      {/* Search, Type Filter & Refresh */}
      <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-muted/25 p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <InputGroup className="h-9 flex-1 bg-background">
            <InputGroupAddon align="inline-start">
              <Search
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            </InputGroupAddon>
            <InputGroupInput
              placeholder="Search by IPO name, symbol, sector, or ISIN…"
              aria-label="Search market IPO feed"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-sm"
            />
            {searchQuery && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setSearchQuery("")}
                  title="Clear search"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">Clear search</span>
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <div
              role="group"
              aria-label="Filter feed by IPO type"
              className="flex items-center gap-1"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "regular", label: "Mainboard" },
                  { id: "sme", label: "SME" },
                ] as const
              ).map((t) => (
                <Button
                  key={t.id}
                  type="button"
                  variant={issueType === t.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setIssueType(t.id)}
                  aria-pressed={issueType === t.id}
                  className="h-8 rounded-full px-3 text-xs"
                >
                  {t.label}
                </Button>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
              className="h-8 gap-1.5 rounded-lg text-xs"
              title="Refresh exchange feed"
            >
              <RefreshCw
                className={cn("size-3.5", loading && "animate-spin")}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </div>

        {/* Pipeline Status Tabs */}
        <div
          role="group"
          aria-label="IPO market status tabs"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-1"
        >
          {STATUS_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = status === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatus(tab.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40",
                  isActive
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-transparent text-muted-foreground hover:bg-background/80 hover:text-foreground"
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {error && (
        <Alert variant="destructive" role="alert" className="rounded-xl">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>{error}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="h-7 rounded-lg bg-background"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-8 w-24 rounded-lg" />
              </div>
              <Skeleton className="h-3.5 w-64" />
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <Skeleton className="h-14 w-full rounded-lg" />
                <Skeleton className="h-14 w-full rounded-lg" />
                <Skeleton className="h-14 w-full rounded-lg" />
                <Skeleton className="h-14 w-full rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredIpos.length === 0 ? (
        <Empty className="rounded-xl border border-dashed border-border/80 bg-muted/15 py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Building2 className="size-5 text-muted-foreground" aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>
              {searchQuery
                ? `No matching ${status} IPOs found`
                : `No ${status} IPOs available`}
            </EmptyTitle>
            <EmptyDescription>
              {searchQuery
                ? `No issues in the ${status} category matched "${searchQuery}". Try clearing filters.`
                : `There are currently no ${status} issues listed on the Upstox exchange feed.`}
            </EmptyDescription>
          </EmptyHeader>
          {(searchQuery || issueType !== "all") && (
            <EmptyContent>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={() => {
                  setSearchQuery("")
                  setIssueType("all")
                }}
              >
                Clear All Filters
              </Button>
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredIpos.map((ipo) => {
            const existing =
              existingMap.get(`upstox:${ipo.externalId}`) ||
              existingMap.get(`name:${ipo.name.toLowerCase().trim()}`)

            return (
              <ImportIpoCard
                key={ipo.externalId}
                ipo={ipo}
                existing={existing}
                isImporting={importingId === ipo.externalId}
                onImport={handleImportClick}
                onViewIpo={onViewIpo}
                onCloseDialog={() => onOpenChange(false)}
              />
            )
          })}
        </div>
      )}
    </WorkflowSheet>
  )
}
