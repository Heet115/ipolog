"use client"

import { Trash2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DatePicker } from "@/components/ui/date-picker"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { DialogFooter } from "@/components/ui/dialog"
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
import { Spinner } from "@/components/ui/spinner"
import { formatCurrency, formatBankAccount } from "@/lib/utils/ipo"
import { CATEGORY_CONFIG, ALL_CATEGORIES } from "@/lib/calculations/categories"
import { useEditApplicationForm } from "@/hooks/use-edit-application-form"
import type {
  Ipo,
  Application,
  ApplicationAccount,
  BankAccount,
  ApplicationStatus,
  ApplicationCategory,
} from "@/types"

interface EditApplicationFormProps {
  userId: string
  ipo: Ipo
  application: Application
  account?: ApplicationAccount
  bankAccounts: BankAccount[]
  onCancel: () => void
  onSuccess: () => void
}

export function EditApplicationForm({
  userId,
  ipo,
  application,
  account,
  bankAccounts,
  onCancel,
  onSuccess,
}: EditApplicationFormProps) {
  const {
    bankAccountId,
    setBankAccountId,
    category,
    handleCategoryChange,
    lotsApplied,
    setLotsApplied,
    status,
    setStatus,
    allottedLots,
    setAllottedLots,
    allottedShares,
    setAllottedShares,
    isShareBased,
    applicationDate,
    setApplicationDate,
    notes,
    setNotes,
    loading,
    deleting,
    confirmDeleteOpen,
    setConfirmDeleteOpen,
    error,
    numLots,
    sharesApplied,
    amountApplied,
    categoryValidation,
    handleDelete,
    handleSubmit,
  } = useEditApplicationForm({
    userId,
    ipo,
    application,
    onSuccess,
  })

  const activeBanks = bankAccounts.filter(
    (b) => !b.archived || b.id === application.bankAccountId
  )

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <FieldGroup>
          {/* Quota Category & Bank Account */}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel>Quota Category</FieldLabel>
              <Select
                value={category}
                onValueChange={(val) =>
                  val && handleCategoryChange(val as ApplicationCategory)
                }
              >
                <SelectTrigger className="h-8 w-full bg-background text-xs">
                  <SelectValue>{CATEGORY_CONFIG[category].label}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ALL_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      <div className="flex w-full items-center justify-between gap-2">
                        <span>{CATEGORY_CONFIG[cat].label}</span>
                        <span className="text-[10px] text-muted-foreground">
                          ({CATEGORY_CONFIG[cat].amountLimitText})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            {/* Bank Account Selection (Select) */}
            <Field>
              <FieldLabel>
                Bank Account <span className="text-destructive">*</span>
              </FieldLabel>
              <Select
                value={bankAccountId}
                onValueChange={(val) => val && setBankAccountId(val)}
              >
                <SelectTrigger className="h-8 w-full bg-background text-xs">
                  <SelectValue placeholder="Select bank">
                    {(val) => {
                      const b = activeBanks.find(
                        (acc) => acc.id === (val || bankAccountId)
                      )
                      return b ? formatBankAccount(b) : "Select bank"
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {activeBanks.map((b) => (
                    <SelectItem
                      key={b.id}
                      value={b.id}
                      label={formatBankAccount(b)}
                    >
                      {formatBankAccount(b)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          {/* Lots Applied & Real-time calculation */}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="edit-lots">
                Lots Applied <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="edit-lots"
                type="number"
                min="1"
                step="1"
                value={lotsApplied}
                onChange={(e) => setLotsApplied(e.target.value)}
                required
                disabled={loading}
              />
              {!categoryValidation.isValid && (
                <span className="mt-1 block text-[10px] font-medium text-destructive">
                  ⚠️ {categoryValidation.warning}
                </span>
              )}
            </Field>

            <div className="flex flex-col justify-start">
              <div className="rounded-xl border border-border/70 bg-muted/40 p-2.5 text-xs">
                <span className="block text-[11px] text-muted-foreground">
                  Applied Amount ({CATEGORY_CONFIG[category].shortLabel}):
                </span>
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {formatCurrency(amountApplied)}{" "}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    ({sharesApplied} shares)
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Status & Allotted Lots */}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel>Status</FieldLabel>
              <Select
                value={status}
                onValueChange={(val) =>
                  val && setStatus(val as ApplicationStatus)
                }
              >
                <SelectTrigger className="h-8 w-full bg-background text-xs">
                  <SelectValue>
                    {(val) => {
                      const labels: Record<string, string> = {
                        pending: "Pending",
                        allotted: "Allotted",
                        not_allotted: "Not Allotted",
                        sold: "Sold",
                      }
                      return val ? labels[val] || val : "Select status"
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="allotted">Allotted</SelectItem>
                  <SelectItem value="not_allotted">Not Allotted</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            {status === "allotted" && (
              <Field>
                <FieldLabel
                  htmlFor={
                    isShareBased ? "edit-allotted-shares" : "edit-allotted-lots"
                  }
                >
                  {isShareBased ? "Allotted Shares (Qty)" : "Allotted Lots"}
                </FieldLabel>
                {isShareBased ? (
                  <Input
                    id="edit-allotted-shares"
                    type="number"
                    min="1"
                    step="1"
                    value={allottedShares}
                    onChange={(e) => setAllottedShares(e.target.value)}
                    placeholder={`Applied: ${sharesApplied} sh`}
                    disabled={loading}
                    className="font-mono"
                  />
                ) : (
                  <Input
                    id="edit-allotted-lots"
                    type="number"
                    min="1"
                    step="1"
                    value={allottedLots}
                    onChange={(e) => setAllottedLots(e.target.value)}
                    placeholder={`Applied: ${numLots}`}
                    disabled={loading}
                    className="font-mono"
                  />
                )}
              </Field>
            )}
          </div>

          {/* Application Date (DatePicker) */}
          <Field>
            <FieldLabel>Application Date</FieldLabel>
            <DatePicker
              date={applicationDate}
              onDateChange={setApplicationDate}
              placeholder="Select application date"
              disabled={loading}
            />
          </Field>

          {/* Notes */}
          <Field>
            <FieldLabel htmlFor="edit-notes">Notes (Optional)</FieldLabel>
            <Textarea
              id="edit-notes"
              placeholder="e.g. Applied via UPI Mandate..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              disabled={loading}
              className="resize-none"
            />
          </Field>
        </FieldGroup>

        <DialogFooter className="flex flex-col-reverse items-stretch justify-between gap-2 border-t border-border/60 pt-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirmDeleteOpen(true)}
            className="rounded-lg border-destructive/30 text-xs text-destructive hover:bg-destructive/10"
            disabled={loading || deleting}
          >
            <Trash2 data-icon="inline-start" />
            Delete Application
          </Button>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading || deleting}
              size="sm"
              className="rounded-lg text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || deleting}
              size="sm"
              className="rounded-lg text-xs"
            >
              {loading && <Spinner data-icon="inline-start" />}
              {loading ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </DialogFooter>
      </form>

      {/* Delete Application Confirmation Dialog */}
      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this application for{" "}
              <strong>{account?.name || "this account"}</strong>? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="rounded-lg text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg text-xs"
            >
              {deleting ? "Deleting…" : "Delete Application"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
