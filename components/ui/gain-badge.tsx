"use client"

import * as React from "react"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { formatCurrency } from "@/lib/utils/ipo"
import { cn } from "@/lib/utils"

interface GainSharedProps {
  value: number
  percentage?: number | null
  showSign?: boolean
  showZeroIcon?: boolean
  className?: string
  iconClassName?: string
}

/**
 * Color-blind-safe gain/loss badge pairing directional icon + explicit sign + semantic color.
 */
export function GainBadge({
  value,
  percentage,
  showSign = true,
  showZeroIcon = true,
  className,
  iconClassName,
}: GainSharedProps) {
  const isPositive = value > 0
  const isNegative = value < 0
  const absFormatted = formatCurrency(Math.abs(value))
  const sign = showSign
    ? isPositive
      ? "+"
      : isNegative
        ? "-"
        : ""
    : isNegative
      ? "-"
      : ""

  const pctFormatted =
    percentage !== null &&
    percentage !== undefined &&
    Number.isFinite(percentage)
      ? ` (${percentage > 0 ? "+" : ""}${percentage.toFixed(1)}%)`
      : ""

  const Icon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-xs font-medium tabular-nums",
        isPositive && "border-success/25 bg-success/10 text-success",
        isNegative &&
          "border-destructive/25 bg-destructive/10 text-destructive",
        !isPositive &&
          !isNegative &&
          "border-border bg-muted/60 text-muted-foreground",
        className
      )}
    >
      {(isPositive || isNegative || showZeroIcon) && (
        <Icon
          className={cn("size-3 shrink-0", iconClassName)}
          aria-hidden="true"
        />
      )}
      <span>
        {sign}
        {absFormatted}
        {pctFormatted}
      </span>
    </span>
  )
}

/**
 * Color-blind-safe inline gain/loss text for dense table cells and summaries.
 */
export function GainText({
  value,
  percentage,
  showSign = true,
  showZeroIcon = false,
  className,
  iconClassName,
}: GainSharedProps) {
  const isPositive = value > 0
  const isNegative = value < 0
  const absFormatted = formatCurrency(Math.abs(value))
  const sign = showSign
    ? isPositive
      ? "+"
      : isNegative
        ? "-"
        : ""
    : isNegative
      ? "-"
      : ""

  const pctFormatted =
    percentage !== null &&
    percentage !== undefined &&
    Number.isFinite(percentage)
      ? ` (${percentage > 0 ? "+" : ""}${percentage.toFixed(1)}%)`
      : ""

  const Icon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono tabular-nums",
        isPositive && "text-success",
        isNegative && "text-destructive",
        !isPositive && !isNegative && "text-muted-foreground",
        className
      )}
    >
      {(isPositive || isNegative || showZeroIcon) && (
        <Icon
          className={cn("size-3.5 shrink-0", iconClassName)}
          aria-hidden="true"
        />
      )}
      <span>
        {sign}
        {absFormatted}
        {pctFormatted}
      </span>
    </span>
  )
}
