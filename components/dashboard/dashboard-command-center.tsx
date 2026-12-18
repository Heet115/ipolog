"use client"

import Link from "next/link"
import {
  TrendingUp,
  Lock,
  Layers,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import {
  AnimatedCurrency,
  AnimatedCount,
} from "@/components/ui/animated-number"
import { GainBadge, GainText } from "@/components/ui/gain-badge"
import { formatCurrency } from "@/lib/utils/ipo"
import type { DashboardMetrics } from "@/lib/calculations/financials"

interface DashboardCommandCenterProps {
  metrics: DashboardMetrics
  activeIposCount: number
}

export function DashboardCommandCenter({
  metrics,
  activeIposCount,
}: DashboardCommandCenterProps) {
  const netReturnPct =
    metrics.lifetimeInvested > 0
      ? (metrics.totalNetProfit / metrics.lifetimeInvested) * 100
      : null

  return (
    <Card className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/25 px-5 py-3">
        <span className="font-heading text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Portfolio Overview
        </span>
        <Link
          href="/applications"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <span>View full application ledger</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 divide-y divide-border/60 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {/* Hero Metric 1: Net Portfolio Profit */}
        <div className="flex flex-col justify-between gap-3 bg-gradient-to-br from-primary/6 via-transparent to-transparent p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Net Portfolio Profit
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
              <TrendingUp className="size-4" aria-hidden="true" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <AnimatedCurrency
              value={metrics.totalNetProfit}
              showSign
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            />
            <div className="flex flex-wrap items-center gap-2">
              <GainBadge
                value={metrics.totalNetProfit}
                percentage={netReturnPct}
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground tabular-nums">
            Realized {formatCurrency(metrics.totalYourRealizedProfit)} · MTM{" "}
            {formatCurrency(metrics.totalUnrealizedProfit)}
          </p>
        </div>

        {/* Hero Metric 2: Active Capital Blocked */}
        <div className="flex flex-col justify-between gap-3 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              ASBA Capital Blocked
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Lock className="size-4" aria-hidden="true" />
            </div>
          </div>

          <AnimatedCurrency
            value={metrics.totalBlocked}
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          />

          <p className="text-xs text-muted-foreground tabular-nums">
            <AnimatedCount
              value={metrics.pendingApplications}
              className="font-semibold text-foreground"
            />{" "}
            pending bids across{" "}
            <AnimatedCount
              value={activeIposCount}
              className="font-semibold text-foreground"
            />{" "}
            active IPO{activeIposCount === 1 ? "" : "s"}
          </p>
        </div>

        {/* Hero Metric 3: Active Holdings Value */}
        <div className="flex flex-col justify-between gap-3 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Active Holdings Value
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Layers className="size-4" aria-hidden="true" />
            </div>
          </div>

          <AnimatedCurrency
            value={metrics.activeInvested}
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          />

          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="tabular-nums">
              {metrics.activeHoldingsCount} allotted holding
              {metrics.activeHoldingsCount === 1 ? "" : "s"} · MTM
            </span>
            <GainText
              value={metrics.totalUnrealizedProfit}
              showSign
              className="text-xs font-semibold"
            />
          </div>
        </div>

        {/* Hero Metric 4: Realized Profit (Yours) */}
        <div className="flex flex-col justify-between gap-3 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Realized Profit (Yours)
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-success/12 text-success">
              <IndianRupee className="size-4" aria-hidden="true" />
            </div>
          </div>

          <AnimatedCurrency
            value={metrics.totalYourRealizedProfit}
            showSign
            className={
              metrics.totalYourRealizedProfit > 0
                ? "text-2xl font-bold tracking-tight text-success sm:text-3xl"
                : metrics.totalYourRealizedProfit < 0
                  ? "text-2xl font-bold tracking-tight text-destructive sm:text-3xl"
                  : "text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            }
          />

          <p className="text-xs text-muted-foreground tabular-nums">
            From{" "}
            <AnimatedCount
              value={metrics.soldApplications}
              className="font-semibold text-foreground"
            />{" "}
            exited allotment{metrics.soldApplications === 1 ? "" : "s"} (net of
            partner share)
          </p>
        </div>
      </div>
    </Card>
  )
}
