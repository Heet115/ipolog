"use client"

import * as React from "react"
import { AnimatePresence, motion, useAnimate } from "motion/react"
import {
  blur,
  ReducedMotionConfig,
  scale,
  shift,
  spring,
  transition as motionTransition,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import { Effect } from "@animate-ui/react/primitives/effects/effect"
import { AutoHeight } from "@animate-ui/react/primitives/effects/auto-height"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card } from "@/components/ui/card"
import { LoadingScreen } from "@/components/shared/loading-screen"
import { cn } from "@/lib/utils"

/**
 * Calm atmospheric radial wash for auth screens. Fades in once on mount and
 * rests still (no idle background loops) so the screen stays minimal.
 */
export function AuthAmbientBackdrop({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ReducedMotionConfig remount>
      <AuthAmbientBackdropInner>{children}</AuthAmbientBackdropInner>
    </ReducedMotionConfig>
  )
}

function AuthAmbientBackdropInner({ children }: { children: React.ReactNode }) {
  const overlayTransition = useTempoTransition(motionTransition.overlay)

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={overlayTransition}
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {children}
    </motion.div>
  )
}

/**
 * Gentle entrance for the subtle footer tagline beneath auth cards.
 */
export function AuthFooterFade({ children }: { children: React.ReactNode }) {
  return (
    <Effect
      fade={{ initialOpacity: 0, opacity: 1 }}
      slide={{ direction: "up", offset: 8 }}
      delay={120}
    >
      {children}
    </Effect>
  )
}

/**
 * Smoothly bridges the initial auth session check spinner and the auth card
 * without an abrupt layout snap once Firebase resolves auth state.
 */
export function AuthScreenGate({
  loading,
  children,
}: {
  loading: boolean
  children: React.ReactNode
}) {
  return (
    <ReducedMotionConfig>
      <AuthScreenGateInner loading={loading}>{children}</AuthScreenGateInner>
    </ReducedMotionConfig>
  )
}

function AuthScreenGateInner({
  loading,
  children,
}: {
  loading: boolean
  children: React.ReactNode
}) {
  const swapTransition = useTempoTransition(motionTransition.swap)

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {loading ? (
        <motion.div
          key="auth-loading"
          initial={{ opacity: 0, filter: blur.icon }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: blur.icon, transition: swapTransition }}
          transition={swapTransition}
          className="w-full"
        >
          <LoadingScreen variant="card" message="Verifying session…" />
        </motion.div>
      ) : (
        <div key="auth-ready" className="w-full">
          {children}
        </div>
      )}
    </AnimatePresence>
  )
}

/**
 * Calm card entrance on mount (opacity, light surface blur, short upward
 * settle) with transform neutralized under reduced motion.
 */
export function AuthCard({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <ReducedMotionConfig remount>
      <AuthCardInner className={className}>{children}</AuthCardInner>
    </ReducedMotionConfig>
  )
}

