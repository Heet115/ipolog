"use client"

import * as React from "react"
import { Check, Sparkles } from "lucide-react"
import { WorkflowSheet } from "@/components/ui/workflow-sheet"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DatePicker } from "@/components/ui/date-picker"
import { FieldLabel } from "@/components/ui/field"
import { GainText } from "@/components/ui/gain-badge"
import { Spinner } from "@/components/ui/spinner"
import { formatCurrency } from "@/lib/utils/ipo"
import { useBulkSale } from "@/hooks/use-bulk-sale"
import { BulkSaleTable } from "@/components/applications/bulk-sale-table"
import type { Ipo, Application, ApplicationAccount } from "@/types"

interface BulkSaleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  ipo: Ipo
  applications: Application[]
  accounts: ApplicationAccount[]
  onSuccess: () => void
}

export function BulkSaleDialog({
  open,
  onOpenChange,
  userId,
  ipo,
  applications,
  accounts,
  onSuccess,
}: BulkSaleDialogProps) {
  return (
    <BulkSaleSheet
      key={ipo.id}
      open={open}
      onOpenChange={onOpenChange}
      userId={userId}
      ipo={ipo}
      applications={applications}
      accounts={accounts}
      onCancel={() => onOpenChange(false)}
      onSuccess={() => {
        onOpenChange(false)
        onSuccess()
      }}
    />
  )
}

function BulkSaleSheet({
  open,
  onOpenChange,
  userId,
  ipo,
  applications,
  accounts,
  onCancel,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  ipo: Ipo
  applications: Application[]
  accounts: ApplicationAccount[]
  onCancel: () => void
  onSuccess: () => void
}) {
  const formId = React.useId()
  const exitPriceId = React.useId()

  const {
    accountMap,
    defaultPrice,
    globalSalePrice,
    setGlobalSalePrice,
    globalSaleDate,
    setGlobalSaleDate,
    rowStates,
    sortColumn,
    sortDirection,
    loading,
    error,
    toggleSort,
    handleFillCmp,
    handleApplyGlobalPrice,
    toggleSelectAll,
    toggleRow,
    updateRowPrice,
    updateRowShares,
    summary,
    allSelected,
    sortedEligibleApps,
    handleSubmit,
  } = useBulkSale({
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
      size="4xl"
      title={`Bulk Exit / Sale — ${ipo.name}`}
      badge={
        <Badge variant="outline" className="font-mono text-xs tabular-nums">
          Issue: {formatCurrency(ipo.issuePrice)}
        </Badge>
      }
      description="Record exit prices across allotted accounts and compute realized net and partner profits."
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
            size="sm"
            className="rounded-lg"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={loading || summary.selectedCount === 0}
            size="sm"
            className="rounded-lg"
          >
            {loading && <Spinner data-icon="inline-start" />}
            {loading ? (
              "Recording Sales…"
            ) : (
              <>
                <Check data-icon="inline-start" />
                Commit Sales ({summary.selectedCount})
              </>
            )}
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive" role="alert" className="rounded-xl">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Global Sale Controls */}
        <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-border/80 bg-muted/35 p-3.5 text-xs sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor={exitPriceId} className="text-xs">
                Exit Price for Selected (₹)
              </FieldLabel>
              {(ipo.currentPrice || ipo.listingPrice) && (
                <button
                  type="button"
                  onClick={handleFillCmp}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-primary hover:bg-primary/10"
                >
                  <Sparkles className="size-3" aria-hidden="true" />
                  CMP: ₹{ipo.currentPrice || ipo.listingPrice}
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Input
                id={exitPriceId}
                type="number"
                step="0.01"
                min="0.01"
                value={globalSalePrice}
                onChange={(e) => setGlobalSalePrice(e.target.value)}
                className="h-9 bg-background text-sm"
                placeholder="e.g. 450"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleApplyGlobalPrice}
                className="h-9 shrink-0 rounded-lg text-xs"
              >
                Apply All
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <FieldLabel className="text-xs">Sale Date</FieldLabel>
            <DatePicker
              date={globalSaleDate}
              onDateChange={setGlobalSaleDate}
              placeholder="Select sale date"
            />
          </div>
        </div>

        <BulkSaleTable
          sortedEligibleApps={sortedEligibleApps}
          accountMap={accountMap}
          rowStates={rowStates}
          ipo={ipo}
          defaultPrice={defaultPrice}
          allSelected={allSelected}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onToggleSort={toggleSort}
          onToggleSelectAll={toggleSelectAll}
          onToggleRow={toggleRow}
          onUpdateRowShares={updateRowShares}
          onUpdateRowPrice={updateRowPrice}
        />

        {/* Aggregate Returns Summary */}
        <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-muted/25 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5 text-xs">
            <span className="font-semibold text-foreground">
              Selected: {summary.selectedCount} Account
              {summary.selectedCount === 1 ? "" : "s"}
            </span>
            <span className="font-mono font-semibold text-foreground tabular-nums">
              Gross Profit:{" "}
              <GainText value={summary.totalGrossProfit} showSign />
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1 rounded-lg border border-border/70 bg-card p-3">
              <span className="text-xs text-muted-foreground">
                Your Realized Net Profit
              </span>
              <GainText
                value={summary.totalYourProfit}
                showSign
                className="text-lg font-bold"
              />
            </div>

            <div className="flex flex-col gap-1 rounded-lg border border-border/70 bg-card p-3">
              <span className="text-xs text-muted-foreground">
                Partner Profit Shared
              </span>
              <span className="font-mono text-lg font-bold text-warning-foreground tabular-nums">
                {formatCurrency(summary.totalProfitShared)}
              </span>
            </div>
          </div>
        </div>
      </form>
    </WorkflowSheet>
  )
}
