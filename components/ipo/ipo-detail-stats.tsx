"use client"

import { TrendingUp } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { GainText } from "@/components/ui/gain-badge"
import { formatCurrency } from "@/lib/utils/ipo"
import type {
  IpoMoneySummary,
  IpoProfitSummary,
} from "@/lib/calculations/financials"

interface IpoDetailStatsProps {
  moneySummary: IpoMoneySummary | null
  profitSummary: IpoProfitSummary | null
}

export function IpoDetailStats({
  moneySummary,
  profitSummary,
}: IpoDetailStatsProps) {
  if (!moneySummary) return null

  const totalDecided =
    moneySummary.allottedCount +
    moneySummary.soldCount +
    moneySummary.notAllottedCount
  const winRate =
    totalDecided > 0
      ? ((moneySummary.allottedCount + moneySummary.soldCount) / totalDecided) *
        100
      : 0

  return (
    <div className="flex flex-col gap-5">
      {/* 4-Metric Money State Cards */}
      <div className="grid min-w-0 grid-cols-2 gap-3.5 sm:grid-cols-4 [&>*]:min-w-0">
        <Card className="rounded-xl border border-border/80 shadow-xs">
          <CardContent className="flex flex-col gap-1.5 p-4">
            <span className="text-xs font-medium text-muted-foreground">
              Total Applied
            </span>
            <p className="truncate font-mono text-lg font-bold text-foreground tabular-nums sm:text-xl">
              {formatCurrency(moneySummary.totalApplied)}
            </p>
            <span className="truncate text-xs text-muted-foreground tabular-nums">
              {moneySummary.applicationsCount} Applications (
              {moneySummary.totalLotsApplied} Lots)
              {moneySummary.refundExpected > 0
                ? ` · ${formatCurrency(moneySummary.refundExpected)} unblocked`
                : ""}
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border/80 shadow-xs">
          <CardContent className="flex flex-col gap-1.5 p-4">
            <span className="text-xs font-medium text-muted-foreground">
              Currently Blocked
            </span>
            <p className="truncate font-mono text-lg font-bold text-foreground tabular-nums sm:text-xl">
              {formatCurrency(moneySummary.blockedAmount)}
            </p>
            <span className="truncate text-xs text-muted-foreground tabular-nums">
              {moneySummary.pendingCount} Pending Mandates
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border/80 shadow-xs">
          <CardContent className="flex flex-col gap-1.5 p-4">
            <span className="text-xs font-medium text-muted-foreground">
              Total Invested
            </span>
            <p className="truncate font-mono text-lg font-bold text-foreground tabular-nums sm:text-xl">
              {formatCurrency(moneySummary.investedAmount)}
            </p>
            <span className="truncate text-xs text-muted-foreground tabular-nums">
              {moneySummary.soldCount > 0
                ? `${moneySummary.allottedCount} Holding · ${moneySummary.soldCount} Sold (${moneySummary.totalAllottedShares} sh)`
                : `${moneySummary.allottedCount} Allotted (${moneySummary.totalAllottedShares} sh)`}
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border/80 shadow-xs">
          <CardContent className="flex flex-col gap-1.5 p-4">
            <span className="text-xs font-medium text-muted-foreground">
              Allotment Rate
            </span>
            <p className="truncate font-mono text-lg font-bold text-foreground tabular-nums sm:text-xl">
              {totalDecided > 0 ? `${winRate.toFixed(0)}%` : "Pending"}
            </p>
            <span className="truncate text-xs text-muted-foreground tabular-nums">
              {totalDecided > 0
                ? `${moneySummary.allottedCount + moneySummary.soldCount} of ${totalDecided} Allotted`
                : `${moneySummary.pendingCount} Awaiting Allotment`}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Profit & Return Summary */}
      {profitSummary && profitSummary.hasAnyProfit && (
        <Card className="min-w-0 rounded-xl border border-border/80 bg-card shadow-xs">
          <CardHeader className="border-b border-border/60 p-4 pb-3 sm:px-5">
            <CardTitle className="flex items-center gap-2 font-heading text-sm font-semibold">
              <TrendingUp className="size-4 text-success" aria-hidden="true" />
              Profit &amp; Return Realization
            </CardTitle>
            <CardDescription className="text-xs">
              Realized exits, open mark-to-market holdings, and partner splits
              for this IPO
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 p-4 sm:p-5">
            {(profitSummary.totalRealizedGrossProfit !== 0 ||
              profitSummary.totalRealizedYourProfit !== 0 ||
              profitSummary.totalUnrealizedYourProfit === 0) && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1 rounded-xl bg-muted/35 p-3.5">
                  <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Your Realized Profit
                  </span>
                  <GainText
                    value={profitSummary.totalRealizedYourProfit}
                    showSign
                    className="text-xl font-bold"
                  />
                  <span className="text-xs text-muted-foreground">
                    After partner share deductions
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-xl bg-muted/35 p-3.5">
                  <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Partner Realized Share
                  </span>
                  <span className="font-mono text-xl font-bold text-warning-foreground tabular-nums">
                    {formatCurrency(profitSummary.totalRealizedProfitShared)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Shared with account owners
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-xl bg-muted/35 p-3.5">
                  <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Gross Realized Profit
                  </span>
                  <span className="font-mono text-xl font-bold text-foreground tabular-nums">
                    {formatCurrency(profitSummary.totalRealizedGrossProfit)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Total realized return
                  </span>
                </div>
              </div>
            )}

            {(profitSummary.totalUnrealizedGrossProfit !== 0 ||
              profitSummary.totalUnrealizedYourProfit !== 0) && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
                  <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Open MTM Profit (Yours)
                  </span>
                  <GainText
                    value={profitSummary.totalUnrealizedYourProfit}
                    showSign
                    className="text-xl font-bold"
                  />
                  <span className="text-xs text-muted-foreground">
                    Unrealized net on held shares
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-xl border border-border/70 bg-muted/25 p-3.5">
                  <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Est. Partner MTM Share
                  </span>
                  <span className="font-mono text-xl font-bold text-warning-foreground tabular-nums">
                    {formatCurrency(profitSummary.totalUnrealizedProfitShared)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Projected share if sold now
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-xl border border-border/70 bg-muted/25 p-3.5">
                  <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Combined Net P&amp;L
                  </span>
                  <GainText
                    value={profitSummary.totalNetYourProfit}
                    showSign
                    className="text-xl font-bold"
                  />
                  <span className="text-xs text-muted-foreground">
                    Realized + Open MTM
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