function AuthCardInner({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const reduce = useShouldReduceMotion()
  const revealTransition = useTempoTransition(motionTransition.reveal)
  const entranceTransition = useTempoTransition(spring.entrance)

  return (
    <motion.div
      initial={{
        opacity: 0,
        filter: blur.surface,
        transform: reduce ? "none" : "translateY(12px) scale(0.985)",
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
      className="w-full"
    >
      <Card
        className={cn(
          "w-full rounded-2xl border-border/80 shadow-lg",
          className
        )}
      >
        {children}
      </Card>
    </motion.div>
  )
}

/**
 * Subtle icon-badge entrance inside auth card headers.
 */
export function AuthBadgeEntrance({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <ReducedMotionConfig remount>
      <AuthBadgeEntranceInner className={className}>
        {children}
      </AuthBadgeEntranceInner>
    </ReducedMotionConfig>
  )
}

function AuthBadgeEntranceInner({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const reduce = useShouldReduceMotion()
  const popTransition = useTempoTransition({ ...spring.pop, delay: 0.05 })
  const revealTransition = useTempoTransition(motionTransition.reveal)

  return (
    <motion.div
      initial={{
        opacity: 0,
        filter: blur.icon,
        transform: reduce ? "none" : `scale(${scale.popover})`,
      }}
      animate={{
        opacity: 1,
        filter: "blur(0px)",
        transform: "scale(1)",
      }}
      transition={{
        opacity: revealTransition,
        filter: revealTransition,
        transform: popTransition,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * Imperative horizontal nudge (`shift.shake`, 3px) triggered once per failed
 * submit to draw attention to invalid auth inputs without vibrating.
 */
export function useAuthFormShake<T extends HTMLElement>() {
  const [scope, animate] = useAnimate<T>()
  const reduce = useShouldReduceMotion()
  const timing = useTempoTransition(motionTransition.shake)

  const triggerShake = React.useCallback(() => {
    if (reduce || !scope.current) return
    const s = shift.shake
    animate(
      scope.current,
      {
        transform: [
          "translateX(0px)",
          `translateX(${-s}px)`,
          `translateX(${s}px)`,
          `translateX(${-0.66 * s}px)`,
          `translateX(${0.66 * s}px)`,
          `translateX(${-0.33 * s}px)`,
          `translateX(${0.33 * s}px)`,
          "translateX(0px)",
        ],
      },
      timing
    )
  }, [animate, reduce, scope, timing])

  return [scope, triggerShake] as const
}

/**
 * Collapsible inline error alert matching the disclosure height & blur recipe
 * so validation errors push form fields smoothly instead of snapping.
 */
export function AuthErrorBanner({ error }: { error: string | null }) {
  return (
    <ReducedMotionConfig>
      <AuthErrorBannerInner error={error} />
    </ReducedMotionConfig>
  )
}

function AuthErrorBannerInner({ error }: { error: string | null }) {
  const unfold = useTempoTransition(motionTransition.disclosure)

  return (
    <AnimatePresence initial={false}>
      {error && (
        <motion.div
          key="auth-error-banner"
          initial={{ height: 0, opacity: 0, filter: blur.disclosure }}
          animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
          exit={{
            height: 0,
            opacity: 0,
            filter: blur.disclosure,
            transition: unfold,
          }}
          transition={unfold}
          className="overflow-hidden"
        >
          <div className="pb-1">
            <Alert variant="destructive" role="alert">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * Cross-blur icon swap for password visibility toggles while keeping the
 * enclosing button element (and keyboard focus) mounted in place.
 */
export function AuthIconSwap({
  iconKey,
  children,
}: {
  iconKey: string
  children: React.ReactNode
}) {
  return (
    <ReducedMotionConfig>
      <AuthIconSwapInner iconKey={iconKey}>{children}</AuthIconSwapInner>
    </ReducedMotionConfig>
  )
}

function AuthIconSwapInner({
  iconKey,
  children,
}: {
  iconKey: string
  children: React.ReactNode
}) {
  const reduce = useShouldReduceMotion()
  const swap = useTempoTransition(motionTransition.swap)
  const swapScale = reduce ? 1 : scale.icon

  return (
    <span className="relative inline-flex items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={iconKey}
          className="inline-flex items-center justify-center"
          initial={{
            opacity: 0,
            filter: blur.icon,
            transform: `scale(${swapScale})`,
          }}
          animate={{
            opacity: 1,
            filter: "blur(0px)",
            transform: "scale(1)",
            transition: swap,
          }}
          exit={{
            opacity: 0,
            filter: blur.icon,
            transform: `scale(${swapScale})`,
            transition: swap,
          }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/**
 * Swaps button copy + leading icon cleanly inside full-width auth buttons
 * using a pure opacity/blur swap so text never scales or shifts focus.
 */
export function AuthButtonContent({
  stateKey,
  children,
}: {
  stateKey: string
  children: React.ReactNode
}) {
  return (
    <ReducedMotionConfig>
      <AuthButtonContentInner stateKey={stateKey}>
        {children}
      </AuthButtonContentInner>
    </ReducedMotionConfig>
  )
}

function AuthButtonContentInner({
  stateKey,
  children,
}: {
  stateKey: string
  children: React.ReactNode
}) {
  const swap = useTempoTransition(motionTransition.swap)

  return (
    <span className="relative inline-flex items-center justify-center gap-2">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={stateKey}
          className="inline-flex items-center justify-center gap-2"
          initial={{ opacity: 0, filter: blur.icon }}
          animate={{ opacity: 1, filter: "blur(0px)", transition: swap }}
          exit={{ opacity: 0, filter: blur.icon, transition: swap }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/**
 * Two-state content transition with automatic height settlement (e.g.
 * Forgot Password email form -> Reset link sent confirmation). Keeps a small
 * horizontal gutter inside AutoHeight so input focus rings are never clipped.
 */
export function AuthStepPanel({
  stepKey,
  children,
  onEntered,
}: {
  stepKey: string
  children: React.ReactNode
  onEntered?: (stepKey: string, container: HTMLDivElement | null) => void
}) {
  return (
    <ReducedMotionConfig>
      <AuthStepPanelInner stepKey={stepKey} onEntered={onEntered}>
        {children}
      </AuthStepPanelInner>
    </ReducedMotionConfig>
  )
}

function AuthStepPanelInner({
  stepKey,
  children,
  onEntered,
}: {
  stepKey: string
  children: React.ReactNode
  onEntered?: (stepKey: string, container: HTMLDivElement | null) => void
}) {
  const reduce = useShouldReduceMotion()
  const panelOut = useTempoTransition(motionTransition.panelOut)
  const panelIn = useTempoTransition(motionTransition.panelIn)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const travel = reduce ? 0 : 8

  return (
    <AutoHeight deps={[stepKey]} className="-mx-1.5 -my-1 px-1.5 py-1">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepKey}
          ref={containerRef}
          initial={{
            opacity: 0,
            filter: blur.panel,
            transform: `translateY(${travel}px)`,
          }}
          animate={{
            opacity: 1,
            filter: "blur(0px)",
            transform: "translateY(0px)",
            transition: panelIn,
          }}
          exit={{
            opacity: 0,
            filter: blur.panel,
            transform: `translateY(${-travel}px)`,
            transition: panelOut,
          }}
          onAnimationComplete={() => {
            onEntered?.(stepKey, containerRef.current)
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </AutoHeight>
  )
}
