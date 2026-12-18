"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GainText } from "@/components/ui/gain-badge"
import { formatCurrency } from "@/lib/utils/ipo"

export interface LedgerMetrics {
  totalApplications: number
  totalLots: number
  totalAmount: number
  allottedCount: number
  decidedCount: number
  winRate: number
  realizedGrossProfit: number
  realizedYourProfit: number
  pendingCount: number
}

interface LedgerMetricsStripProps {
  metrics: LedgerMetrics
}

export function LedgerMetricsStrip({ metrics }: LedgerMetricsStripProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <Card className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
        <CardContent className="flex flex-col gap-1 p-0">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Total Applications
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-xl font-bold text-foreground tabular-nums">
              {metrics.totalApplications}
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              ({metrics.totalLots} lots)
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
        <CardContent className="flex flex-col gap-1 p-0">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Total Capital Applied
          </span>
          <span className="font-mono text-xl font-bold text-foreground tabular-nums">
            {formatCurrency(metrics.totalAmount)}
          </span>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
        <CardContent className="flex flex-col gap-1 p-0">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Win Rate (Allotment)
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-xl font-bold text-foreground tabular-nums">
              {metrics.decidedCount > 0
                ? `${metrics.winRate.toFixed(1)}%`
                : "—"}
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              ({metrics.allottedCount}/{metrics.decidedCount})
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
        <CardContent className="flex flex-col gap-1 p-0">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Realized Net Profit
          </span>
          <GainText
            value={metrics.realizedYourProfit}
            showSign
            className="text-xl font-bold"
          />
        </CardContent>
      </Card>

      <Card className="col-span-2 rounded-xl border border-border/80 bg-card p-3.5 shadow-xs sm:col-span-1">
        <CardContent className="flex flex-col gap-1 p-0">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Pending Allotment
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xl font-bold text-foreground tabular-nums">
              {metrics.pendingCount}
            </span>
            {metrics.pendingCount > 0 && (
              <Badge
                variant="outline"
                className="rounded-full border-warning/40 px-2 py-0 font-mono text-[10px] text-warning-foreground"
              >
                IN PROGRESS
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
