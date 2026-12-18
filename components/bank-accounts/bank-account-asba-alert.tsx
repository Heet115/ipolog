"use client"

import { AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils/ipo"
import type { BankAsbaWarning } from "@/lib/calculations/financials"

interface BankAccountAsbaAlertProps {
  warnings: BankAsbaWarning[]
}

export function BankAccountAsbaAlert({ warnings }: BankAccountAsbaAlertProps) {
  if (warnings.length === 0) return null

  return (
    <div
      role="alert"
      className="flex flex-col gap-2.5 rounded-xl border border-destructive/40 bg-destructive/8 p-4 text-xs"
    >
      <div className="flex items-center gap-2 font-semibold text-destructive">
        <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
        <span>
          ASBA Capital Limit Exceeded: Blocked funds exceed available balance
          across concurrent active IPOs for {warnings.length} bank account
          {warnings.length > 1 ? "s" : ""}.
        </span>
      </div>
      <div className="flex flex-col gap-1.5 sm:pl-6">
        {warnings.map((w) => (
          <div
            key={w.bankId}
            className="flex min-w-0 flex-wrap items-center gap-2"
          >
            <span className="font-semibold text-foreground">
              {w.nickname ? `${w.bankName} (${w.nickname})` : w.bankName}:
            </span>
            <span className="font-mono text-muted-foreground tabular-nums">
              Blocked {formatCurrency(w.blockedAmount)} / Limit{" "}
              {formatCurrency(w.asbaLimit)}
            </span>
            <Badge
              variant="destructive"
              className="px-2 py-0 font-mono text-[10px] font-semibold tabular-nums"
            >
              Over by {formatCurrency(w.exceededAmount)} ({w.utilizationPercent}
              %)
            </Badge>
            {w.activeIpoNames.length > 0 && (
              <span className="text-[10px] text-muted-foreground">
                across {w.activeIpoNames.join(", ")}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
