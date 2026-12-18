"use client"

import { useId } from "react"
import { MessageSquare, Copy, Check, Landmark } from "lucide-react"
import { WorkflowSheet } from "@/components/ui/workflow-sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import { Card, CardContent } from "@/components/ui/card"
import { useSettlementForm } from "@/hooks/use-settlement-form"
import { SettlementFinancialCards } from "@/components/applications/settlement-financial-cards"
import { SettlementStatusBanner } from "@/components/applications/settlement-status-banner"
import type { Ipo, Application, ApplicationAccount, BankAccount } from "@/types"

interface SettlementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  application: Application | null
  ipo: Ipo
  account?: ApplicationAccount
  bankAccounts?: BankAccount[]
  onSuccess?: () => void
}

export function SettlementDialog({
  open,
  onOpenChange,
  application,
  ipo,
  account,
  bankAccounts = [],
  onSuccess,
}: SettlementDialogProps) {
  if (!application) return null

  return (
    <SettlementSheet
      key={application.id}
      open={open}
      onOpenChange={onOpenChange}
      application={application}
      ipo={ipo}
      account={account}
      bankAccounts={bankAccounts}
      onSuccess={onSuccess}
      onClose={() => onOpenChange(false)}
    />
  )
}

function SettlementSheet({
  open,
  onOpenChange,
  application,
  ipo,
  account,
  bankAccounts,
  onSuccess,
  onClose,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  application: Application
  ipo: Ipo
  account?: ApplicationAccount
  bankAccounts: BankAccount[]
  onSuccess?: () => void
  onClose: () => void
}) {
  const senderNameInputId = useId()
  const phoneInputId = useId()
  const upiInputId = useId()
  const salePriceInputId = useId()
  const noteInputId = useId()

  const {
    selectedBankId,
    customUpiId,
    setCustomUpiId,
    senderName,
    setSenderName,
    salePrice,
    setSalePrice,
    phone,
    setPhone,
    note,
    setNote,
    copied,
    copiedUpi,
    settlementStatus,
    updatingSettlement,
    handleBankChange,
    calculation,
    message,
    handleCopyMessage,
    handleCopyUpi,
    handleSendWhatsApp,
    handleToggleSettlement,
  } = useSettlementForm({
    application,
    ipo,
    account,
    bankAccounts,
    onSuccess,
  })

  return (
    <WorkflowSheet
      open={open}
      onOpenChange={onOpenChange}
      size="2xl"
      title={`Settlement — ${account?.name || "Account Owner"}`}
      description={`Generate settlement breakdown and WhatsApp UPI message for ${ipo.name}.`}
      bodyClassName="flex flex-col gap-4"
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-lg"
          >
            Close
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyMessage}
              className="rounded-lg"
            >
              {copied ? (
                <>
                  <Check
                    className="size-3.5 text-success"
                    data-icon="inline-start"
                    aria-hidden="true"
                  />
                  Copied
                </>
              ) : (
                <>
                  <Copy data-icon="inline-start" />
                  Copy Message
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSendWhatsApp}
              className="rounded-lg bg-success text-success-foreground hover:bg-success/90"
            >
              <MessageSquare data-icon="inline-start" />
              Open in WhatsApp
            </Button>
          </div>
        </div>
      }
    >
      <SettlementFinancialCards calculation={calculation} />

      <SettlementStatusBanner
        settlementStatus={settlementStatus}
        amountToSendUser={calculation.amountToSendUser}
        settledAt={application.settledAt}
        accountName={account?.name}
        updatingSettlement={updatingSettlement}
        onToggleSettlement={handleToggleSettlement}
      />

      {/* Configuration Controls */}
      <Card className="rounded-xl border-border/80 bg-card p-4 shadow-xs">
        <FieldGroup className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field className="gap-1.5">
            <FieldLabel
              htmlFor={upiInputId}
              className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
            >
              <Landmark
                className="size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              Applied From Bank &amp; UPI ID
            </FieldLabel>
            {bankAccounts.length > 0 && (
              <Select
                value={selectedBankId}
                onValueChange={(val) => val && handleBankChange(val)}
              >
                <SelectTrigger className="h-9 w-full bg-background font-mono text-xs">
                  <SelectValue placeholder="Select bank account">
                    {(val) => {
                      const bank = bankAccounts.find((b) => b.id === val)
                      if (!bank) return "Select bank account"
                      return `${bank.nickname || bank.bankName} ${bank.last4 ? `(••${bank.last4})` : ""} ${bank.upiId ? `— UPI: ${bank.upiId}` : "(No UPI)"}`
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {bankAccounts.map((bank) => (
                      <SelectItem
                        key={bank.id}
                        value={bank.id}
                        className="font-mono text-xs"
                      >
                        {bank.nickname || bank.bankName}{" "}
                        {bank.last4 ? `(••${bank.last4})` : ""}{" "}
                        {bank.upiId
                          ? `— UPI: ${bank.upiId}`
                          : "(No UPI configured)"}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}

            <InputGroup className="h-9">
              <InputGroupInput
                id={upiInputId}
                placeholder="e.g. yourname@okhdfcbank"
                value={customUpiId}
                onChange={(e) => setCustomUpiId(e.target.value)}
                className="font-mono text-xs"
              />
              {customUpiId && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    size="xs"
                    onClick={handleCopyUpi}
                    title="Copy UPI ID"
                    aria-label="Copy UPI ID"
                  >
                    {copiedUpi ? (
                      <Check
                        className="size-3.5 text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="size-3.5" aria-hidden="true" />
                    )}
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
          </Field>

          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-3 gap-2">
              <Field className="gap-1">
                <FieldLabel htmlFor={senderNameInputId} className="text-xs">
                  Your Name
                </FieldLabel>
                <Input
                  id={senderNameInputId}
                  placeholder="e.g. Heet"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="h-9 text-xs"
                />
              </Field>
              <Field className="gap-1">
                <FieldLabel htmlFor={salePriceInputId} className="text-xs">
                  Sale Price (₹)
                </FieldLabel>
                <Input
                  id={salePriceInputId}
                  type="number"
                  step="any"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  className="h-9 font-mono text-xs"
                />
              </Field>
              <Field className="gap-1">
                <FieldLabel htmlFor={phoneInputId} className="text-xs">
                  WhatsApp
                </FieldLabel>
                <Input
                  id={phoneInputId}
                  placeholder="10-digit"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-9 font-mono text-xs"
                />
              </Field>
            </div>

            <Field className="gap-1">
              <FieldLabel htmlFor={noteInputId} className="sr-only">
                Optional settlement note
              </FieldLabel>
              <Input
                id={noteInputId}
                placeholder="Optional note (e.g. please verify transaction ID)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="h-9 text-xs"
              />
            </Field>
          </div>
        </FieldGroup>
      </Card>

      {/* Live Preview */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Ready-to-Send WhatsApp Message
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopyMessage}
            className="h-7 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <>
                <Check
                  className="size-3.5 text-success"
                  data-icon="inline-start"
                  aria-hidden="true"
                />
                Copied!
              </>
            ) : (
              <>
                <Copy data-icon="inline-start" />
                Copy Text
              </>
            )}
          </Button>
        </div>

        <Card className="rounded-xl border-border/80 bg-muted/35 p-0">
          <CardContent className="max-h-52 overflow-y-auto p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground select-all">
            {message}
          </CardContent>
        </Card>
      </div>
    </WorkflowSheet>
  )
}
