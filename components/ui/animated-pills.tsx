"use client"

import * as React from "react"
import { motion } from "motion/react"
import {
  Highlight,
  HighlightItem,
} from "@animate-ui/react/primitives/effects/highlight"
import {
  motionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import { cn } from "@/lib/utils"

export interface AnimatedPillItem<T extends string> {
  id: T
  label: React.ReactNode
  count?: number
  dotClass?: string
  icon?: React.ComponentType<{ className?: string }>
}

interface AnimatedPillTabsProps<T extends string> {
  items: ReadonlyArray<AnimatedPillItem<T>>
  value: T
  onValueChange: (value: T) => void
  ariaLabel: string
  variant?: "solid" | "soft"
  className?: string
  pillClassName?: string
}

/**
 * Scrollable horizontal pill filter bar powered by @animate-ui/react Highlight
 * with gliding spring pill indicator, optional status dot/count, and reduced-motion support.
 */
export function AnimatedPillTabs<T extends string>({
  items,
  value,
  onValueChange,
  ariaLabel,
  variant = "solid",
  className,
  pillClassName,
}: AnimatedPillTabsProps<T>) {
  const reduceMotion = useShouldReduceMotion()
  const selectionTransition = useTempoTransition(motionTokens.spring.selection)
  const pressTransition = useTempoTransition(motionTokens.spring.press)

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1",
        className
      )}
    >
      <Highlight
        mode="children"
        controlledItems
        value={value}
        click={false}
        transition={selectionTransition}
        className={cn(
          "inset-0 rounded-full",
          variant === "solid"
            ? "bg-primary shadow-sm shadow-primary/20"
            : "border border-primary/40 bg-primary/12 dark:bg-primary/18",
          pillClassName
        )}
      >
        {items.map((item) => {
          const active = value === item.id
          const Icon = item.icon

          return (
            <HighlightItem
              key={item.id}
              value={item.id}
              className="shrink-0 rounded-full"
            >
              <motion.button
                type="button"
                aria-pressed={active}
                onClick={() => onValueChange(item.id)}
                initial={reduceMotion ? undefined : { transform: "scale(1)" }}
                whileTap={
                  reduceMotion ? undefined : { transform: "scale(0.96)" }
                }
                transition={pressTransition}
                className={cn(
                  "relative z-10 inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-hidden motion-reduce:transition-none",
                  active
                    ? variant === "solid"
                      ? "border-transparent font-semibold text-primary-foreground"
                      : "border-transparent font-semibold text-primary"
                    : "border-border bg-card font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                {item.dotClass && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      active && variant === "solid"
                        ? "bg-primary-foreground"
                        : item.dotClass
                    )}
                  />
                )}
                {Icon && (
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums",
                      active
                        ? variant === "solid"
                          ? "bg-primary-foreground/20 font-semibold text-primary-foreground"
                          : "bg-primary/15 font-semibold text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </motion.button>
            </HighlightItem>
          )
        })}
      </Highlight>
    </div>
  )
}

export interface SegmentedOption<T extends string> {
  value: T
  label: React.ReactNode
  ariaLabel?: string
  title?: string
}

interface AnimatedSegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>
  value: T
  onValueChange: (value: T) => void
  ariaLabel: string
  className?: string
  itemClassName?: string
}

/**
 * Compact gliding segmented control built on @animate-ui/react Highlight
 * for Grid/Table view toggles, row density toggles, and compact filters.
 */
export function AnimatedSegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  ariaLabel,
  className,
  itemClassName,
}: AnimatedSegmentedControlProps<T>) {
  const reduceMotion = useShouldReduceMotion()
  const highlightTransition = useTempoTransition(motionTokens.spring.highlight)
  const pressTransition = useTempoTransition(motionTokens.spring.press)

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-9 shrink-0 items-center rounded-lg border border-border/85 bg-muted/45 p-0.5",
        className
      )}
    >
      <Highlight
        mode="children"
        controlledItems
        value={value}
        click={false}
        transition={highlightTransition}
        className="inset-0 rounded-md bg-card shadow-xs ring-1 ring-border/50"
      >
        {options.map((opt) => {
          const active = value === opt.value

          return (
            <HighlightItem
              key={opt.value}
              value={opt.value}
              className="flex h-full items-center"
            >
              <motion.button
                type="button"
                aria-pressed={active}
                aria-label={opt.ariaLabel}
                title={opt.title}
                onClick={() => onValueChange(opt.value)}
                initial={reduceMotion ? undefined : { transform: "scale(1)" }}
                whileTap={
                  reduceMotion ? undefined : { transform: "scale(0.95)" }
                }
                transition={pressTransition}
                className={cn(
                  "relative z-10 inline-flex h-full items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-hidden motion-reduce:transition-none",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                  itemClassName
                )}
              >
                {opt.label}
              </motion.button>
            </HighlightItem>
          )
        })}
      </Highlight>
    </div>
  )
}
