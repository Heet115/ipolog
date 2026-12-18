"use client"

import * as React from "react"
import { useIsMobile } from "@/hooks/use-mobile"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { cn } from "@/lib/utils"

const WIDTH_CLASSES = {
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
  "4xl": "sm:max-w-4xl",
} as const

export interface WorkflowSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  size?: keyof typeof WIDTH_CLASSES
  contentClassName?: string
  bodyClassName?: string
}

/**
 * Adaptive workflow container: renders a wide slide-over Sheet on desktop
 * and a swipe-dismissable bottom Drawer on mobile (< 768px).
 */
export function WorkflowSheet({
  open,
  onOpenChange,
  title,
  description,
  badge,
  children,
  footer,
  size = "2xl",
  contentClassName,
  bodyClassName,
}: WorkflowSheetProps) {
  const isMobile = useIsMobile()

  if (isMobile) {
    return (
      <Drawer
        open={open}
        onOpenChange={onOpenChange}
        showSwipeHandle
        swipeDirection="down"
      >
        <DrawerContent
          className={cn(
            "flex max-h-[92dvh] flex-col gap-0 p-0",
            contentClassName
          )}
        >
          <DrawerHeader className="border-b border-border/70 px-4 pt-2 pb-3 text-left">
            <div className="flex flex-wrap items-center gap-2 pr-6">
              <DrawerTitle className="font-heading text-base font-semibold tracking-tight">
                {title}
              </DrawerTitle>
              {badge}
            </div>
            {description && (
              <DrawerDescription className="text-xs leading-relaxed">
                {description}
              </DrawerDescription>
            )}
          </DrawerHeader>

          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4",
              bodyClassName
            )}
          >
            {children}
          </div>

          {footer && (
            <DrawerFooter className="border-t border-border/70 bg-muted/20 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              {footer}
            </DrawerFooter>
          )}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={cn(
          "flex w-full flex-col gap-0 p-0 data-[side=right]:w-full",
          WIDTH_CLASSES[size],
          contentClassName
        )}
      >
        <SheetHeader className="border-b border-border/70 px-6 py-4 pr-12">
          <div className="flex flex-wrap items-center gap-2.5">
            <SheetTitle className="font-heading text-lg font-semibold tracking-tight">
              {title}
            </SheetTitle>
            {badge}
          </div>
          {description && (
            <SheetDescription className="text-sm leading-relaxed">
              {description}
            </SheetDescription>
          )}
        </SheetHeader>

        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5",
            bodyClassName
          )}
        >
          {children}
        </div>

        {footer && (
          <SheetFooter className="flex-row flex-wrap items-center justify-end gap-2 border-t border-border/70 bg-muted/20 px-6 py-4">
            {footer}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
