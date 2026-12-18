"use client"

import { useMemo } from "react"
import Link from "next/link"
import {
  Layers,
  MoreVertical,
  Edit2,
  TrendingUp,
  MessageSquare,
  Trash2,
} from "lucide-react"
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { GainText } from "@/components/ui/gain-badge"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useMasterLedger } from "@/hooks/use-master-ledger"
import { LedgerMetricsStrip } from "@/components/applications/ledger-metrics-strip"
import { LedgerFilters } from "@/components/applications/ledger-filters"
import { getLedgerColumns } from "@/components/applications/ledger-columns"
import { LedgerBulkDialogs } from "@/components/applications/ledger-bulk-dialogs"
import { calculateApplicationProfit } from "@/lib/calculations/financials"
import { formatCurrency, formatBankAccount, formatDate } from "@/lib/utils/ipo"
import {
  CATEGORY_CONFIG,
  inferCategoryFromAmount,
} from "@/lib/calculations/categories"
import type { Ipo, Application, ApplicationAccount, BankAccount } from "@/types"

interface MasterApplicationLedgerProps {
  ipos: Ipo[]
  applications: Application[]
  accounts: ApplicationAccount[]
  bankAccounts: BankAccount[]
  userId: string
  onRefresh: () => void
}

export function MasterApplicationLedger({
  ipos,
  applications,
  accounts,
  bankAccounts,
  userId,
  onRefresh,
}: MasterApplicationLedgerProps) {
  const {
    selectedIpoId,
    setSelectedIpoId,
    selectedAccountId,
    setSelectedAccountId,
    selectedBankId,
    setSelectedBankId,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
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
    appToDelete,
    setAppToDelete,
    deleting,
    appToEdit,
    setAppToEdit,
    appToSell,
    setAppToSell,
    appToSettle,
    setAppToSettle,
    ipoMap,
    accountMap,
    bankMap,
    activeBankAccounts,
    ipoApplicationCounts,
    filteredApplications,
    metrics,
    selectedLots,
    selectedAmount,
    isAnyFilterActive,
    handleResetFilters,
    handleBulkStatusChange,
    handleBulkChangeBank,
    handleBulkDelete,
    handleDeleteSingle,
    filterPills,
  } = useMasterLedger({
    ipos,
    applications,
    accounts,
    bankAccounts,
    userId,
    onRefresh,
  })

  const columns = useMemo(
    () =>
      getLedgerColumns({
        ipoMap,
        accountMap,
        bankMap,
        onEdit: setAppToEdit,
        onSell: setAppToSell,
        onSettle: setAppToSettle,
        onDeleteRequest: setAppToDelete,
      }),
    [
      ipoMap,
      accountMap,
      bankMap,
      setAppToEdit,
      setAppToSell,
      setAppToSettle,
      setAppToDelete,
    ]
  )

  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      {/* 5-Card Portfolio Metrics Strip */}
      <LedgerMetricsStrip metrics={metrics} />

      {/* Filter and Controls Toolbar */}
      <LedgerFilters
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        isAnyFilterActive={isAnyFilterActive}
        onResetFilters={handleResetFilters}
        selectedIpoId={selectedIpoId}
        onSelectedIpoIdChange={setSelectedIpoId}
        ipos={ipos}
        ipoMap={ipoMap}
        ipoApplicationCounts={ipoApplicationCounts}
        totalApplicationsCount={applications.length}
        selectedAccountId={selectedAccountId}
        onSelectedAccountIdChange={setSelectedAccountId}
        accounts={accounts}
        accountMap={accountMap}
        selectedBankId={selectedBankId}
        onSelectedBankIdChange={setSelectedBankId}
        bankAccounts={bankAccounts}
        bankMap={bankMap}
        selectedCategory={selectedCategory}
        onSelectedCategoryChange={setSelectedCategory}
      />

      {/* Cross-IPO DataTable */}
      <DataTable
        data={filteredApplications}
        columns={columns}
        keyExtractor={(app) => app.id}
        selectable={true}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        filterPills={filterPills}
        pageSize={15}
        emptyTitle="No applications found"
        emptyDescription={
          isAnyFilterActive
            ? "No application records match your current filter criteria."
            : "You have not recorded any applications yet. Go to My IPOs to import an IPO and submit applications."
        }
        emptyIcon={<Layers className="size-8 text-muted-foreground" />}
        renderMobileCard={(app, _index, selection) => {
          const ipo = ipoMap.get(app.ipoId)
          const account = accountMap.get(app.accountId)
          const bank = bankMap.get(app.bankAccountId)
          const cat = app.category || inferCategoryFromAmount(app.amountApplied)
          const catMeta = CATEGORY_CONFIG[cat]
          const profit = ipo
            ? calculateApplicationProfit(app, ipo, account)
            : {
                hasRealized: false,
                realizedYourProfit: 0,
                realizedProfitShared: 0,
                hasUnrealized: false,
                unrealizedYourProfit: 0,
              }
          const isSettled = app.settlementStatus === "settled"

          return (
            <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  {selection && (
                    <Checkbox
                      checked={selection.selected}
                      onCheckedChange={selection.toggle}
                      aria-label={`Select ${ipo?.name || "application"}`}
                      className="mt-0.5"
                    />
                  )}
                  <div className="min-w-0">
                    <Link
                      href={ipo ? `/ipos/${ipo.id}` : "/ipos"}
                      className="block truncate font-heading text-sm font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {ipo?.name || "Unknown IPO"}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {account?.name || "Unknown"}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {catMeta?.shortLabel || cat}
                      </Badge>
                      {bank && (
                        <>
                          <span>·</span>
                          <span className="truncate">
                            {formatBankAccount(bank)}
                          </span>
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
                        <DropdownMenuItem onClick={() => setAppToEdit(app)}>
                          <Edit2 data-icon="inline-start" />
                          Edit Application
                        </DropdownMenuItem>
                        {(app.status === "allotted" || app.status === "sold") &&
                          ipo && (
                            <DropdownMenuItem onClick={() => setAppToSell(app)}>
                              <TrendingUp data-icon="inline-start" />
                              {app.status === "sold"
                                ? "Update Sale"
                                : "Record Sale"}
                            </DropdownMenuItem>
                          )}
                        {(app.status === "allotted" || app.status === "sold") &&
                          account?.type === "other" &&
                          ipo && (
                            <DropdownMenuItem
                              onClick={() => setAppToSettle(app)}
                            >
                              <MessageSquare
                                data-icon="inline-start"
                                className="text-success"
                              />
                              WhatsApp Settlement
                            </DropdownMenuItem>
                          )}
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
                    {formatCurrency(app.amountApplied)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Lots / Date
                  </span>
                  <span className="font-mono text-foreground tabular-nums">
                    {app.lotsApplied}L · {formatDate(app.applicationDate)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-muted-foreground">
                    Your Return
                  </span>
                  {app.status === "sold" && profit.hasRealized ? (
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
                      {profit.hasUnrealized ? (
                        <GainText
                          value={profit.unrealizedYourProfit}
                          showSign
                          className="text-xs font-semibold"
                        />
                      ) : (
                        <span className="font-mono font-semibold text-success tabular-nums">
                          Allotted
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {app.allottedShares ??
                          (app.allottedLots || 0) * (ipo?.lotSize || 1)}{" "}
                        sh held
                      </span>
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
        emptyAction={
          isAnyFilterActive ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="rounded-lg text-xs"
            >
              Clear Filters
            </Button>
          ) : (
            <Button
              size="sm"
              className="rounded-lg text-xs"
              nativeButton={false}
              render={<Link href="/ipos" />}
            >
              Go to IPOs
            </Button>
          )
        }
        footer={
          filteredApplications.length > 0 ? (
            <div className="flex flex-col items-center justify-between gap-2 bg-muted/35 px-4 py-3 text-xs sm:flex-row">
              <span className="font-medium text-muted-foreground tabular-nums">
                Showing {filteredApplications.length} of {applications.length}{" "}
                applications ({metrics.totalLots} Lots)
              </span>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Total Capital:</span>
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {formatCurrency(metrics.totalAmount)}
                </span>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* Sticky Bulk Bar, Bulk & Single Action Dialogs */}
      <LedgerBulkDialogs
        selectedIds={selectedIds}
        onClearSelection={() => setSelectedIds([])}
        selectedLots={selectedLots}
        selectedAmount={selectedAmount}
        updatingStatus={updatingStatus}
        onBulkStatusChange={handleBulkStatusChange}
        activeBankAccounts={activeBankAccounts}
        bankDialogOpen={bankDialogOpen}
        onBankDialogOpenChange={setBankDialogOpen}
        targetBankId={targetBankId}
        onTargetBankIdChange={setTargetBankId}
        updatingBank={updatingBank}
        onBulkChangeBank={handleBulkChangeBank}
        bankMap={bankMap}
        bulkDeleteOpen={bulkDeleteOpen}
        onBulkDeleteOpenChange={setBulkDeleteOpen}
        bulkDeleting={bulkDeleting}
        onBulkDelete={handleBulkDelete}
        appToDelete={appToDelete}
        onAppToDeleteChange={setAppToDelete}
        deleting={deleting}
        onDeleteSingle={handleDeleteSingle}
        accountMap={accountMap}
        ipoMap={ipoMap}
        userId={userId}
        bankAccounts={bankAccounts}
        appToEdit={appToEdit}
        onAppToEditChange={setAppToEdit}
        appToSell={appToSell}
        onAppToSellChange={setAppToSell}
        appToSettle={appToSettle}
        onAppToSettleChange={setAppToSettle}
        onRefresh={onRefresh}
      />
    </div>
  )
}
