"use client"

import Link from "next/link"
import {
  Wallet,
  Users,
  Receipt,
  Landmark,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { formatCurrency } from "@/lib/utils/ipo"
import type {
  DashboardMetrics,
  ReceivablesSummary,
} from "@/lib/calculations/financials"

interface DashboardSecondaryMetricsProps {
  receivables: ReceivablesSummary
  metrics: DashboardMetrics
  partnerAccountsCount: number
  asbaUtilization: number
  totalAsbaLimit: number
}

export function DashboardSecondaryMetrics({
  receivables,
  metrics,
  partnerAccountsCount,
  asbaUtilization,
  totalAsbaLimit,
}: DashboardSecondaryMetricsProps) {
  const clampedUtilization = Math.max(0, Math.min(100, asbaUtilization))

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Pending Receivables */}
      <Card className="rounded-xl border border-border/80 shadow-xs transition-[border-color,box-shadow] hover:border-border hover:shadow-sm motion-reduce:transition-none">
        <CardContent className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Pending Receivables
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Wallet className="size-4" aria-hidden="true" />
            </div>
          </div>
          <div>
            <p
              className={`font-mono text-xl font-bold tabular-nums ${
                receivables.totalPendingReceivables > 0
                  ? "text-warning-foreground"
                  : "text-foreground"
              }`}
            >
              {formatCurrency(receivables.totalPendingReceivables)}
            </p>
            <div className="mt-1 flex items-center justify-between text-xs">
              {receivables.totalPendingReceivables > 0 ? (
                <Link
                  href="/settlements"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  <span>
                    {receivables.pendingAccountsCount} account
                    {receivables.pendingAccountsCount === 1 ? "" : "s"} to
                    settle
                  </span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 text-success">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  All sales settled
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profit Distributed */}
      <Card className="rounded-xl border border-border/80 shadow-xs transition-[border-color,box-shadow] hover:border-border hover:shadow-sm motion-reduce:transition-none">
        <CardContent className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Profit Distributed
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Users className="size-4" aria-hidden="true" />
            </div>
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-foreground tabular-nums">
              {formatCurrency(metrics.totalProfitShared)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Shared with {partnerAccountsCount} partner account
              {partnerAccountsCount === 1 ? "" : "s"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Total Capital Deployed */}
      <Card className="rounded-xl border border-border/80 shadow-xs transition-[border-color,box-shadow] hover:border-border hover:shadow-sm motion-reduce:transition-none">
        <CardContent className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Lifetime Invested
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Receipt className="size-4" aria-hidden="true" />
            </div>
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-foreground tabular-nums">
              {formatCurrency(metrics.lifetimeInvested)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              Across {metrics.allottedApplications + metrics.soldApplications}{" "}
              lifetime allotments
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ASBA Capacity */}
      <Card className="rounded-xl border border-border/80 shadow-xs transition-[border-color,box-shadow] hover:border-border hover:shadow-sm motion-reduce:transition-none">
        <CardContent className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              ASBA Utilization
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Landmark className="size-4" aria-hidden="true" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-mono text-xl font-bold text-foreground tabular-nums">
                {asbaUtilization}%
              </p>
              <span className="truncate font-mono text-xs text-muted-foreground tabular-nums">
                {formatCurrency(metrics.totalBlocked)} /{" "}
                {formatCurrency(totalAsbaLimit)}
              </span>
            </div>
            <Progress
              value={clampedUtilization}
              aria-label={`ASBA bank utilization ${asbaUtilization}%`}
              className={
                asbaUtilization > 100
                  ? "[&_[data-slot=progress-indicator]]:bg-destructive"
                  : asbaUtilization >= 80
                    ? "[&_[data-slot=progress-indicator]]:bg-warning"
                    : ""
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
