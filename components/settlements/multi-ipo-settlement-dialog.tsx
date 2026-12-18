"use client"

import { useState, useMemo } from "react"
import {
  MessageSquare,
  Copy,
  Check,
  ExternalLink,
  CheckCircle2,
  Phone,
} from "lucide-react"
import { WorkflowSheet } from "@/components/ui/workflow-sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { FieldLabel } from "@/components/ui/field"
import { toast } from "@/components/ui/toast"
import {
  formatMultiIpoWhatsAppSettlementMessage,
  getWhatsAppShareUrl,
  type MultiIpoSettlementItem,
} from "@/lib/utils/whatsapp-settlement"
import { updateSettlementsBatch } from "@/lib/firebase/applications"
import { formatCurrency } from "@/lib/utils/ipo"
import type { ApplicationAccount, BankAccount } from "@/types"

interface MultiIpoSettlementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  account: ApplicationAccount
  items: MultiIpoSettlementItem[]
  bankAccounts?: BankAccount[]
  userId: string
  defaultSenderName?: string
  onSettled?: () => void
}

export function MultiIpoSettlementDialog({
  open,
  onOpenChange,
  account,
  items,
  bankAccounts = [],
  userId,
  defaultSenderName = "",
  onSettled,
}: MultiIpoSettlementDialogProps) {
  const [filterMode, setFilterMode] = useState<"pending" | "all">("pending")
  const [senderName, setSenderName] = useState(defaultSenderName || "Me")
  const [customNote, setCustomNote] = useState("")
  const [copied, setCopied] = useState(false)
  const [settling, setSettling] = useState(false)

  const defaultUpi = useMemo(() => {
    const withUpi = bankAccounts.find((b) => Boolean(b.upiId && !b.archived))
    return withUpi?.upiId || ""
  }, [bankAccounts])

  const [upiId, setUpiId] = useState(defaultUpi)

  const filteredItems = useMemo(() => {
    if (filterMode === "pending") {
      const pending = items.filter((i) => i.settlementStatus !== "settled")
      return pending.length > 0 ? pending : items
    }
    return items
  }, [items, filterMode])

  const whatsappMessage = useMemo(() => {
    return formatMultiIpoWhatsAppSettlementMessage({
      accountName: account.name,
      accountType: account.type,
      profitSharingPercentage: account.profitSharePercent || 0,
      items: filteredItems,
      upiId,
      senderName,
      customNote,
    })
  }, [account, filteredItems, upiId, senderName, customNote])

  const totalTransfer = useMemo(() => {
    return filteredItems.reduce((sum, item) => sum + item.amountToSendUser, 0)
  }, [filteredItems])

  const pendingAppIds = useMemo(() => {
    return filteredItems
      .filter((i) => i.settlementStatus !== "settled")
      .map((i) => i.applicationId)
  }, [filteredItems])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage)
      setCopied(true)
      toast.add({
        title: "Statement copied to clipboard",
        type: "success",
      })
      setTimeout(() => setCopied(false), 2500)
    } catch {
      toast.add({
        title: "Failed to copy message",
        type: "error",
      })
    }
  }

  const handleOpenWhatsApp = () => {
    const url = getWhatsAppShareUrl(
      whatsappMessage,
      account.phoneNumber || undefined
    )
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleSettleAndSend = async () => {
    if (pendingAppIds.length > 0) {
      setSettling(true)
      try {
        await updateSettlementsBatch(userId, pendingAppIds, "settled")
        toast.add({
          title: `Marked ${pendingAppIds.length} IPO(s) as settled`,
          type: "success",
        })
        onSettled?.()
      } catch (err) {
        console.error(err)
        toast.add({
          title: "Failed to update settlement status",
          type: "error",
        })
      } finally {
        setSettling(false)
      }
    }
    handleOpenWhatsApp()
  }

  return (
    <WorkflowSheet
      open={open}
      onOpenChange={onOpenChange}
      size="2xl"
      title="WhatsApp Settlement Statement"
      description={`Consolidated statement for ${account.name} across ${filteredItems.length} IPO allotment${filteredItems.length === 1 ? "" : "s"}.`}
      bodyClassName="flex flex-col gap-4"
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-lg text-xs"
          >
            Close
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="rounded-lg text-xs"
            >
              <Copy data-icon="inline-start" />
              Copy Statement
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenWhatsApp}
              className="rounded-lg text-xs"
            >
              <ExternalLink data-icon="inline-start" />
              Open in WhatsApp
            </Button>

            {pendingAppIds.length > 0 && (
              <Button
                type="button"
                size="sm"
                onClick={handleSettleAndSend}
                disabled={settling}
                className="rounded-lg bg-success text-xs text-success-foreground hover:bg-success/90"
              >
                <CheckCircle2 data-icon="inline-start" />
                {settling
                  ? "Settling…"
                  : `Settle & Send (${pendingAppIds.length})`}
              </Button>
            )}
          </div>
        </div>
      }
    >
      {/* Partner & Transfer Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/30 p-3.5">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="font-heading text-sm font-semibold text-foreground">
              {account.name}
            </span>
            {account.profitSharePercent ? (
              <Badge variant="outline" className="font-mono text-[10px]">
                {account.profitSharePercent}% Share
              </Badge>
            ) : null}
          </div>
          {account.phoneNumber && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Phone className="size-3.5" aria-hidden="true" />
              <span>{account.phoneNumber}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-0.5">
          <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            Total to Transfer
          </span>
          <span className="font-mono text-lg font-bold text-primary tabular-nums">
            {formatCurrency(totalTransfer)}
          </span>
        </div>
      </div>

      {/* Configuration Inputs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <FieldLabel className="text-xs">Include Allotments</FieldLabel>
          <div
            role="group"
            aria-label="Filter allotments included in statement"
            className="flex h-9 items-center rounded-lg border border-border/80 bg-muted/40 p-0.5"
          >
            <button
              type="button"
              aria-pressed={filterMode === "pending"}
              onClick={() => setFilterMode("pending")}
              className={`h-full flex-1 rounded-md text-xs font-medium transition-colors ${
                filterMode === "pending"
                  ? "bg-card font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pending (
              {items.filter((i) => i.settlementStatus !== "settled").length})
            </button>
            <button
              type="button"
              aria-pressed={filterMode === "all"}
              onClick={() => setFilterMode("all")}
              className={`h-full flex-1 rounded-md text-xs font-medium transition-colors ${
                filterMode === "all"
                  ? "bg-card font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({items.length})
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor="senderName" className="text-xs">
            Your Name (Funder)
          </FieldLabel>
          <Input
            id="senderName"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="e.g. Heet"
            className="h-9 text-sm"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor="upiId" className="text-xs">
            Your UPI ID for Receiving Payment
          </FieldLabel>
          <Input
            id="upiId"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            placeholder="e.g. name@oksbi"
            className="h-9 font-mono text-xs"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor="customNote" className="text-xs">
            Additional Note (Optional)
          </FieldLabel>
          <Input
            id="customNote"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="e.g. Net after brokerage"
            className="h-9 text-sm"
          />
        </div>
      </div>

      {/* Formatted Message Preview */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            <MessageSquare
              className="size-3.5 text-primary"
              aria-hidden="true"
            />
            Message Preview
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-success" aria-hidden="true" />
                <span className="text-success">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" aria-hidden="true" />
                <span>Copy Text</span>
              </>
            )}
          </Button>
        </div>
        <pre className="max-h-56 overflow-y-auto rounded-xl border border-border/80 bg-muted/35 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground select-all">
          {whatsappMessage}
        </pre>
      </div>
    </WorkflowSheet>
  )
}
