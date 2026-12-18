"use client"

import Link from "next/link"
import {
  MoreVertical,
  Edit2,
  Archive,
  ArchiveRestore,
  Trash2,
  Calendar,
  ExternalLink,
  Layers,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getIpoStatus, formatCurrency, formatDate } from "@/lib/utils/ipo"
import { cn } from "@/lib/utils"
import type { IpoMoneySummary } from "@/lib/calculations/financials"
import type { Ipo } from "@/types"

export interface IpoCardProps {
  ipo: Ipo
  appCount: number
  summary?: IpoMoneySummary
  onEdit: () => void
  onToggleArchive: () => void
  onDelete: () => void
}

export function IpoCard({
  ipo,
  appCount,
  summary,
  onEdit,
  onToggleArchive,
  onDelete,
}: IpoCardProps) {
  const { status, label, variant } = getIpoStatus(ipo)
  const lotAmount = ipo.lotSize * ipo.issuePrice

  const hasCmp = Boolean(ipo.currentPrice || ipo.listingPrice)
  const cmp = ipo.currentPrice || ipo.listingPrice || 0
  const gainPerShare = cmp - ipo.issuePrice
  const gainPercent =
    ipo.issuePrice > 0 ? (gainPerShare / ipo.issuePrice) * 100 : 0
  const gainPerLot = gainPerShare * ipo.lotSize
  const isGain = gainPercent >= 0

  const milestoneText =
    status === "listed" && ipo.listingDate
      ? `Listed ${formatDate(ipo.listingDate)}`
      : (status === "closed" || status === "allotment_pending") &&
          ipo.allotmentDate
        ? `Allots ${formatDate(ipo.allotmentDate)}`
        : `${formatDate(ipo.openDate)} – ${formatDate(ipo.closeDate)}`

  return (
    <Card
      className={cn(
        "relative flex min-w-0 flex-col justify-between rounded-xl border border-border/80 shadow-xs transition-[border-color,box-shadow] hover:border-primary/45 hover:shadow-sm motion-reduce:transition-none",
        ipo.archived ? "bg-muted/20 opacity-65" : "bg-card"
      )}
    >
      <CardContent className="flex flex-col gap-4 p-5">
        {/* Top Row: Badges & Menu */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <Badge variant={variant}>{label}</Badge>
            <Badge
              variant={ipo.type === "sme" ? "default" : "secondary"}
              className="font-mono text-[10px] uppercase"
            >
              {ipo.type}
            </Badge>
            {ipo.symbol && (
              <Badge
                variant="outline"
                className="font-mono text-[10px] uppercase"
              >
                {ipo.symbol}
              </Badge>
            )}
            {appCount > 0 && (
              <Badge variant="outline" className="gap-1 text-[11px]">
                <Layers className="size-3" aria-hidden="true" />
                {appCount} {appCount === 1 ? "App" : "Apps"}
              </Badge>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="-mt-1.5 -mr-1.5 text-muted-foreground hover:text-foreground"
                />
              }
            >
              <MoreVertical className="size-4" aria-hidden="true" />
              <span className="sr-only">IPO actions</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuItem render={<Link href={`/ipos/${ipo.id}`} />}>
                  <ExternalLink data-icon="inline-start" />
                  View Workspace
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEdit}>
                  <Edit2 data-icon="inline-start" />
                  Edit IPO
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onToggleArchive}>
                  {ipo.archived ? (
                    <>
                      <ArchiveRestore data-icon="inline-start" />
                      Restore IPO
                    </>
                  ) : (
                    <>
                      <Archive data-icon="inline-start" />
                      Archive IPO
                    </>
                  )}
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  <Trash2 data-icon="inline-start" />
                  Delete IPO
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Title & Company Name */}
        <div className="flex flex-col gap-0.5">
          <Link
            href={`/ipos/${ipo.id}`}
            className="group flex items-center gap-1.5"
          >
            <h3 className="truncate font-heading text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary group-hover:underline">
              {ipo.name}
            </h3>
          </Link>
          {(ipo.companyName || ipo.issueSize) && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
              {ipo.companyName && <p className="truncate">{ipo.companyName}</p>}
              {ipo.issueSize && ipo.issueSize > 0 && (
                <span className="shrink-0 font-mono text-[11px] tabular-nums">
                  {ipo.companyName ? "· " : ""}₹{ipo.issueSize} Cr issue
                </span>
              )}
            </div>
          )}
        </div>

        {/* Issue Metrics Strip */}
        <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/35 p-3 text-xs">
          <div>
            <span className="block text-[11px] text-muted-foreground">
              Issue Price
            </span>
            <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {formatCurrency(ipo.issuePrice)}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-muted-foreground">
              1 Lot ({ipo.lotSize} shares)
            </span>
            <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {formatCurrency(lotAmount)}
            </span>
          </div>
        </div>

        {/* Your Deployment Summary for this IPO */}
        {summary && summary.applicationsCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2 text-xs">
            <span className="font-mono text-muted-foreground tabular-nums">
              {summary.totalLotsApplied}L bid ·{" "}
              {summary.allottedCount + summary.soldCount > 0
                ? `${summary.allottedCount + summary.soldCount} allotted`
                : `${summary.pendingCount} pending`}
            </span>
            <span className="font-mono font-semibold text-foreground tabular-nums">
              {summary.blockedAmount > 0
                ? `${formatCurrency(summary.blockedAmount)} blocked`
                : summary.investedAmount > 0
                  ? `${formatCurrency(summary.investedAmount)} allotted`
                  : `${formatCurrency(summary.totalApplied)} applied`}
            </span>
          </div>
        )}

        {/* Market / Listing Gain Strip (color-blind-safe) */}
        {hasCmp && (
          <div className="flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-xs">
            <div className="flex items-center gap-1.5">
              {isGain ? (
                <TrendingUp
                  className="size-3.5 text-success"
                  aria-hidden="true"
                />
              ) : (
                <TrendingDown
                  className="size-3.5 text-destructive"
                  aria-hidden="true"
                />
              )}
              <span className="text-muted-foreground">
                {ipo.currentPrice ? "CMP" : "Listing"}:
              </span>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {formatCurrency(cmp)}
              </span>
            </div>
            <div className="text-right font-mono tabular-nums">
              <span
                className={cn(
                  "text-xs font-semibold",
                  isGain ? "text-success" : "text-destructive"
                )}
              >
                {isGain ? "+" : ""}
                {gainPercent.toFixed(1)}%
              </span>
              <span className="block text-[11px] text-muted-foreground">
                ({gainPerLot >= 0 ? "+" : ""}
                {formatCurrency(gainPerLot)}/lot)
              </span>
            </div>
          </div>
        )}

        {/* Footer Dates & Workspace CTA */}
        <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
          <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{milestoneText}</span>
          </div>

          <Button
            size="sm"
            variant="outline"
            className="h-8 rounded-lg text-xs font-medium"
            nativeButton={false}
            render={<Link href={`/ipos/${ipo.id}`} />}
          >
            Workspace
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
