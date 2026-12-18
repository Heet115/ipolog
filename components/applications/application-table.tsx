"use client"

import { useCallback, useMemo } from "react"
import {
  Layers,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  Landmark,
  Trash2,
  X,
  MoreVertical,
  Edit2,
  TrendingUp,
  MessageSquare,
  CheckCheck,
  RotateCcw,
} from "lucide-react"
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { GainText } from "@/components/ui/gain-badge"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { Spinner } from "@/components/ui/spinner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useApplicationTable } from "@/hooks/use-application-table"
import { getApplicationTableColumns } from "@/components/applications/application-table-columns"
import { ApplicationTableBulkBar } from "@/components/applications/application-table-bulk-bar"
import { ApplicationTableDialogs } from "@/components/applications/application-table-dialogs"
import { calculateApplicationProfit } from "@/lib/calculations/financials"
import { formatCurrency, formatBankAccount, formatDate } from "@/lib/utils/ipo"
import {
  CATEGORY_CONFIG,
  inferCategoryFromAmount,
} from "@/lib/calculations/categories"
import type { Ipo, Application, ApplicationAccount, BankAccount } from "@/types"

interface ApplicationTableProps {
  applications: Application[]
  accounts: ApplicationAccount[]
  bankAccounts: BankAccount[]
  ipo: Ipo
  userId: string
  onEdit: (application: Application) => void
  onRecordSale: (application: Application) => void
  onWhatsAppSettlement?: (application: Application) => void
  onRefresh: () => void
}

