"use client"

import { motion } from "motion/react"
import {
  motionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import {
  Landmark,
  CheckCircle2,
  XCircle,
  Trash2,
  X,
  RotateCcw,
  CheckCheck,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FieldLabel } from "@/components/ui/field"
import { formatCurrency } from "@/lib/utils/ipo"
import { getBankDisplayName } from "@/lib/utils/bank-helpers"
import { EditApplicationDialog } from "@/components/applications/edit-application-dialog"
import { RecordSaleDialog } from "@/components/applications/record-sale-dialog"
import { SettlementDialog } from "@/components/applications/settlement-dialog"
import type {
  Ipo,
  Application,
  ApplicationAccount,
  BankAccount,
  ApplicationStatus,
} from "@/types"

interface LedgerBulkDialogsProps {
  // Selection info
  selectedIds: string[]
  onClearSelection: () => void
  selectedLots: number
  selectedAmount: number
  updatingStatus: boolean
  onBulkStatusChange: (status: ApplicationStatus) => void

  // Bulk bank change
  activeBankAccounts: BankAccount[]
  bankDialogOpen: boolean
  onBankDialogOpenChange: (open: boolean) => void
  targetBankId: string
  onTargetBankIdChange: (id: string) => void
  updatingBank: boolean
  onBulkChangeBank: () => void
  bankMap: Map<string, BankAccount>

  // Bulk delete
  bulkDeleteOpen: boolean
  onBulkDeleteOpenChange: (open: boolean) => void
  bulkDeleting: boolean
  onBulkDelete: () => void

  // Single delete
  appToDelete: Application | null
  onAppToDeleteChange: (app: Application | null) => void
  deleting: boolean
  onDeleteSingle: () => void
  accountMap: Map<string, ApplicationAccount>
  ipoMap: Map<string, Ipo>

  // Single edit / sale / settlement dialogs
  userId: string
  bankAccounts: BankAccount[]
  appToEdit: Application | null
  onAppToEditChange: (app: Application | null) => void
  appToSell: Application | null
  onAppToSellChange: (app: Application | null) => void
  appToSettle: Application | null
  onAppToSettleChange: (app: Application | null) => void
  onRefresh: () => void
}

export function LedgerBulkDialogs({
  selectedIds,
  onClearSelection,
  selectedLots,
  selectedAmount,
  updatingStatus,
  onBulkStatusChange,
  activeBankAccounts,
  bankDialogOpen,
  onBankDialogOpenChange,
  targetBankId,
  onTargetBankIdChange,
  updatingBank,
  onBulkChangeBank,
  bankMap,
  bulkDeleteOpen,
  onBulkDeleteOpenChange,
  bulkDeleting,
  onBulkDelete,
  appToDelete,
  onAppToDeleteChange,
  deleting,
  onDeleteSingle,
  accountMap,
  ipoMap,
  userId,
  bankAccounts,
  appToEdit,
  onAppToEditChange,
  appToSell,
  onAppToSellChange,
  appToSettle,
  onAppToSettleChange,
  onRefresh,
}: LedgerBulkDialogsProps) {
  const reduceMotion = useShouldReduceMotion()
  const popTransition = useTempoTransition(motionTokens.spring.pop)

  return (
    <>
      {/* Sticky Floating Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="pointer-events-none fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 flex justify-center sm:inset-x-4 md:bottom-6">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0 } : popTransition}
            className="pointer-events-auto flex w-full max-w-md flex-col gap-2.5 rounded-2xl border border-border/90 bg-card/95 p-3 shadow-xl backdrop-blur-md sm:w-auto sm:max-w-full sm:flex-row sm:items-center sm:gap-3.5 sm:px-4 sm:py-2.5"
          >
            <div className="flex min-w-0 items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <Badge
                  variant="default"
                  className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums"
                >
                  {selectedIds.length}
                </Badge>
                <div className="flex min-w-0 flex-col text-xs">
                  <span className="truncate font-semibold text-foreground">
                    {selectedIds.length} application
                    {selectedIds.length > 1 ? "s" : ""} selected
                  </span>
                  <span className="truncate font-mono text-[11px] text-muted-foreground tabular-nums">
                    {selectedLots} lots · {formatCurrency(selectedAmount)}
                  </span>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={onClearSelection}
                title="Deselect all"
                aria-label="Deselect all"
                className="size-7 shrink-0 rounded-lg text-muted-foreground hover:text-foreground sm:hidden"
              >
                <X className="size-3.5" aria-hidden="true" />
              </Button>
            </div>

            <div className="hidden h-6 w-px bg-border sm:block" />

            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-1.5">
              {/* Quick Status Changers */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="outline"
                      size="xs"
                      disabled={updatingStatus}
                      className="h-8 w-full justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold sm:w-auto sm:px-2.5"
                    >
                      {updatingStatus ? (
                        <Spinner className="size-3.5 shrink-0" />
                      ) : (
                        <CheckCheck
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">Status</span>
                    </Button>
                  }
                />
                <DropdownMenuContent
                  align="end"
                  className="w-44 rounded-xl text-xs"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => onBulkStatusChange("allotted")}
                      className="gap-2 text-success"
                    >
                      <CheckCircle2 className="size-3.5" />
                      Mark Allotted
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onBulkStatusChange("not_allotted")}
                      className="gap-2 text-muted-foreground"
                    >
                      <XCircle className="size-3.5" />
                      Mark Not Allotted
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onBulkStatusChange("pending")}
                      className="gap-2 text-warning-foreground"
                    >
                      <RotateCcw className="size-3.5" />
                      Revert to Pending
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="outline"
                size="xs"
                onClick={() => {
                  onTargetBankIdChange(activeBankAccounts[0]?.id || "")
                  onBankDialogOpenChange(true)
                }}
                disabled={activeBankAccounts.length === 0}
                className="h-8 w-full justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold sm:w-auto sm:px-2.5"
              >
                <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  <span className="hidden sm:inline">Change </span>Bank
                </span>
              </Button>

              <Button
                variant="outline"
                size="xs"
                onClick={() => onBulkDeleteOpenChange(true)}
                className="h-8 w-full justify-center gap-1.5 rounded-lg border-destructive/40 px-2 text-xs font-semibold text-destructive hover:bg-destructive/10 sm:w-auto sm:px-2.5"
              >
                <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  Delete
                  <span className="hidden sm:inline">
                    {" "}
                    ({selectedIds.length})
                  </span>
                </span>
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={onClearSelection}
                title="Deselect all"
                aria-label="Deselect all"
                className="hidden size-8 shrink-0 rounded-lg text-muted-foreground hover:text-foreground sm:inline-flex"
              >
                <X className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Bulk Delete Alert Dialog */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={onBulkDeleteOpenChange}>
        <AlertDialogContent className="rounded-2xl sm:max-w-md">
          <AlertDialogHeader className="border-b border-border/60 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <Trash2 className="size-4" aria-hidden="true" />
              </div>
              <div>
                <AlertDialogTitle className="font-heading text-base font-semibold">
                  Delete {selectedIds.length} Application
                  {selectedIds.length === 1 ? "" : "s"}?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-xs">
                  This will permanently delete the selected application records
                  spanning {selectedLots} lots and{" "}
                  <strong>{formatCurrency(selectedAmount)}</strong> in blocked
                  capital across your portfolio.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-t border-border/60 pt-3">
            <AlertDialogCancel
              disabled={bulkDeleting}
              size="sm"
              className="rounded-lg text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={onBulkDelete}
              disabled={bulkDeleting}
              size="sm"
              className="rounded-lg text-xs"
            >
              {bulkDeleting ? (
                <>
                  <Spinner className="size-3.5" />
                  Deleting…
                </>
              ) : (
                `Permanently Delete (${selectedIds.length})`
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Change Bank Modal Dialog */}
      <Dialog open={bankDialogOpen} onOpenChange={onBankDialogOpenChange}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader className="border-b border-border/60 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Landmark className="size-4" aria-hidden="true" />
              </div>
              <div>
                <DialogTitle className="font-heading text-base font-semibold">
                  Change Bank Account
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Reassign the source ASBA bank account for{" "}
                  <strong>
                    {selectedIds.length} application
                    {selectedIds.length === 1 ? "" : "s"}
                  </strong>
                  .
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-3">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/35 p-3 text-xs">
              <div>
                <span className="block text-[11px] font-medium text-muted-foreground uppercase">
                  Selected Applications
                </span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {selectedIds.length} Apps ({selectedLots} Lots)
                </span>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-muted-foreground uppercase">
                  Total Blocked Amount
                </span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {formatCurrency(selectedAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="target-bank">
                Select New Bank Account
              </FieldLabel>
              <Select
                value={targetBankId}
                onValueChange={(val) => val && onTargetBankIdChange(val)}
              >
                <SelectTrigger
                  id="target-bank"
                  className="h-9 w-full rounded-lg bg-background text-sm"
                >
                  <SelectValue placeholder="Choose a bank account">
                    {(val) => {
                      const bank = bankMap.get(val || targetBankId)
                      return bank
                        ? getBankDisplayName(bank)
                        : "Choose a bank account"
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {activeBankAccounts.map((b) => (
                      <SelectItem
                        key={b.id}
                        value={b.id}
                        label={getBankDisplayName(b)}
                      >
                        <div className="flex w-full items-center justify-between gap-3">
                          <span className="font-medium">
                            {getBankDisplayName(b)}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground tabular-nums">
                            {b.asbaLimit
                              ? `Limit: ${formatCurrency(b.asbaLimit)}`
                              : "No ASBA limit"}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="border-t border-border/60 pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onBankDialogOpenChange(false)}
              disabled={updatingBank}
              className="rounded-lg text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={onBulkChangeBank}
              disabled={updatingBank || !targetBankId}
              className="rounded-lg text-xs"
            >
              {updatingBank ? (
                <>
                  <Spinner className="size-3.5" />
                  Updating…
                </>
              ) : (
                "Update Bank Account"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Single Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={Boolean(appToDelete)}
        onOpenChange={(open) => !open && onAppToDeleteChange(null)}
      >
        <AlertDialogContent className="rounded-2xl sm:max-w-md">
          <AlertDialogHeader className="border-b border-border/60 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <Trash2 className="size-4" aria-hidden="true" />
              </div>
              <div>
                <AlertDialogTitle className="font-heading text-base font-semibold">
                  Remove Application?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-xs">
                  Are you sure you want to remove this application for{" "}
                  <strong>
                    {accountMap.get(appToDelete?.accountId || "")?.name ||
                      "this account"}
                  </strong>{" "}
                  in{" "}
                  <strong>
                    {ipoMap.get(appToDelete?.ipoId || "")?.name || "this IPO"}
                  </strong>
                  ?
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-t border-border/60 pt-3">
            <AlertDialogCancel
              disabled={deleting}
              size="sm"
              className="rounded-lg text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={onDeleteSingle}
              disabled={deleting}
              size="sm"
              className="rounded-lg text-xs"
            >
              {deleting ? "Removing…" : "Remove Application"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Application Dialog */}
      {appToEdit && ipoMap.get(appToEdit.ipoId) && (
        <EditApplicationDialog
          open={Boolean(appToEdit)}
          onOpenChange={(open) => !open && onAppToEditChange(null)}
          userId={userId}
          ipo={ipoMap.get(appToEdit.ipoId)!}
          application={appToEdit}
          account={accountMap.get(appToEdit.accountId)!}
          bankAccounts={bankAccounts}
          onSuccess={() => {
            onAppToEditChange(null)
            onRefresh()
          }}
        />
      )}

      {/* Record Sale Dialog */}
      {appToSell && ipoMap.get(appToSell.ipoId) && (
        <RecordSaleDialog
          open={Boolean(appToSell)}
          onOpenChange={(open) => !open && onAppToSellChange(null)}
          userId={userId}
          ipo={ipoMap.get(appToSell.ipoId)!}
          application={appToSell}
          account={accountMap.get(appToSell.accountId)!}
          onOpenSettlement={() => {
            const currentApp = appToSell
            onAppToSellChange(null)
            onAppToSettleChange(currentApp)
          }}
          onSuccess={() => {
            onAppToSellChange(null)
            onRefresh()
          }}
        />
      )}

      {/* Settlement Dialog */}
      {appToSettle && ipoMap.get(appToSettle.ipoId) && (
        <SettlementDialog
          open={Boolean(appToSettle)}
          onOpenChange={(open) => !open && onAppToSettleChange(null)}
          application={appToSettle}
          ipo={ipoMap.get(appToSettle.ipoId)!}
          account={accountMap.get(appToSettle.accountId)!}
          bankAccounts={bankAccounts}
          onSuccess={() => {
            onAppToSettleChange(null)
            onRefresh()
          }}
        />
      )}
    </>
  )
}
