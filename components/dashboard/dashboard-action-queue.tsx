"use client"

import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  HandCoins,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils/ipo"
import type { Ipo, Application } from "@/types"
import type {
  BankAsbaWarning,
  ReceivablesSummary,
} from "@/lib/calculations/financials"

interface DashboardActionQueueProps {
  exceededWarnings: BankAsbaWarning[]
  openIpos: Ipo[]
  allotmentIpos: Ipo[]
  applications: Application[]
  receivables: ReceivablesSummary
}

export function DashboardActionQueue({
  exceededWarnings,
  openIpos,
  allotmentIpos,
  applications,
  receivables,
}: DashboardActionQueueProps) {
  const pendingByIpo = new Map<string, { count: number; blocked: number }>()
  const totalBidsByIpo = new Map<string, number>()

  for (const app of applications) {
    totalBidsByIpo.set(app.ipoId, (totalBidsByIpo.get(app.ipoId) || 0) + 1)
    if (app.status === "pending") {
      const current = pendingByIpo.get(app.ipoId) || { count: 0, blocked: 0 }
      current.count += 1
      current.blocked += app.amountApplied || 0
      pendingByIpo.set(app.ipoId, current)
    }
  }

  const actionableAllotmentIpos = allotmentIpos.filter(
    (ipo) => (pendingByIpo.get(ipo.id)?.count || 0) > 0
  )

  const hasUrgent =
    exceededWarnings.length > 0 ||
    actionableAllotmentIpos.length > 0 ||
    openIpos.length > 0 ||
    receivables.totalPendingReceivables > 0

  if (!hasUrgent) {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/25 bg-success/8 px-4 py-3 text-sm"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2
            className="size-4 shrink-0 text-success"
            aria-hidden="true"
          />
          <span className="font-medium text-foreground">
            All caught up — ASBA bank limits are healthy, allotments updated,
            and partner payouts settled.
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/ipos" />}
          className="h-8 text-xs font-medium text-primary hover:text-primary"
        >
          Explore IPOs
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
    )
  }

  return (
    <section aria-label="Needs attention" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Needs Attention
        </h2>
      </div>

      {/* Critical ASBA Breach Banner */}
      {exceededWarnings.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/8 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
                <AlertTriangle className="size-4.5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-semibold text-destructive">
                  ASBA Capital Limit Exceeded
                </p>
                <p className="text-xs text-muted-foreground">
                  Blocked mandates exceed configured ASBA balance in{" "}
                  {exceededWarnings.length} bank account
                  {exceededWarnings.length > 1 ? "s" : ""}. Add funds or move
                  upcoming bids to prevent rejections.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/bank-accounts" />}
              className="rounded-lg border-destructive/30 bg-background/90"
            >
              Review Bank Limits
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {exceededWarnings.map((w) => (
              <div
                key={w.bankId}
                className="flex flex-col gap-1 rounded-lg border border-destructive/20 bg-background/90 px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-foreground">
                    {w.nickname || w.bankName} {w.last4 ? `(••${w.last4})` : ""}
                  </span>
                  <Badge
                    variant="destructive"
                    className="shrink-0 font-mono text-[10px] tabular-nums"
                  >
                    +{formatCurrency(w.exceededAmount)} over
                  </Badge>
                </div>
                <div className="flex items-center justify-between font-mono text-xs text-muted-foreground tabular-nums">
                  <span>
                    Blocked:{" "}
                    <strong className="text-destructive">
                      {formatCurrency(w.blockedAmount)}
                    </strong>
                  </span>
                  <span>Limit: {formatCurrency(w.asbaLimit)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Cards Grid */}
      {(actionableAllotmentIpos.length > 0 ||
        openIpos.length > 0 ||
        receivables.totalPendingReceivables > 0) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {actionableAllotmentIpos.length > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-warning/35 bg-warning/8 p-4">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning/20 text-warning-foreground">
                  <ClipboardCheck className="size-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    Allotment Update Due ({actionableAllotmentIpos.length})
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Record allotment outcomes for pending bids:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {actionableAllotmentIpos.slice(0, 3).map((ipo) => {
                      const info = pendingByIpo.get(ipo.id)
                      return (
                        <Link
                          key={ipo.id}
                          href={`/ipos/${ipo.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-warning/35 bg-background/90 px-2.5 py-0.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          <span className="max-w-[120px] truncate">
                            {ipo.companyName || ipo.name}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {info?.count || 0} ·{" "}
                            {formatCurrency(info?.blocked || 0)}
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <Link href={`/ipos/${actionableAllotmentIpos[0].id}`} />
                }
                className="w-full rounded-lg bg-background/85"
              >
                Update{" "}
                {actionableAllotmentIpos[0].companyName ||
                  actionableAllotmentIpos[0].name}
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          )}

          {openIpos.length > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/25 bg-primary/6 p-4">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <CalendarClock className="size-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    Open for Bidding ({openIpos.length})
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Active IPO subscription window
                    {openIpos.length > 1 ? "s" : ""}:
                  </p>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {openIpos.slice(0, 3).map((ipo) => {
                      const bidsCount = totalBidsByIpo.get(ipo.id) || 0
                      const lotCost = ipo.lotSize * ipo.issuePrice
                      return (
                        <Link
                          key={ipo.id}
                          href={`/ipos/${ipo.id}`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-primary/25 bg-background/90 px-2.5 py-1.5 text-xs transition-colors hover:border-primary hover:text-primary"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="block truncate font-medium text-foreground">
                              {ipo.companyName || ipo.name}
                            </span>
                            <span className="block truncate font-mono text-[10px] text-muted-foreground tabular-nums">
                              1L: {formatCurrency(lotCost)}
                              {ipo.closeDate
                                ? ` · Closes ${formatDate(ipo.closeDate)}`
                                : ""}
                            </span>
                          </div>
                          <Badge
                            variant={bidsCount > 0 ? "secondary" : "outline"}
                            className="shrink-0 font-mono text-[10px]"
                          >
                            {bidsCount > 0
                              ? `${bidsCount} bid${bidsCount === 1 ? "" : "s"}`
                              : "No bids"}
                          </Badge>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href={`/ipos/${openIpos[0].id}`} />}
                className="w-full rounded-lg bg-background/85"
              >
                Apply on {openIpos[0].companyName || openIpos[0].name}
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          )}

          {receivables.totalPendingReceivables > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                  <HandCoins className="size-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    Partner Payouts Pending
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Reconcile realized profits after listing sales
                  </p>
                  <p className="mt-2 font-mono text-lg font-bold text-warning-foreground tabular-nums">
                    {formatCurrency(receivables.totalPendingReceivables)}
                    <span className="ml-1.5 font-sans text-xs font-normal text-muted-foreground">
                      across {receivables.pendingAccountsCount} account
                      {receivables.pendingAccountsCount > 1 ? "s" : ""}
                    </span>
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/settlements" />}
                className="w-full rounded-lg"
              >
                Settle Receivables
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
