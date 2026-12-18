"use client"

import * as React from "react"
import { WorkflowSheet } from "@/components/ui/workflow-sheet"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { formatCurrency } from "@/lib/utils/ipo"
import { useBulkAllotment } from "@/hooks/use-bulk-allotment"
import { BulkAllotmentOverview } from "@/components/applications/bulk-allotment-overview"
import { BulkAllotmentTable } from "@/components/applications/bulk-allotment-table"
import type { Ipo, Application, ApplicationAccount, BankAccount } from "@/types"

interface BulkAllotmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  ipo: Ipo
  applications: Application[]
  accounts: ApplicationAccount[]
  bankAccounts: BankAccount[]
  onSuccess: () => void
}

export function BulkAllotmentDialog({
  open,
  onOpenChange,
  userId,
  ipo,
  applications,
  accounts,
  bankAccounts,
  onSuccess,
}: BulkAllotmentDialogProps) {
  return (
    <BulkAllotmentSheet
      key={ipo.id}
      open={open}
      onOpenChange={onOpenChange}
      userId={userId}
      ipo={ipo}
      applications={applications}
      accounts={accounts}
      bankAccounts={bankAccounts}
      onClose={() => onOpenChange(false)}
      onSuccess={() => {
        onOpenChange(false)
        onSuccess()
      }}
    />
  )
}

function BulkAllotmentSheet({
  open,
  onOpenChange,
  userId,
  ipo,
  applications,
  accounts,
  bankAccounts,
  onClose,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  ipo: Ipo
  applications: Application[]
  accounts: ApplicationAccount[]
  bankAccounts: BankAccount[]
  onClose: () => void
  onSuccess: () => void
}) {
  const formId = React.useId()
  const {
    accountMap,
    bankMap,
    rowStates,
    search,
    setSearch,
    sortColumn,
    sortDirection,
    toggleSort,
    loading,
    confirmResetOpen,
    setConfirmResetOpen,
    error,
    setStatus,
    setAllottedLots,
    setAllottedShares,
    handleAllAllotted,
    handleAllNotAllotted,
    handleResetToPending,
    sortedApps,
    stats,
    handleSubmit,
  } = useBulkAllotment({
    userId,
    ipo,
    applications,
    accounts,
    bankAccounts,
    onSuccess,
  })

  return (
    <>
      <WorkflowSheet
        open={open}
        onOpenChange={onOpenChange}
        size="4xl"
        title={`Update Allotment — ${ipo.name}`}
        badge={
          <Badge variant="outline" className="font-mono text-xs tabular-nums">
            {ipo.lotSize} sh/lot · {formatCurrency(ipo.issuePrice)}
          </Badge>
        }
        description="Record allotment outcomes across applications and track invested vs refunded capital."
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              size="sm"
              className="rounded-lg"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form={formId}
              disabled={loading}
              size="sm"
              className="rounded-lg"
            >
              {loading && <Spinner data-icon="inline-start" />}
              {loading ? "Saving Allotments…" : "Save Allotments"}
            </Button>
          </div>
        }
      >
        <form
          id={formId}
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          {error && (
            <Alert variant="destructive" role="alert" className="rounded-xl">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <BulkAllotmentOverview
            allottedCount={stats.allottedCount}
            soldCount={stats.soldCount}
            notAllottedCount={stats.notAllottedCount}
            pendingCount={stats.pendingCount}
            totalInvested={stats.totalInvested}
            totalRefund={stats.totalRefund}
            totalDecided={stats.totalDecided}
            successRate={stats.successRate}
            onAllAllotted={handleAllAllotted}
            onAllNotAllotted={handleAllNotAllotted}
            onOpenResetConfirm={() => setConfirmResetOpen(true)}
            search={search}
            onSearchChange={setSearch}
          />

          <BulkAllotmentTable
            sortedApps={sortedApps}
            accountMap={accountMap}
            bankMap={bankMap}
            rowStates={rowStates}
            ipo={ipo}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onToggleSort={toggleSort}
            onSetStatus={setStatus}
            onSetAllottedLots={setAllottedLots}
            onSetAllottedShares={setAllottedShares}
          />
        </form>
      </WorkflowSheet>

      <AlertDialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset all allotments?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reset all accounts back to pending
              status? Customized allotment counts will be cleared.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg text-xs">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                handleResetToPending()
                setConfirmResetOpen(false)
              }}
              className="rounded-lg text-xs"
            >
              Reset All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
