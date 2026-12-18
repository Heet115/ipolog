"use client"

import * as React from "react"
import { motion, useInView } from "motion/react"
import {
  blur,
  ReducedMotionConfig,
  spring,
  transition as motionTransition,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import { TrendingUp } from "@/components/animate-ui/icons/trending-up"
import { cn } from "@/lib/utils"

interface LoadingScreenProps {
  message?: string
  variant?: "workspace" | "card"
  className?: string
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange)
  return () => document.removeEventListener("visibilitychange", onChange)
}

function usePageVisible() {
  return React.useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== "hidden",
    () => true
  )
}

/**
 * Minimal, reduced-motion & visibility-aware loading splash for app boot
 * and auth session verification.
 */
export function LoadingScreen({
  message = "Loading your workspace…",
  variant = "workspace",
  className,
}: LoadingScreenProps) {
  return (
    <ReducedMotionConfig remount>
      <LoadingScreenInner
        message={message}
        variant={variant}
        className={className}
      />
    </ReducedMotionConfig>
  )
}

function LoadingScreenInner({
  message,
  variant,
  className,
}: Required<Pick<LoadingScreenProps, "message" | "variant">> & {
  className?: string
}) {
  const reduce = useShouldReduceMotion()
  const pageVisible = usePageVisible()
  const trackRef = React.useRef<HTMLDivElement>(null)
  const inView = useInView(trackRef)

  const revealTransition = useTempoTransition(motionTransition.reveal)
  const entranceTransition = useTempoTransition(spring.entrance)
  const sweepTransition = useTempoTransition({
    duration: 1.35,
    ease: "easeInOut" as const,
    repeat: Infinity,
    repeatDelay: 0.12,
  })
  const pulseTransition = useTempoTransition({
    duration: 1.8,
    ease: "easeInOut" as const,
    repeat: Infinity,
  })

  const shouldAnimateLoop = pageVisible && inView

  const core = (
    <motion.div
      initial={{
        opacity: 0,
        filter: blur.surface,
        transform: reduce ? "none" : "translateY(8px) scale(0.985)",
      }}
      animate={{
        opacity: 1,
        filter: "blur(0px)",
        transform: "translateY(0px) scale(1)",
      }}
      transition={{
        opacity: revealTransition,
        filter: revealTransition,
        transform: entranceTransition,
      }}
      className="relative z-10 flex flex-col items-center gap-4 text-center"
    >
      <div className="rounded-[20px] border border-primary/15 bg-primary/5 p-1.5 shadow-2xs">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-md shadow-primary/20">
          <TrendingUp
            animateOnView
            size={24}
            className="size-6"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <span className="font-heading text-base font-bold tracking-tight text-foreground">
          IPOLOG
        </span>

        <div
          ref={trackRef}
          aria-hidden="true"
          className="h-1 w-32 overflow-hidden rounded-full bg-muted"
        >
          {reduce ? (
            <motion.div
              className="h-full w-full rounded-full bg-primary/65"
              animate={
                shouldAnimateLoop
                  ? { opacity: [0.4, 0.85, 0.4] }
                  : { opacity: 0.65 }
              }
              transition={shouldAnimateLoop ? pulseTransition : { duration: 0 }}
            />
          ) : (
            <motion.div
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-primary/60 via-primary to-primary/60"
              initial={{ transform: "translateX(-100%)" }}
              animate={
                shouldAnimateLoop
                  ? { transform: ["translateX(-100%)", "translateX(220%)"] }
                  : { transform: "translateX(50%)" }
              }
              transition={shouldAnimateLoop ? sweepTransition : { duration: 0 }}
            />
          )}
        </div>

        <p className="text-xs font-medium text-muted-foreground">{message}</p>
      </div>
    </motion.div>
  )

  if (variant === "card") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "flex min-h-[380px] w-full flex-col items-center justify-center rounded-2xl border border-border/80 bg-card p-8 shadow-lg",
          className
        )}
      >
        {core}
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-background px-4 py-10",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-36 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px] dark:bg-primary/15" />
        <div className="absolute right-0 -bottom-40 h-80 w-80 rounded-full bg-success/8 blur-[110px]" />
      </div>
      {core}
    </div>
  )
}
