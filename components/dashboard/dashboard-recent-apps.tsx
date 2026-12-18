"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { GainText } from "@/components/ui/gain-badge"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { calculateApplicationProfit } from "@/lib/calculations/financials"
import { formatCurrency } from "@/lib/utils/ipo"
import { cn } from "@/lib/utils"
import type { Ipo, Application, ApplicationAccount } from "@/types"

interface DashboardRecentAppsProps {
  recentApps: Application[]
  soldApps: Application[]
  ipoMap: Map<string, Ipo>
  accountMap: Map<string, ApplicationAccount>
}

export function DashboardRecentApps({
  recentApps,
  soldApps,
  ipoMap,
  accountMap,
}: DashboardRecentAppsProps) {
  const [appTab, setAppTab] = useState<"recent" | "sold">("recent")
  const rows = appTab === "recent" ? recentApps : soldApps

  return (
    <Card className="rounded-xl border border-border/80 shadow-xs">
      <CardHeader className="flex flex-col gap-3 border-b border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <CardTitle className="font-heading text-base font-semibold text-foreground">
            Application Activity &amp; Returns
          </CardTitle>
          <CardDescription className="text-xs">
            Recent bidding records, allotment outcomes, and realized exits
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Application activity view"
            className="inline-flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5"
          >
            <button
              type="button"
              aria-pressed={appTab === "recent"}
              onClick={() => setAppTab("recent")}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40",
                appTab === "recent"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Recent ({recentApps.length})
            </button>
            <button
              type="button"
              aria-pressed={appTab === "sold"}
              onClick={() => setAppTab("sold")}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40",
                appTab === "sold"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Realized Sales ({soldApps.length})
            </button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/applications" />}
            className="h-8 text-xs font-medium text-primary hover:text-primary"
          >
            Full ledger
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {rows.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            {appTab === "recent"
              ? "No applications recorded yet. Open an IPO to submit bids."
              : "No sold applications recorded yet."}
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="flex flex-col divide-y divide-border/60 md:hidden">
              {rows.map((app) => {
                const account = accountMap.get(app.accountId)
                const ipo = ipoMap.get(app.ipoId)
                const profit = ipo
                  ? calculateApplicationProfit(app, ipo, account)
                  : {
                      hasRealized: false,
                      realizedYourProfit: 0,
                      realizedProfitShared: 0,
                    }

                return (
                  <div key={app.id} className="flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {account?.name || "Account"}
                        </p>
                        <Link
                          href={`/ipos/${app.ipoId}`}
                          className="block truncate text-xs text-muted-foreground hover:text-primary hover:underline"
                        >
                          {ipo?.companyName || ipo?.name || "IPO"}
                        </Link>
                      </div>
                      <ApplicationStatusBadge status={app.status} size="sm" />
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-mono tabular-nums">
                        {app.lotsApplied} lots ·{" "}
                        <strong className="font-medium text-foreground">
                          {formatCurrency(app.amountApplied)}
                        </strong>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {profit.hasRealized ? (
                          <GainText
                            value={profit.realizedYourProfit}
                            showSign
                            className="text-xs font-semibold"
                          />
                        ) : (
                          <span className="font-mono">—</span>
                        )}
                        {profit.hasRealized && account?.type === "other" && (
                          <Badge
                            variant={
                              app.settlementStatus === "settled"
                                ? "success"
                                : "warning"
                            }
                            className="text-[10px]"
                          >
                            {app.settlementStatus === "settled"
                              ? "Settled"
                              : "Pending"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead>Account / IPO</TableHead>
                    <TableHead className="w-20 text-center">Lots</TableHead>
                    <TableHead className="text-right">Bid Amount</TableHead>
                    <TableHead className="w-28 text-center">Status</TableHead>
                    <TableHead className="text-right">Your Profit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((app) => {
                    const account = accountMap.get(app.accountId)
                    const ipo = ipoMap.get(app.ipoId)
                    const profit = ipo
                      ? calculateApplicationProfit(app, ipo, account)
                      : {
                          hasRealized: false,
                          realizedYourProfit: 0,
                          realizedProfitShared: 0,
                        }

                    return (
                      <TableRow key={app.id} className="hover:bg-muted/30">
                        <TableCell>
                          <div className="flex flex-col gap-0.5">
                            <span className="font-medium text-foreground">
                              {account?.name || "Account"}
                            </span>
                            <Link
                              href={`/ipos/${app.ipoId}`}
                              className="text-xs text-muted-foreground hover:text-primary hover:underline"
                            >
                              {ipo?.companyName || ipo?.name || "IPO"}
                            </Link>
                          </div>
                        </TableCell>

                        <TableCell className="text-center font-mono tabular-nums">
                          {app.lotsApplied}
                        </TableCell>

                        <TableCell className="text-right font-mono font-medium text-foreground tabular-nums">
                          {formatCurrency(app.amountApplied)}
                        </TableCell>

                        <TableCell className="text-center">
                          <ApplicationStatusBadge status={app.status} />
                        </TableCell>

                        <TableCell className="text-right">
                          {profit.hasRealized ? (
                            <div className="flex flex-col items-end gap-1">
                              <GainText
                                value={profit.realizedYourProfit}
                                showSign
                                className="text-sm font-semibold"
                              />
                              {account?.type === "other" && (
                                <Badge
                                  variant={
                                    app.settlementStatus === "settled"
                                      ? "success"
                                      : "warning"
                                  }
                                  className="text-[10px]"
                                >
                                  {app.settlementStatus === "settled"
                                    ? "Settled"
                                    : "Unsettled"}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="font-mono text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
