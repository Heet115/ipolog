"use client"

import * as React from "react"
import { Copy, Check } from "lucide-react"
import {
  CopyButton as AnimateCopyButton,
  CopyButtonIcon,
  type CopyButtonProps,
} from "@animate-ui/react/primitives/buttons/copy"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

interface CopyActionButtonProps extends Omit<
  CopyButtonProps,
  "content" | "children"
> {
  value: string
  label?: string
  successMessage?: string
  className?: string
}

/**
 * Accessible copy-to-clipboard button powered by @animate-ui/react with
 * spring icon swap, screen-reader announcement, and toast feedback.
 */
export function CopyActionButton({
  value,
  label = "Copy to clipboard",
  successMessage = "Copied to clipboard",
  className,
  onCopiedChange,
  ...props
}: CopyActionButtonProps) {
  const [copied, setCopied] = React.useState(false)

  return (
    <>
      <AnimateCopyButton
        content={value}
        aria-label={copied ? "Copied" : label}
        title={copied ? "Copied" : label}
        onCopiedChange={(nextCopied, content) => {
          setCopied(nextCopied)
          if (nextCopied && successMessage) {
            toast.add({ title: successMessage, type: "success" })
          }
          onCopiedChange?.(nextCopied, content)
        }}
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-hidden",
          copied && "border-success/40 bg-success/10 text-success",
          className
        )}
        {...props}
      >
        <CopyButtonIcon
          icon={<Copy className="size-3.5" aria-hidden="true" />}
          copiedIcon={<Check className="size-3.5" aria-hidden="true" />}
        />
      </AnimateCopyButton>
      <span className="sr-only" aria-live="polite">
        {copied ? successMessage : ""}
      </span>
    </>
  )
}
