"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Error({
  error,
  unstable_retry,
  reset,
}: {
  error: Error & { digest?: string }
  unstable_retry?: () => void
  reset?: () => void
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error)
  }, [error])

  const handleRetry = () => {
    if (unstable_retry) unstable_retry()
    else reset?.()
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-12 items-center justify-center border border-destructive/30 bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" />
      </div>
      <div className="flex max-w-md flex-col gap-1.5">
        <h2 className="font-heading text-lg font-bold tracking-tight">
          Something went wrong
        </h2>
        <p className="text-xs text-muted-foreground">
          An unexpected error occurred while rendering this page.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" className="rounded-none" onClick={handleRetry}>
          <RefreshCw data-icon="inline-start" className="size-3.5" />
          Try again
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="rounded-none"
          render={<Link href="/dashboard" />}
        >
          Go to Dashboard
        </Button>
      </div>
    </div>
  )
}
