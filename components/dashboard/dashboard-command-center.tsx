"use client"

import Link from "next/link"
import {
  TrendingUp,
  Lock,
  Layers,
  IndianRupee,
  ArrowUpRight,
  TrendingDown,
  Minus,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import {
  AnimatedCurrency,
  AnimatedCount,
} from "@/components/ui/animated-number"
import { GainText } from "@/components/ui/gain-badge"
import { formatCurrency } from "@/lib/utils/ipo"
import type { DashboardMetrics } from "@/lib/calculations/financials"

interface DashboardCommandCenterProps {
  metrics: DashboardMetrics
  activeIposCount: number
  totalAsbaLimit?: number
}

export function DashboardCommandCenter({
  metrics,
  activeIposCount,
  totalAsbaLimit = 0,
}: DashboardCommandCenterProps) {
  const netReturnPct =
    metrics.lifetimeInvested > 0
      ? (metrics.totalNetProfit / metrics.lifetimeInvested) * 100
      : null
  const mtmReturnPct =
    metrics.activeInvested > 0
      ? (metrics.totalUnrealizedProfit / metrics.activeInvested) * 100
      : null
  const remainingAsba = totalAsbaLimit - metrics.totalBlocked
  const yourSharePct =
    metrics.totalGrossRealizedProfit > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (metrics.totalYourRealizedProfit /
                metrics.totalGrossRealizedProfit) *
                100
            )
          )
        )
      : 100
  const NetIcon =
    metrics.totalNetProfit > 0
      ? TrendingUp
      : metrics.totalNetProfit < 0
        ? TrendingDown
        : Minus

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

      <div className="grid grid-cols-1 divide-y divide-border/60 sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
        {/* Hero Metric 1: Total Net Profit (Realized + Open MTM, Yours) */}
        <div className="flex flex-col justify-between gap-3 bg-gradient-to-br from-primary/6 via-transparent to-transparent p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Your Net Profit (Total)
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
            {netReturnPct !== null && (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-xs font-medium tabular-nums ${
                    metrics.totalNetProfit > 0
                      ? "border-success/25 bg-success/10 text-success"
                      : metrics.totalNetProfit < 0
                        ? "border-destructive/25 bg-destructive/10 text-destructive"
                        : "border-border bg-muted/60 text-muted-foreground"
                  }`}
                >
                  <NetIcon className="size-3 shrink-0" aria-hidden="true" />
                  <span>
                    {netReturnPct > 0 ? "+" : ""}
                    {netReturnPct.toFixed(1)}% ROI on{" "}
                    {formatCurrency(metrics.lifetimeInvested)}
                  </span>
                </span>
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground tabular-nums">
            {metrics.activeHoldingsCount > 0
              ? `Realized ${formatCurrency(metrics.totalYourRealizedProfit)} · MTM ${formatCurrency(metrics.totalUnrealizedProfit)}`
              : `All exited · Realized ${formatCurrency(metrics.totalYourRealizedProfit)} · MTM ₹0`}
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
            {totalAsbaLimit > 0 && (
              <span
                className={`mt-1 block font-mono text-[11px] font-medium ${
                  remainingAsba < 0
                    ? "text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                {remainingAsba >= 0
                  ? `${formatCurrency(remainingAsba)} ASBA free`
                  : `Over limit by ${formatCurrency(Math.abs(remainingAsba))}`}
              </span>
            )}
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
            {mtmReturnPct !== null && (
              <span
                className={`font-mono text-[11px] font-semibold tabular-nums ${
                  mtmReturnPct >= 0 ? "text-success" : "text-destructive"
                }`}
              >
                ({mtmReturnPct >= 0 ? "+" : ""}
                {mtmReturnPct.toFixed(1)}%)
              </span>
            )}
          </div>
        </div>

        {/* Hero Metric 4: Gross Realized & Partner Split */}
        <div className="flex flex-col justify-between gap-3 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Gross Realized Profit
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-success/12 text-success">
              <IndianRupee className="size-4" aria-hidden="true" />
            </div>
          </div>

          <AnimatedCurrency
            value={metrics.totalGrossRealizedProfit}
            showSign
            className={
              metrics.totalGrossRealizedProfit > 0
                ? "text-2xl font-bold tracking-tight text-success sm:text-3xl"
                : metrics.totalGrossRealizedProfit < 0
                  ? "text-2xl font-bold tracking-tight text-destructive sm:text-3xl"
                  : "text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            }
          />

          <div className="flex flex-col gap-1 text-xs text-muted-foreground tabular-nums">
            <p>
              From{" "}
              <AnimatedCount
                value={metrics.soldApplications}
                className="font-semibold text-foreground"
              />{" "}
              exited allotment{metrics.soldApplications === 1 ? "" : "s"}
              {metrics.totalGrossRealizedProfit > 0 &&
              metrics.totalProfitShared > 0
                ? ` (${yourSharePct}% yours)`
                : ""}
            </p>
            {metrics.totalProfitShared > 0 ? (
              <p className="font-mono text-[11px]">
                Yours {formatCurrency(metrics.totalYourRealizedProfit)} · Shared{" "}
                {formatCurrency(metrics.totalProfitShared)}
              </p>
            ) : (
              <p className="text-[11px]">100% retained (no partner split)</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
