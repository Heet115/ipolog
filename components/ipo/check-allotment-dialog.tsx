"use client"

import { CheckCircle2, Search, X } from "lucide-react"
import { WorkflowSheet } from "@/components/ui/workflow-sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group"
import { formatCurrency } from "@/lib/utils/ipo"
import { useCheckAllotment } from "@/hooks/use-check-allotment"
import { CheckAllotmentRegistrarBar } from "@/components/ipo/check-allotment-registrar-bar"
import { CheckAllotmentProgressBar } from "@/components/ipo/check-allotment-progress-bar"
import { CheckAllotmentItem } from "@/components/ipo/check-allotment-item"
import type { Ipo, Application, ApplicationAccount } from "@/types"

interface CheckAllotmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  ipo: Ipo
  applications: Application[]
  accounts: ApplicationAccount[]
  onSuccess: () => void
}

export function CheckAllotmentDialog({
  open,
  onOpenChange,
  userId,
  ipo,
  applications,
  accounts,
  onSuccess,
}: CheckAllotmentDialogProps) {
  const {
    accountMap,
    selectedRegistrar,
    portalUrl,
    activeRegistrarMeta,
    handleSaveRegistrar,
    updatingAppId,
    isBulkUpdating,
    copiedKey,
    handleCopy,
    handleUpdateStatus,
    handleMarkAllPendingNotAllotted,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    filteredApplications,
    pendingCount,
    allottedCount,
    notAllottedCount,
    totalCount,
    verifiedCount,
    progressPercent,
  } = useCheckAllotment({
    userId,
    ipo,
    applications,
    accounts,
    onSuccess,
  })

  return (
    <WorkflowSheet
      open={open}
      onOpenChange={onOpenChange}
      size="3xl"
      title={`Check Allotment — ${ipo.name}`}
      badge={
        <div className="flex items-center gap-1.5">
          {ipo.type && (
            <Badge
              variant={ipo.type === "sme" ? "default" : "secondary"}
              className="font-mono text-[10px] uppercase"
            >
              {ipo.type}
            </Badge>
          )}
          <Badge variant="outline" className="font-mono text-xs tabular-nums">
            Issue: {formatCurrency(ipo.issuePrice)}
          </Badge>
          <Badge variant="secondary" className="font-mono text-xs tabular-nums">
            {totalCount} {totalCount === 1 ? "App" : "Apps"}
          </Badge>
        </div>
      }
      description="Verify allotment status directly on the registrar portal with 1-click PAN and Demat copy."
      bodyClassName="flex flex-col gap-3.5"
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
            <CheckCircle2
              className="size-3.5 text-primary"
              aria-hidden="true"
            />
            {verifiedCount} of {totalCount} verified ({progressPercent}%)
          </span>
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
      <CheckAllotmentRegistrarBar
        selectedRegistrar={selectedRegistrar}
        activeRegistrarMeta={activeRegistrarMeta}
        portalUrl={portalUrl}
        onSaveRegistrar={handleSaveRegistrar}
      />

      <CheckAllotmentProgressBar
        verifiedCount={verifiedCount}
        totalCount={totalCount}
        progressPercent={progressPercent}
        pendingCount={pendingCount}
        allottedCount={allottedCount}
        notAllottedCount={notAllottedCount}
        isBulkUpdating={isBulkUpdating}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onMarkAllPendingNotAllotted={handleMarkAllPendingNotAllotted}
      />

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3">
        <InputGroup className="h-9 flex-1">
          <InputGroupAddon align="inline-start">
            <Search
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search by account name, PAN, DP ID, or app #…"
            aria-label="Search applications to verify"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-sm"
          />
          {searchQuery && (
            <InputGroupAddon align="inline-end">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="size-6 rounded-md text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </Button>
            </InputGroupAddon>
          )}
        </InputGroup>

        <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
          {filteredApplications.length} of {totalCount}
        </span>
      </div>

      {/* Applications Checklist */}
      <div className="flex flex-col gap-2.5">
        {filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/80 bg-muted/15 p-8 text-center">
            <Search
              className="size-6 text-muted-foreground/60"
              aria-hidden="true"
            />
            <div className="text-sm font-semibold text-foreground">
              No applications match your filter
            </div>
            <p className="max-w-xs text-xs text-muted-foreground">
              Try clearing your search or selecting &quot;All&quot; in the
              status filter.
            </p>
            {(searchQuery || statusFilter !== "all") && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("")
                  setStatusFilter("all")
                }}
                className="mt-1 rounded-lg text-xs"
              >
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          filteredApplications.map((app) => (
            <CheckAllotmentItem
              key={app.id}
              app={app}
              account={accountMap.get(app.accountId)}
              copiedKey={copiedKey}
              updatingAppId={updatingAppId}
              isBulkUpdating={isBulkUpdating}
              onCopy={handleCopy}
              onUpdateStatus={handleUpdateStatus}
            />
          ))
        )}
      </div>
    </WorkflowSheet>
  )
}
