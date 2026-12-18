"use client"

import Link from "next/link"
import { AlertTriangle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils/ipo"
import type { BankAsbaWarning } from "@/lib/calculations/financials"

interface DashboardAsbaAlertProps {
  exceededWarnings: BankAsbaWarning[]
}

export function DashboardAsbaAlert({
  exceededWarnings,
}: DashboardAsbaAlertProps) {
  if (exceededWarnings.length === 0) return null

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/8 p-4 text-sm text-foreground"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-semibold text-destructive">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
            <AlertTriangle className="size-4.5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-destructive">
              ASBA Capital Limit Warning
            </p>
            <p className="text-xs font-normal text-muted-foreground">
              Blocked UPI mandates exceed available balance in{" "}
              {exceededWarnings.length} bank account
              {exceededWarnings.length > 1 ? "s" : ""}. Please replenish funds
              to prevent application rejections.
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={<Link href="/bank-accounts" />}
          className="rounded-lg"
        >
          Manage Bank Accounts
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
        {exceededWarnings.map((w) => (
          <div
            key={w.bankId}
            className="flex flex-col gap-1 rounded-lg border border-destructive/20 bg-background/90 p-3 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="min-w-0 truncate font-semibold text-foreground">
                {w.nickname || w.bankName} {w.last4 ? `(••${w.last4})` : ""}
              </span>
              <Badge
                variant="destructive"
                className="shrink-0 font-mono text-[10px]"
              >
                +{formatCurrency(w.exceededAmount)} Over
              </Badge>
            </div>
            <div className="flex items-center justify-between font-mono text-xs text-muted-foreground tabular-nums">
              <span>
                Blocked:{" "}
                <strong className="text-destructive">
                  {formatCurrency(w.blockedAmount)}
                </strong>
              </span>
              <span>Limit: {formatCurrency(w.asbaLimit)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
