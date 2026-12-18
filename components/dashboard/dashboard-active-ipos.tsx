"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Calendar, Plus } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import {
  calculateIpoMoneySummary,
  calculateIpoProfitSummary,
} from "@/lib/calculations/financials"
import { formatCurrency, formatDate, getIpoStatus } from "@/lib/utils/ipo"
import { cn } from "@/lib/utils"
import type { Application, ApplicationAccount, Ipo } from "@/types"

interface DashboardActiveIposProps {
  activeIpos: Ipo[]
  applications: Application[]
  accountMap: Map<string, ApplicationAccount>
}

export function DashboardActiveIpos({
  activeIpos,
  applications,
  accountMap,
}: DashboardActiveIposProps) {
  const [filter, setFilter] = React.useState<"all" | "open" | "allotment">(
    "all"
  )

  const appsByIpo = React.useMemo(() => {
    const map = new Map<string, Application[]>()
    for (const app of applications) {
      const arr = map.get(app.ipoId) || []
      arr.push(app)
      map.set(app.ipoId, arr)
    }
    return map
  }, [applications])

  const filteredIpos = React.useMemo(() => {
    if (filter === "all") return activeIpos
    return activeIpos.filter((ipo) => {
      const st = getIpoStatus(ipo).status
      if (filter === "open") return st === "open" || st === "upcoming"
      return st === "closed" || st === "allotment_pending" || st === "listed"
    })
  }, [activeIpos, filter])

  return (
    <Card className="rounded-xl border border-border/80 shadow-xs">
      <CardHeader className="flex flex-col gap-3 border-b border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <CardTitle className="font-heading text-base font-semibold text-foreground">
            Active IPO Pipeline
          </CardTitle>
          <CardDescription className="text-xs">
            Live bids, pending ASBA mandates, and active allotment tracking
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter active IPOs"
            className="inline-flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5"
          >
            {(
              [
                { id: "all", label: `All (${activeIpos.length})` },
                { id: "open", label: "Open / Upcoming" },
                { id: "allotment", label: "Allotment / Listed" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={filter === opt.id}
                onClick={() => setFilter(opt.id)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40",
                  filter === opt.id
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/ipos" />}
            className="h-8 text-xs font-medium text-primary hover:text-primary"
          >
            View all
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {filteredIpos.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              {activeIpos.length === 0
                ? "No active IPOs in your pipeline right now."
                : "No IPOs match this filter."}
            </p>
            {activeIpos.length === 0 && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/ipos?import=true" />}
              >
                <Plus data-icon="inline-start" />
                Import Live IPO
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="flex flex-col divide-y divide-border/60 md:hidden">
              {filteredIpos.map((ipo) => {
                const ipoApps = appsByIpo.get(ipo.id) || []
                const money = calculateIpoMoneySummary(ipoApps, ipo.issuePrice)
                const profit = calculateIpoProfitSummary(
                  ipoApps,
                  ipo,
                  accountMap
                )
                const status = getIpoStatus(ipo)

                return (
                  <Link
                    key={ipo.id}
                    href={`/ipos/${ipo.id}`}
                    className="flex flex-col gap-2.5 p-4 transition-colors hover:bg-muted/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-semibold text-foreground">
                          {ipo.companyName || ipo.name}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] uppercase"
                          >
                            {ipo.type}
                          </Badge>
                          <span className="font-mono tabular-nums">
                            {formatCurrency(ipo.issuePrice)}
                          </span>
                          {ipo.closeDate && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="size-3" aria-hidden="true" />
                              {formatDate(ipo.closeDate)}
                            </span>
                          )}
                        </div>
                      </div>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/35 px-3 py-2 text-xs">
                      <div>
                        <span className="block text-[11px] text-muted-foreground">
                          Bids
                        </span>
                        <span className="font-mono font-semibold text-foreground tabular-nums">
                          {ipoApps.length} ({money.totalLotsApplied}L)
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-muted-foreground">
                          Blocked/Inv
                        </span>
                        <span className="font-mono font-semibold text-foreground tabular-nums">
                          {formatCurrency(
                            money.blockedAmount + money.investedAmount
                          )}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="block text-[11px] text-muted-foreground">
                          Net P&amp;L
                        </span>
                        {profit.hasAnyProfit ? (
                          <GainText
                            value={profit.totalNetYourProfit}
                            showSign
                            className="text-xs font-semibold"
                          />
                        ) : (
                          <span className="font-mono text-muted-foreground">
                            —
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead>IPO Issue</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead className="text-center">Bids</TableHead>
                    <TableHead className="text-right">
                      Blocked / Invested
                    </TableHead>
                    <TableHead className="text-right">Your P&amp;L</TableHead>
                    <TableHead className="w-24 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIpos.map((ipo) => {
                    const ipoApps = appsByIpo.get(ipo.id) || []
                    const money = calculateIpoMoneySummary(
                      ipoApps,
                      ipo.issuePrice
                    )
                    const profit = calculateIpoProfitSummary(
                      ipoApps,
                      ipo,
                      accountMap
                    )
                    const status = getIpoStatus(ipo)

                    return (
                      <TableRow key={ipo.id} className="hover:bg-muted/30">
                        <TableCell>
                          <div className="flex flex-col gap-0.5">
                            <Link
                              href={`/ipos/${ipo.id}`}
                              className="font-medium text-foreground hover:text-primary hover:underline"
                            >
                              {ipo.companyName || ipo.name}
                            </Link>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="uppercase">{ipo.type}</span>
                              <span>·</span>
                              <span className="font-mono tabular-nums">
                                {formatCurrency(ipo.issuePrice)}
                              </span>
                              {ipo.closeDate && (
                                <>
                                  <span>·</span>
                                  <span>Closes {formatDate(ipo.closeDate)}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </TableCell>
                        <TableCell className="text-center font-mono text-sm tabular-nums">
                          {ipoApps.length}
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({money.pendingCount}p)
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm font-medium tabular-nums">
                          {formatCurrency(
                            money.blockedAmount + money.investedAmount
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {profit.hasAnyProfit ? (
                            <GainText
                              value={profit.totalNetYourProfit}
                              showSign
                              className="text-sm font-semibold"
                            />
                          ) : (
                            <span className="font-mono text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            nativeButton={false}
                            render={<Link href={`/ipos/${ipo.id}`} />}
                            className="h-8 text-xs font-medium"
                          >
                            Open
                            <ArrowRight data-icon="inline-end" />
                          </Button>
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
