"use client"

import {
  ExternalLink,
  Check,
  Calendar,
  Building2,
  TrendingUp,
  TrendingDown,
  Download,
  FileSpreadsheet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { formatCurrency, formatIsoDate } from "@/lib/utils/ipo"
import { cn } from "@/lib/utils"
import type { ExternalIPO } from "@/lib/ipo/types"
import type { Ipo } from "@/types"

interface ImportIpoCardProps {
  ipo: ExternalIPO
  existing?: Ipo
  isImporting: boolean
  onImport: (ipo: ExternalIPO) => void
  onViewIpo?: (ipoId: string) => void
  onCloseDialog: () => void
}

function renderStatusBadge(ipo: ExternalIPO) {
  switch (ipo.status) {
    case "open":
      return (
        <Badge
          variant="default"
          className="gap-1.5 font-mono text-[10px] uppercase"
        >
          <span
            className="size-1.5 rounded-full bg-primary-foreground"
            aria-hidden="true"
          />
          Open Now
        </Badge>
      )
    case "upcoming":
      return (
        <Badge variant="info" className="font-mono text-[10px] uppercase">
          Upcoming
        </Badge>
      )
    case "closed":
      return (
        <Badge variant="outline" className="font-mono text-[10px] uppercase">
          Closed
        </Badge>
      )
    case "listed":
      return (
        <Badge variant="secondary" className="font-mono text-[10px] uppercase">
          Listed
        </Badge>
      )
    default:
      return null
  }
}

export function ImportIpoCard({
  ipo,
  existing,
  isImporting,
  onImport,
  onViewIpo,
  onCloseDialog,
}: ImportIpoCardProps) {
  const isImported = Boolean(existing)

  const effectiveMaxPrice =
    ipo.priceBandMax || ipo.issuePrice || ipo.priceBandMin || 0
  const minLotAmount = effectiveMaxPrice * (ipo.lotSize || 0)
  const listingGainPercent =
    ipo.listingPrice !== undefined && effectiveMaxPrice > 0
      ? ((ipo.listingPrice - effectiveMaxPrice) / effectiveMaxPrice) * 100
      : undefined

  const priceDisplay =
    ipo.priceBandMin && ipo.priceBandMax
      ? ipo.priceBandMin === ipo.priceBandMax
        ? formatCurrency(ipo.priceBandMin)
        : `${formatCurrency(ipo.priceBandMin)} – ${formatCurrency(ipo.priceBandMax)}`
      : ipo.issuePrice > 0
        ? formatCurrency(ipo.issuePrice)
        : ipo.priceBandMin
          ? `From ${formatCurrency(ipo.priceBandMin)}`
          : "Price TBA"

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between gap-3.5 rounded-xl border p-4 transition-[border-color,box-shadow] motion-reduce:transition-none",
        isImported
          ? "border-primary/35 bg-primary/4 hover:border-primary/55"
          : "border-border/80 bg-card hover:border-primary/45 hover:shadow-xs"
      )}
    >
      {/* Top Row: Identity & Action */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="font-heading text-sm font-semibold tracking-tight text-foreground sm:text-base">
              {ipo.name}
            </h4>
            {ipo.symbol && (
              <Badge
                variant="outline"
                className="font-mono text-[10px] uppercase"
              >
                {ipo.symbol}
              </Badge>
            )}
            <Badge
              variant={ipo.type === "mainboard" ? "default" : "warning"}
              className="font-mono text-[10px] uppercase"
            >
              {ipo.type === "mainboard" ? "Mainboard" : "SME"}
            </Badge>
            {renderStatusBadge(ipo)}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {ipo.companyName && ipo.companyName !== ipo.name && (
              <span className="truncate">{ipo.companyName}</span>
            )}
            {ipo.industry && (
              <span className="flex items-center gap-1">
                <Building2 className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{ipo.industry}</span>
              </span>
            )}
            {ipo.isin && (
              <span className="font-mono text-[11px] text-muted-foreground/80">
                ISIN: {ipo.isin}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
          {isImported ? (
            <div className="flex items-center gap-2">
              <Badge variant="success" className="h-8 gap-1 px-2.5 text-xs">
                <Check className="size-3.5" aria-hidden="true" />
                In Tracker
              </Badge>
              {existing && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg text-xs"
                  onClick={() => {
                    onCloseDialog()
                    if (onViewIpo) {
                      onViewIpo(existing.id)
                    }
                  }}
                >
                  Open
                  <ExternalLink data-icon="inline-end" />
                </Button>
              )}
            </div>
          ) : (
            <Button
              size="sm"
              className="h-8 rounded-lg text-xs font-semibold"
              onClick={() => onImport(ipo)}
              disabled={isImporting}
            >
              {isImporting ? (
                <>
                  <Spinner data-icon="inline-start" />
                  Importing…
                </>
              ) : (
                <>
                  <Download data-icon="inline-start" />
                  Import IPO
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Financial Metrics (4 Columns) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="flex flex-col gap-0.5 rounded-lg bg-muted/40 p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Price Band
          </span>
          <span className="font-mono text-xs font-semibold text-foreground tabular-nums sm:text-sm">
            {priceDisplay}
          </span>
        </div>

        <div className="flex flex-col gap-0.5 rounded-lg bg-muted/40 p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Min Lot (1 Lot)
          </span>
          <span className="font-mono text-xs text-foreground tabular-nums">
            {ipo.lotSize ? (
              <>
                <span className="font-semibold">{ipo.lotSize}</span> shares
                {minLotAmount > 0 && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {formatCurrency(minLotAmount)}
                  </span>
                )}
              </>
            ) : (
              "—"
            )}
          </span>
        </div>

        <div className="flex flex-col gap-0.5 rounded-lg bg-muted/40 p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Issue / Sub
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
              {ipo.issueSize ? `₹${ipo.issueSize} Cr` : "TBA"}
            </span>
            {ipo.totalSubscription && parseFloat(ipo.totalSubscription) > 0 && (
              <Badge
                variant="outline"
                className="border-primary/40 bg-primary/10 px-1.5 py-0 font-mono text-[10px] font-semibold text-primary tabular-nums"
              >
                {ipo.totalSubscription}x
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-0.5 rounded-lg bg-muted/40 p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Bidding Window
          </span>
          <span className="truncate font-mono text-xs text-foreground tabular-nums">
            {ipo.openDate ? formatIsoDate(ipo.openDate) : "TBA"}
            {" – "}
            {ipo.closeDate ? formatIsoDate(ipo.closeDate) : "TBA"}
          </span>
        </div>
      </div>

      {/* Meta Row */}
      {(ipo.allotmentDate ||
        ipo.listingDate ||
        ipo.registrarName ||
        (ipo.listingPrice !== undefined && ipo.listingPrice > 0) ||
        ipo.rhpUrl) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2.5 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {ipo.allotmentDate && (
              <span className="flex items-center gap-1">
                <Calendar className="size-3.5" aria-hidden="true" />
                <span>Allotment:</span>
                <span className="font-mono font-medium text-foreground">
                  {formatIsoDate(ipo.allotmentDate)}
                </span>
              </span>
            )}
            {ipo.listingDate && (
              <span className="flex items-center gap-1">
                <TrendingUp className="size-3.5" aria-hidden="true" />
                <span>Listing:</span>
                <span className="font-mono font-medium text-foreground">
                  {formatIsoDate(ipo.listingDate)}
                </span>
              </span>
            )}
            {ipo.registrarName && (
              <span className="hidden items-center gap-1 sm:inline-flex">
                <span>Registrar:</span>
                <span className="max-w-[160px] truncate font-medium text-foreground">
                  {ipo.registrarName}
                </span>
              </span>
            )}
            {ipo.rhpUrl && (
              <a
                href={ipo.rhpUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <FileSpreadsheet className="size-3.5" aria-hidden="true" />
                <span>RHP Prospectus</span>
              </a>
            )}
          </div>

          {ipo.listingPrice !== undefined && ipo.listingPrice > 0 && (
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-foreground tabular-nums">
              <span>Listed @ {formatCurrency(ipo.listingPrice)}</span>
              {listingGainPercent !== undefined && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5",
                    listingGainPercent >= 0
                      ? "text-success"
                      : "text-destructive"
                  )}
                >
                  {listingGainPercent >= 0 ? (
                    <TrendingUp className="size-3.5" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="size-3.5" aria-hidden="true" />
                  )}
                  ({listingGainPercent >= 0 ? "+" : ""}
                  {listingGainPercent.toFixed(1)}%)
                </span>
              )}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
