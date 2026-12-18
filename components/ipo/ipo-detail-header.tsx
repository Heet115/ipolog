"use client"

import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  Edit2,
  Archive,
  ArchiveRestore,
  Trash2,
  RefreshCw,
  Check,
  BadgeIndianRupeeIcon,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Timestamp } from "firebase/firestore"
import {
  formatCurrency,
  formatDate,
  formatSyncFreshness,
  getIpoStatus,
} from "@/lib/utils/ipo"
import { cn } from "@/lib/utils"
import type { Ipo } from "@/types"

interface TimelineStep {
  label: string
  date?: Timestamp | null
  done: boolean
}

interface IpoDetailHeaderProps {
  ipo: Ipo
  statusInfo: ReturnType<typeof getIpoStatus>
  minAmount: number
  timelineSteps: TimelineStep[]
  syncing: boolean
  onRefreshData: () => void
  onOpenPriceDialog: () => void
  onOpenEditDialog: () => void
  onToggleArchive: () => void
  onOpenDeleteDialog: () => void
}

export function IpoDetailHeader({
  ipo,
  statusInfo,
  minAmount,
  timelineSteps,
  syncing,
  onRefreshData,
  onOpenPriceDialog,
  onOpenEditDialog,
  onToggleArchive,
  onOpenDeleteDialog,
}: IpoDetailHeaderProps) {
  const listingPct =
    ipo.listingPrice != null && ipo.listingPrice > 0 && ipo.issuePrice > 0
      ? ((ipo.listingPrice - ipo.issuePrice) / ipo.issuePrice) * 100
      : null

  const cmpPct =
    ipo.currentPrice != null && ipo.currentPrice > 0 && ipo.issuePrice > 0
      ? ((ipo.currentPrice - ipo.issuePrice) / ipo.issuePrice) * 100
      : null

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Top Breadcrumb & Quick Actions Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/ipos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to IPOs
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {Boolean(ipo.externalId) && !ipo.archived && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefreshData}
              disabled={syncing}
              className="h-8 rounded-lg text-xs"
            >
              <RefreshCw
                className={cn(
                  "size-3.5",
                  syncing && "animate-spin motion-reduce:animate-none"
                )}
                data-icon="inline-start"
                aria-hidden="true"
              />
              {syncing ? "Syncing…" : "Refresh Data"}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenPriceDialog}
            className="h-8 rounded-lg text-xs"
          >
            <BadgeIndianRupeeIcon data-icon="inline-start" />
            Market Prices
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenEditDialog}
            className="h-8 rounded-lg text-xs"
          >
            <Edit2 data-icon="inline-start" />
            Edit IPO
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleArchive}
            className="h-8 rounded-lg text-xs"
          >
            {ipo.archived ? (
              <>
                <ArchiveRestore data-icon="inline-start" />
                Restore
              </>
            ) : (
              <>
                <Archive data-icon="inline-start" />
                Archive
              </>
            )}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={onOpenDeleteDialog}
            className="h-8 rounded-lg text-xs"
          >
            <Trash2 data-icon="inline-start" />
            Delete
          </Button>
        </div>
      </div>

      {/* Main IPO Hero Card */}
      <Card className="min-w-0 rounded-2xl border border-border/80 bg-card shadow-xs">
        <CardContent className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {ipo.name}
                </h1>
                <Badge
                  variant={ipo.type === "sme" ? "secondary" : "outline"}
                  className="font-mono text-[10px] uppercase"
                >
                  {ipo.type}
                </Badge>
                <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                {ipo.symbol && (
                  <Badge
                    variant="outline"
                    className="font-mono text-[10px] uppercase"
                  >
                    {ipo.symbol}
                  </Badge>
                )}
                {ipo.provider && (
                  <Badge
                    variant="outline"
                    className="border-primary/40 bg-primary/5 font-mono text-[10px] text-primary uppercase"
                  >
                    {ipo.provider}
                  </Badge>
                )}
                {ipo.archived && <Badge variant="secondary">Archived</Badge>}
              </div>

              {ipo.companyName && (
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {ipo.companyName}
                  {ipo.lastSyncedAt && (
                    <span
                      className="ml-2 font-mono text-xs text-muted-foreground/80"
                      title={`Last synced: ${formatDate(ipo.lastSyncedAt)}`}
                    >
                      · Auto-refreshed ({formatSyncFreshness(ipo.lastSyncedAt)})
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Price Highlights */}
            <div className="flex flex-wrap items-center gap-5 sm:text-right">
              <div>
                <span className="block text-[11px] font-medium text-muted-foreground uppercase">
                  Issue Price
                </span>
                <span className="font-mono text-xl font-bold text-foreground tabular-nums">
                  {formatCurrency(ipo.issuePrice)}
                </span>
                <span className="block font-mono text-xs text-muted-foreground tabular-nums">
                  {ipo.lotSize} sh / lot
                </span>
              </div>

              {ipo.listingPrice != null && ipo.listingPrice > 0 && (
                <div className="border-l border-border/60 pl-5">
                  <span className="block text-[11px] font-medium text-muted-foreground uppercase">
                    Listing Price
                  </span>
                  <span
                    className={cn(
                      "font-mono text-xl font-bold tabular-nums",
                      (listingPct ?? 0) >= 0
                        ? "text-success"
                        : "text-destructive"
                    )}
                  >
                    {formatCurrency(ipo.listingPrice)}
                  </span>
                  {listingPct !== null && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums sm:justify-end",
                        listingPct >= 0 ? "text-success" : "text-destructive"
                      )}
                    >
                      {listingPct >= 0 ? (
                        <TrendingUp className="size-3" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="size-3" aria-hidden="true" />
                      )}
                      {listingPct >= 0 ? "+" : ""}
                      {listingPct.toFixed(1)}%
                    </span>
                  )}
                </div>
              )}

              {ipo.currentPrice != null && ipo.currentPrice > 0 && (
                <div className="border-l border-border/60 pl-5">
                  <span className="block text-[11px] font-medium text-muted-foreground uppercase">
                    Current (CMP)
                  </span>
                  <span className="font-mono text-xl font-bold text-foreground tabular-nums">
                    {formatCurrency(ipo.currentPrice)}
                  </span>
                  {cmpPct !== null && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums sm:justify-end",
                        cmpPct >= 0 ? "text-success" : "text-destructive"
                      )}
                    >
                      {cmpPct >= 0 ? (
                        <TrendingUp className="size-3" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="size-3" aria-hidden="true" />
                      )}
                      {cmpPct >= 0 ? "+" : ""}
                      {cmpPct.toFixed(1)}% vs issue
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4 text-xs sm:grid-cols-4 lg:grid-cols-6">
            <div>
              <span className="block text-[11px] text-muted-foreground">
                Lot Size
              </span>
              <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {ipo.lotSize} shares
              </span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">
                1 Lot Mandate
              </span>
              <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {formatCurrency(minAmount)}
              </span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">
                Price Band
              </span>
              <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {ipo.priceBandMin && ipo.priceBandMax
                  ? `₹${ipo.priceBandMin} – ₹${ipo.priceBandMax}`
                  : "Fixed Price"}
              </span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">
                Category
              </span>
              <span className="text-sm font-semibold text-foreground">
                {ipo.type === "mainboard" ? "Mainboard Issue" : "SME Issue"}
              </span>
            </div>

            {ipo.issueSize && ipo.issueSize > 0 && (
              <div>
                <span className="block text-[11px] text-muted-foreground">
                  Issue Size
                </span>
                <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                  ₹{ipo.issueSize} Cr
                </span>
              </div>
            )}

            {ipo.isin && (
              <div>
                <span className="block text-[11px] text-muted-foreground">
                  ISIN
                </span>
                <span className="block truncate font-mono text-xs font-semibold text-foreground">
                  {ipo.isin}
                </span>
              </div>
            )}
          </div>

          {/* Timeline Milestones */}
          {(ipo.openDate ||
            ipo.closeDate ||
            ipo.allotmentDate ||
            ipo.listingDate) && (
            <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
              <span className="mb-2.5 block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Timeline &amp; Milestones
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                {timelineSteps.map((step) => (
                  <div key={step.label} className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      {step.done ? (
                        <Check
                          className="size-3.5 shrink-0 text-success"
                          aria-hidden="true"
                        />
                      ) : (
                        <Calendar
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{step.label}</span>
                    </div>
                    <span className="pl-5 font-mono text-xs font-semibold text-foreground tabular-nums">
                      {formatDate(step.date)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ipo.notes && (
            <p className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-2.5 text-xs text-muted-foreground">
              <strong className="font-semibold text-foreground">Notes: </strong>
              {ipo.notes}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
