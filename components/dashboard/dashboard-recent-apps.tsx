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
import { formatCurrency, formatBankAccount, formatDate } from "@/lib/utils/ipo"
import {
  CATEGORY_CONFIG,
  inferCategoryFromAmount,
} from "@/lib/calculations/categories"
import { AnimatedSegmentedControl } from "@/components/ui/animated-pills"
import type { Ipo, Application, ApplicationAccount, BankAccount } from "@/types"

interface DashboardRecentAppsProps {
  recentApps: Application[]
  soldApps: Application[]
  ipoMap: Map<string, Ipo>
  accountMap: Map<string, ApplicationAccount>
  bankMap?: Map<string, BankAccount>
}

export function DashboardRecentApps({
  recentApps,
  soldApps,
  ipoMap,
  accountMap,
  bankMap,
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
          <AnimatedSegmentedControl
            value={appTab}
            onValueChange={setAppTab}
            ariaLabel="Application activity view"
            className="h-8"
            options={[
              { value: "recent", label: `Recent (${recentApps.length})` },
              { value: "sold", label: `Realized Sales (${soldApps.length})` },
            ]}
          />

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
                const bank = bankMap?.get(app.bankAccountId)
                const cat =
                  app.category || inferCategoryFromAmount(app.amountApplied)
                const catMeta = CATEGORY_CONFIG[cat]
                const profit = ipo
                  ? calculateApplicationProfit(app, ipo, account)
                  : {
                      hasRealized: false,
                      realizedYourProfit: 0,
                      realizedProfitShared: 0,
                      hasUnrealized: false,
                      unrealizedYourProfit: 0,
                    }

                return (
                  <div key={app.id} className="flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {account?.name || "Account"}
                          </p>
                          <Badge
                            variant={catMeta.badgeVariant}
                            className="h-4.5 px-1.5 text-[10px]"
                          >
                            {catMeta.shortLabel}
                          </Badge>
                        </div>
                        <Link
                          href={`/ipos/${app.ipoId}`}
                          className="block truncate text-xs text-muted-foreground hover:text-primary hover:underline"
                        >
                          {ipo?.companyName || ipo?.name || "IPO"}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                          {app.applicationDate && (
                            <span>{formatDate(app.applicationDate)}</span>
                          )}
                          {bank && (
                            <>
                              {app.applicationDate && <span>·</span>}
                              <span className="truncate">
                                {formatBankAccount(bank)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <ApplicationStatusBadge status={app.status} size="sm" />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-mono tabular-nums">
                        {app.lotsApplied} lots ·{" "}
                        <strong className="font-medium text-foreground">
                          {formatCurrency(app.amountApplied)}
                        </strong>
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {profit.hasRealized ? (
                          <div className="flex items-center gap-1">
                            <GainText
                              value={profit.realizedYourProfit}
                              showSign
                              className="text-xs font-semibold"
                            />
                            {profit.realizedProfitShared > 0 && (
                              <span className="font-mono text-[10px] text-muted-foreground">
                                (Share:{" "}
                                {formatCurrency(profit.realizedProfitShared)})
                              </span>
                            )}
                          </div>
                        ) : profit.hasUnrealized ? (
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-medium text-muted-foreground">
                              MTM
                            </span>
                            <GainText
                              value={profit.unrealizedYourProfit}
                              showSign
                              className="text-xs font-semibold"
                            />
                          </div>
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
                    const bank = bankMap?.get(app.bankAccountId)
                    const cat =
                      app.category || inferCategoryFromAmount(app.amountApplied)
                    const catMeta = CATEGORY_CONFIG[cat]
                    const profit = ipo
                      ? calculateApplicationProfit(app, ipo, account)
                      : {
                          hasRealized: false,
                          realizedYourProfit: 0,
                          realizedProfitShared: 0,
                          hasUnrealized: false,
                          unrealizedYourProfit: 0,
                        }

                    return (
                      <TableRow key={app.id} className="hover:bg-muted/30">
                        <TableCell>
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-foreground">
                                {account?.name || "Account"}
                              </span>
                              <Badge
                                variant={catMeta.badgeVariant}
                                className="h-4 px-1.5 text-[9px]"
                              >
                                {catMeta.shortLabel}
                              </Badge>
                            </div>
                            <Link
                              href={`/ipos/${app.ipoId}`}
                              className="text-xs text-muted-foreground hover:text-primary hover:underline"
                            >
                              {ipo?.companyName || ipo?.name || "IPO"}
                            </Link>
                            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                              {app.applicationDate && (
                                <span>{formatDate(app.applicationDate)}</span>
                              )}
                              {bank && (
                                <>
                                  {app.applicationDate && <span>·</span>}
                                  <span>{formatBankAccount(bank)}</span>
                                </>
                              )}
                            </div>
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
                            <div className="flex flex-col items-end gap-0.5">
                              <GainText
                                value={profit.realizedYourProfit}
                                showSign
                                className="text-sm font-semibold"
                              />
                              {profit.realizedProfitShared > 0 && (
                                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                                  Shared:{" "}
                                  {formatCurrency(profit.realizedProfitShared)}
                                </span>
                              )}
                              {profit.hasUnrealized && (
                                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                                  +{" "}
                                  {formatCurrency(profit.unrealizedYourProfit)}{" "}
                                  MTM
                                </span>
                              )}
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
                          ) : profit.hasUnrealized ? (
                            <div className="flex flex-col items-end gap-0.5">
                              <GainText
                                value={profit.unrealizedYourProfit}
                                showSign
                                className="text-sm font-semibold"
                              />
                              <span className="font-mono text-[10px] text-muted-foreground">
                                Unrealized MTM
                              </span>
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
