"use client"

import * as React from "react"
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number"
import { animate, useReducedMotion } from "motion/react"
import { formatCurrency } from "@/lib/utils/ipo"
import { cn } from "@/lib/utils"

interface AnimatedCountProps {
  value: number
  decimalPlaces?: number
  className?: string
  suffix?: string
}

/**
 * Animated numeric count using @animate-ui/react's SlidingNumber with tabular numerals.
 */
export function AnimatedCount({
  value,
  decimalPlaces = 0,
  className,
  suffix,
}: AnimatedCountProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-mono tabular-nums",
        className
      )}
    >
      <SlidingNumber
        number={Number.isFinite(value) ? value : 0}
        decimalPlaces={decimalPlaces}
        thousandSeparator=","
        initiallyStable
      />
      {suffix && <span>{suffix}</span>}
    </span>
  )
}

interface AnimatedCurrencyProps {
  value: number
  showSign?: boolean
  className?: string
}

/**
 * Smoothly animates Indian Rupee (en-IN) currency values on mount/update while
 * preserving native 2-2-3 lakh/crore comma grouping and reduced-motion preferences.
 */
export function AnimatedCurrency({
  value,
  showSign = false,
  className,
}: AnimatedCurrencyProps) {
  const safeValue = Number.isFinite(value) ? value : 0
  const shouldReduceMotion = useReducedMotion()
  const [displayValue, setDisplayValue] = React.useState(safeValue)
  const prevRef = React.useRef(safeValue)

  React.useEffect(() => {
    const from = prevRef.current
    prevRef.current = safeValue

    if (shouldReduceMotion || from === safeValue) {
      setDisplayValue(safeValue)
      return
    }

    const controls = animate(from, safeValue, {
      duration: 0.36,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(latest) {
        setDisplayValue(Math.round(latest))
      },
      onComplete() {
        setDisplayValue(safeValue)
      },
    })

    return () => controls.stop()
  }, [safeValue, shouldReduceMotion])

  const sign = showSign && displayValue > 0 ? "+" : displayValue < 0 ? "-" : ""
  const formatted = formatCurrency(Math.abs(displayValue))

  return (
    <span
      className={cn("font-mono tabular-nums", className)}
      aria-label={`${sign}${formatCurrency(Math.abs(safeValue))}`}
    >
      {sign}
      {formatted}
    </span>
  )
}
