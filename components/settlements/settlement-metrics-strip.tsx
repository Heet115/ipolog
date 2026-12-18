"use client"

import { Clock, CheckCircle2, TrendingUp, Users } from "lucide-react"
import { formatCurrency } from "@/lib/utils/ipo"
import type { ReceivablesSummary } from "@/lib/calculations/financials"

interface SettlementMetricsStripProps {
  summary: ReceivablesSummary
  totalPartnerProfit: number
  partnerAccountsCount: number
  pendingPartnersCount: number
  settledPartnersCount: number
}

export function SettlementMetricsStrip({
  summary,
  totalPartnerProfit,
  partnerAccountsCount,
  pendingPartnersCount,
  settledPartnersCount,
}: SettlementMetricsStripProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {/* Pending Receivables */}
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Pending Receivables
          </span>
          <div className="flex size-7 items-center justify-center rounded-lg bg-warning/15 text-warning-foreground">
            <Clock className="size-4" aria-hidden="true" />
          </div>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xl font-bold text-warning-foreground tabular-nums">
            {formatCurrency(summary.totalPendingReceivables)}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {summary.pendingCount} allotment
            {summary.pendingCount === 1 ? "" : "s"} across{" "}
            {summary.pendingAccountsCount} partner
            {summary.pendingAccountsCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Settled Capital */}
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Settled Capital
          </span>
          <div className="flex size-7 items-center justify-center rounded-lg bg-success/15 text-success">
            <CheckCircle2 className="size-4" aria-hidden="true" />
          </div>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xl font-bold text-success tabular-nums">
            {formatCurrency(summary.totalSettledReceivables)}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {summary.settledCount} allotment
            {summary.settledCount === 1 ? "" : "s"} realized &amp; settled
          </span>
        </div>
      </div>

      {/* Partner Profit Retained */}
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Partner Profit Kept
          </span>
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <TrendingUp className="size-4" aria-hidden="true" />
          </div>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xl font-bold text-foreground tabular-nums">
            {formatCurrency(totalPartnerProfit)}
          </span>
          <span className="text-xs text-muted-foreground">
            Distributed to partner accounts
          </span>
        </div>
      </div>

      {/* Active Partner Accounts */}
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Partner Accounts
          </span>
          <div className="flex size-7 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Users className="size-4" aria-hidden="true" />
          </div>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xl font-bold text-foreground tabular-nums">
            {partnerAccountsCount}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {pendingPartnersCount} pending · {settledPartnersCount} settled
          </span>
        </div>
      </div>
    </div>
  )
}
