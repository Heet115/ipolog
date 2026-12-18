"use client"

import { useMemo } from "react"
import Link from "next/link"
import {
  MoreVertical,
  Edit2,
  Archive,
  ArchiveRestore,
  Trash2,
  Calendar,
  ExternalLink,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { IpoCard } from "@/components/ipo/ipo-card"
import { getIpoStatus, formatCurrency, formatDate } from "@/lib/utils/ipo"
import type { IpoMoneySummary } from "@/lib/calculations/financials"
import type { Ipo } from "@/types"

interface IpoTableViewProps {
  ipos: Ipo[]
  appCountMap: Map<string, number>
  ipoSummaryMap?: Map<string, IpoMoneySummary>
  onEdit: (ipo: Ipo) => void
  onToggleArchive: (ipo: Ipo) => void
  onDelete: (ipo: Ipo) => void
}

export function IpoTableView({
  ipos,
  appCountMap,
  ipoSummaryMap,
  onEdit,
  onToggleArchive,
  onDelete,
}: IpoTableViewProps) {
  const columns = useMemo<DataTableColumn<Ipo>[]>(
    () => [
      {
        id: "name",
        header: "IPO / Company",
        sortable: true,
        sortFn: (a, b) => a.name.localeCompare(b.name),
        cell: (ipo) => (
          <div className="flex max-w-[240px] min-w-0 flex-col gap-0.5">
            <Link
              href={`/ipos/${ipo.id}`}
              className="block truncate font-medium text-foreground hover:text-primary hover:underline"
              title={ipo.name}
            >
              {ipo.name}
            </Link>
            {(ipo.companyName || ipo.symbol || ipo.issueSize) && (
              <span
                className="truncate text-xs text-muted-foreground"
                title={ipo.companyName}
              >
                {[
                  ipo.symbol,
                  ipo.issueSize ? `₹${ipo.issueSize} Cr` : null,
                  ipo.companyName,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "type",
        header: "Type",
        align: "center",
        sortable: true,
        sortFn: (a, b) => a.type.localeCompare(b.type),
        cell: (ipo) => (
          <Badge
            variant={ipo.type === "sme" ? "default" : "secondary"}
            className="font-mono text-[10px] uppercase"
          >
            {ipo.type}
          </Badge>
        ),
      },
      {
        id: "price",
        header: "Price",
        align: "right",
        sortable: true,
        sortFn: (a, b) => a.issuePrice - b.issuePrice,
        cell: (ipo) => (
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {formatCurrency(ipo.issuePrice)}
          </span>
        ),
      },
      {
        id: "lot",
        header: "1-Lot Mandate",
        align: "right",
        sortable: true,
        sortFn: (a, b) => a.lotSize * a.issuePrice - b.lotSize * b.issuePrice,
        cell: (ipo) => (
          <div className="flex flex-col items-end gap-0.5">
            <span className="font-mono font-medium text-foreground tabular-nums">
              {formatCurrency(ipo.lotSize * ipo.issuePrice)}
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {ipo.lotSize} shares
            </span>
          </div>
        ),
      },
      {
        id: "dates",
        header: "Issue Dates",
        cell: (ipo) => {
          const { status } = getIpoStatus(ipo)
          const secondaryDate =
            status === "listed" && ipo.listingDate
              ? `Listed: ${formatDate(ipo.listingDate)}`
              : ipo.allotmentDate
                ? `Allot: ${formatDate(ipo.allotmentDate)}`
                : null

          return (
            <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {formatDate(ipo.openDate)} – {formatDate(ipo.closeDate)}
                </span>
              </div>
              {secondaryDate && (
                <span className="pl-5 font-mono text-[10px] text-muted-foreground/85">
                  {secondaryDate}
                </span>
              )}
            </div>
          )
        },
      },
      {
        id: "status",
        header: "Status",
        align: "center",
        cell: (ipo) => {
          const { label, variant } = getIpoStatus(ipo)
          return <Badge variant={variant}>{label}</Badge>
        },
      },
      {
        id: "apps",
        header: "Bids & Capital",
        align: "right",
        sortable: true,
        sortFn: (a, b) =>
          (appCountMap.get(a.id) || 0) - (appCountMap.get(b.id) || 0),
        cell: (ipo) => {
          const count = appCountMap.get(ipo.id) || 0
          const summary = ipoSummaryMap?.get(ipo.id)
          const activeFund =
            (summary?.blockedAmount || 0) + (summary?.investedAmount || 0)

          return (
            <div className="flex flex-col items-end gap-0.5">
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {count} {count === 1 ? "app" : "apps"}
                {summary && summary.totalLotsApplied > 0
                  ? ` (${summary.totalLotsApplied}L)`
                  : ""}
              </span>
              {summary && summary.applicationsCount > 0 && (
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {activeFund > 0
                    ? formatCurrency(activeFund)
                    : formatCurrency(summary.totalApplied)}
                </span>
              )}
            </div>
          )
        },
      },
      {
        id: "cmp",
        header: "Market / Gain",
        align: "right",
        cell: (ipo) => {
          const cmp = ipo.currentPrice || ipo.listingPrice
          if (!cmp) {
            return <span className="text-xs text-muted-foreground">—</span>
          }
          const priceLabel = ipo.currentPrice ? "CMP" : "List"
          const gainPct =
            ipo.issuePrice > 0
              ? ((cmp - ipo.issuePrice) / ipo.issuePrice) * 100
              : null
          const isPos = gainPct !== null && gainPct >= 0
          return (
            <div className="flex flex-col items-end gap-0.5 font-mono tabular-nums">
              <span className="font-semibold text-foreground">
                <span className="mr-1 font-sans text-[10px] font-normal text-muted-foreground">
                  {priceLabel}:
                </span>
                {formatCurrency(cmp)}
              </span>
              {gainPct !== null && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    isPos ? "text-success" : "text-destructive"
                  }`}
                >
                  {isPos ? (
                    <TrendingUp className="size-3" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="size-3" aria-hidden="true" />
                  )}
                  {isPos ? "+" : ""}
                  {gainPct.toFixed(1)}%
                </span>
              )}
            </div>
          )
        },
      },
      {
        id: "actions",
        header: "",
        align: "right",
        cell: (ipo) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground hover:text-foreground"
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
                <DropdownMenuItem onClick={() => onEdit(ipo)}>
                  <Edit2 data-icon="inline-start" />
                  Edit IPO
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleArchive(ipo)}>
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
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onDelete(ipo)}
                >
                  <Trash2 data-icon="inline-start" />
                  Delete IPO
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [appCountMap, ipoSummaryMap, onEdit, onToggleArchive, onDelete]
  )

  return (
    <DataTable
      data={ipos}
      columns={columns}
      keyExtractor={(ipo) => ipo.id}
      pageSize={12}
      bordered={true}
      renderMobileCard={(ipo) => (
        <IpoCard
          ipo={ipo}
          appCount={appCountMap.get(ipo.id) || 0}
          summary={ipoSummaryMap?.get(ipo.id)}
          onEdit={() => onEdit(ipo)}
          onToggleArchive={() => onToggleArchive(ipo)}
          onDelete={() => onDelete(ipo)}
        />
      )}
    />
  )
}