export function ApplicationTable({
  applications,
  accounts,
  bankAccounts,
  ipo,
  userId,
  onEdit,
  onRecordSale,
  onWhatsAppSettlement,
  onRefresh,
}: ApplicationTableProps) {
  const {
    appToDelete,
    setAppToDelete,
    deleting,
    selectedIds,
    setSelectedIds,
    bulkDeleting,
    bulkDeleteOpen,
    setBulkDeleteOpen,
    bankDialogOpen,
    setBankDialogOpen,
    targetBankId,
    setTargetBankId,
    updatingBank,
    updatingStatus,
    accountMap,
    bankMap,
    activeBankAccounts,
    selectedLots,
    selectedAmount,
    handleBulkStatus,
    handleBulkDelete,
    handleBulkChangeBank,
    handleDelete,
    handleToggleSettlement,
    filterPills,
    filteredApplications,
    totalLots,
    totalAmount,
  } = useApplicationTable({
    applications,
    accounts,
    bankAccounts,
    userId,
    onRefresh,
  })

  const columns = useMemo(
    () =>
      getApplicationTableColumns({
        accountMap,
        bankMap,
        ipo,
        onRecordSale,
        onEdit,
        onWhatsAppSettlement,
        onToggleSettlement: handleToggleSettlement,
        onDeleteRequest: setAppToDelete,
      }),
    [
      accountMap,
      bankMap,
      ipo,
      onRecordSale,
      onEdit,
      onWhatsAppSettlement,
      handleToggleSettlement,
      setAppToDelete,
    ]
  )

  const searchFields = useMemo(
    () => [
      (app: Application) => accountMap.get(app.accountId)?.name,
      (app: Application) => bankMap.get(app.bankAccountId)?.bankName,
      (app: Application) => bankMap.get(app.bankAccountId)?.nickname,
      (app: Application) => bankMap.get(app.bankAccountId)?.last4,
      (app: Application) => {
        const cat = app.category || inferCategoryFromAmount(app.amountApplied)
        return `${CATEGORY_CONFIG[cat]?.label} ${CATEGORY_CONFIG[cat]?.shortLabel}`
      },
      (app: Application) => app.notes,
    ],
    [accountMap, bankMap]
  )

  const batchActions = useCallback(
    () => (
      <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="xs"
                disabled={updatingStatus}
                className="h-8 gap-1.5 text-xs font-semibold"
              >
                {updatingStatus ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <CheckCircle2 className="size-3.5 text-success" />
                )}
                Mark Status
                <ChevronDown className="size-3 opacity-60" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-48 text-xs">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => handleBulkStatus("allotted")}>
                <CheckCircle2
                  data-icon="inline-start"
                  className="text-success"
                />
                Mark Allotted
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleBulkStatus("not_allotted")}
              >
                <XCircle
                  data-icon="inline-start"
                  className="text-muted-foreground"
                />
                Mark Not Allotted
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleBulkStatus("pending")}>
                <Clock
                  data-icon="inline-start"
                  className="text-warning-foreground"
                />
                Revert to Pending
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="xs"
          onClick={() => {
            setTargetBankId(activeBankAccounts[0]?.id || "")
            setBankDialogOpen(true)
          }}
          disabled={activeBankAccounts.length === 0}
          className="h-8 gap-1.5 text-xs font-semibold"
        >
          <Landmark className="size-3.5" />
          Change Bank
        </Button>

        <Button
          variant="outline"
          size="xs"
          onClick={() => setBulkDeleteOpen(true)}
          className="h-8 gap-1.5 border-destructive/40 text-xs font-semibold text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="size-3.5" />
          Delete ({selectedIds.length})
        </Button>

        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => setSelectedIds([])}
          title="Clear selection"
          aria-label="Clear selection"
          className="size-8"
        >
          <X className="size-3.5" />
        </Button>
      </div>
    ),
    [
      updatingStatus,
      handleBulkStatus,
      activeBankAccounts,
      selectedIds.length,
      setTargetBankId,
      setBankDialogOpen,
      setBulkDeleteOpen,
      setSelectedIds,
    ]
  )

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <DataTable
        data={filteredApplications}
        columns={columns}
        keyExtractor={(app) => app.id}
        selectable={true}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        batchActions={batchActions}
        searchable={true}
        searchPlaceholder="Search accounts, banks, notes..."
        searchFields={searchFields}
        filterPills={filterPills}
        pageSize={15}
        emptyTitle="No applications found"
        emptyDescription="No application records match your current filter criteria."
        emptyIcon={<Layers className="size-7 text-muted-foreground" />}
        renderMobileCard={(app, _index, selection) => {
          const account = accountMap.get(app.accountId)
          const bank = bankMap.get(app.bankAccountId)
          const cat = app.category || inferCategoryFromAmount(app.amountApplied)
          const meta = CATEGORY_CONFIG[cat]
          const profit = calculateApplicationProfit(app, ipo, account)
          const isSettled = app.settlementStatus === "settled"
          const canSettle =
            (app.status === "allotted" || app.status === "sold") &&
            Boolean(onWhatsAppSettlement)

          return (
            <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  {selection && (
                    <Checkbox
                      checked={selection.selected}
                      onCheckedChange={selection.toggle}
                      aria-label={`Select ${account?.name || "application"}`}
                      className="mt-0.5"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate font-heading text-sm font-semibold text-foreground">
                        {account?.name || "Unknown"}
                      </span>
                      <Badge
                        variant={
                          account?.type === "my" ? "secondary" : "default"
                        }
                        className="text-[10px]"
                      >
                        {account?.type === "my"
                          ? "My"
                          : `${account?.profitSharePercent}%`}
                      </Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <Badge
                        variant={meta.badgeVariant}
                        className="text-[10px]"
                      >
                        {meta.shortLabel}
                      </Badge>
                      <span>·</span>
                      <span className="truncate">
                        {bank ? formatBankAccount(bank) : "No bank"}
                      </span>
                      {app.applicationDate && (
                        <>
                          <span>·</span>
                          <span>{formatDate(app.applicationDate)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <ApplicationStatusBadge status={app.status} size="sm" />
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground hover:text-foreground"
                        />
                      }
                    >
                      <MoreVertical className="size-4" aria-hidden="true" />
                      <span className="sr-only">Application actions</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuGroup>
                        {(app.status === "allotted" ||
                          app.status === "sold") && (
                          <DropdownMenuItem onClick={() => onRecordSale(app)}>
                            <TrendingUp data-icon="inline-start" />
                            {app.status === "sold"
                              ? "Edit Sale Details"
                              : "Record Sale"}
                          </DropdownMenuItem>
                        )}
                        {canSettle && (
                          <DropdownMenuItem
                            onClick={() => onWhatsAppSettlement?.(app)}
                          >
                            <MessageSquare
                              data-icon="inline-start"
                              className="text-success"
                            />
                            WhatsApp Settlement
                          </DropdownMenuItem>
                        )}
                        {app.status === "sold" && account?.type === "other" && (
                          <DropdownMenuItem
                            onClick={() => handleToggleSettlement(app)}
                          >
                            {isSettled ? (
                              <>
                                <RotateCcw data-icon="inline-start" />
                                Revert to Pending
                              </>
                            ) : (
                              <>
                                <CheckCheck
                                  data-icon="inline-start"
                                  className="text-success"
                                />
                                Mark as Settled
                              </>
                            )}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => onEdit(app)}>
                          <Edit2 data-icon="inline-start" />
                          Edit Application
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setAppToDelete(app)}
                        >
                          <Trash2 data-icon="inline-start" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/35 px-3 py-2 text-xs">
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Applied
                  </span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">
                    {app.lotsApplied}L ({app.sharesApplied} sh)
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Amount
                  </span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">
                    {formatCurrency(app.amountApplied)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-muted-foreground">
                    Outcome
                  </span>
                  {app.status === "sold" ? (
                    <div className="flex flex-col items-end gap-0.5">
                      <GainText
                        value={profit.realizedYourProfit}
                        showSign
                        className="text-xs font-semibold"
                      />
                      {app.sharesSold && app.salePrice ? (
                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                          {app.sharesSold}sh @ {formatCurrency(app.salePrice)}
                        </span>
                      ) : null}
                      {profit.realizedProfitShared > 0 && (
                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                          Shared {formatCurrency(profit.realizedProfitShared)}
                        </span>
                      )}
                      {account?.type === "other" && (
                        <Badge
                          variant={isSettled ? "success" : "warning"}
                          className="h-4 px-1.5 text-[9px]"
                        >
                          {isSettled ? "Settled" : "Pending"}
                        </Badge>
                      )}
                    </div>
                  ) : app.status === "allotted" ? (
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="font-mono font-semibold text-success tabular-nums">
                        {app.allottedShares ??
                          (app.allottedLots || 0) * ipo.lotSize}{" "}
                        sh
                      </span>
                      {profit.hasUnrealized && (
                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                          MTM {profit.unrealizedYourProfit >= 0 ? "+" : ""}
                          {formatCurrency(profit.unrealizedYourProfit)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="font-mono text-muted-foreground">—</span>
                  )}
                </div>
              </div>
              {app.notes && (
                <p className="truncate text-[11px] text-muted-foreground italic">
                  Note: {app.notes}
                </p>
              )}
            </div>
          )
        }}
        footer={
          filteredApplications.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/35 px-4 py-3 text-xs">
              <span className="font-medium text-muted-foreground tabular-nums">
                Total: {filteredApplications.length} Applications ({totalLots}{" "}
                Lots)
              </span>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Total Applied:</span>
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>
          ) : undefined
        }
      />

      <ApplicationTableBulkBar
        selectedCount={selectedIds.length}
        selectedLots={selectedLots}
        selectedAmount={selectedAmount}
        updatingStatus={updatingStatus}
        hasActiveBankAccounts={activeBankAccounts.length > 0}
        onBulkStatus={handleBulkStatus}
        onChangeBank={() => {
          setTargetBankId(activeBankAccounts[0]?.id || "")
          setBankDialogOpen(true)
        }}
        onDelete={() => setBulkDeleteOpen(true)}
        onClearSelection={() => setSelectedIds([])}
      />

      <ApplicationTableDialogs
        appToDelete={appToDelete}
        onCloseSingleDelete={() => setAppToDelete(null)}
        onConfirmSingleDelete={handleDelete}
        deleting={deleting}
        accountMap={accountMap}
        bulkDeleteOpen={bulkDeleteOpen}
        onCloseBulkDelete={() => setBulkDeleteOpen(false)}
        onConfirmBulkDelete={handleBulkDelete}
        bulkDeleting={bulkDeleting}
        selectedCount={selectedIds.length}
        selectedLots={selectedLots}
        selectedAmount={selectedAmount}
        bankDialogOpen={bankDialogOpen}
        onCloseBankDialog={() => setBankDialogOpen(false)}
        onConfirmBankChange={handleBulkChangeBank}
        updatingBank={updatingBank}
        targetBankId={targetBankId}
        onTargetBankIdChange={setTargetBankId}
        activeBankAccounts={activeBankAccounts}
        bankMap={bankMap}
      />
    </div>
  )
}
