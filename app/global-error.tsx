"use client"

import { useEffect } from "react"

export default function GlobalError({
  error,
  unstable_retry,
  reset,
}: {
  error: Error & { digest?: string }
  unstable_retry?: () => void
  reset?: () => void
}) {
  useEffect(() => {
    console.error("Global error:", error)
  }, [error])

  const handleRetry = () => {
    if (unstable_retry) unstable_retry()
    else reset?.()
  }

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center font-sans text-foreground">
        <h2 className="text-lg font-bold">Application Error</h2>
        <p className="text-xs text-muted-foreground">
          Something unexpected happened. Please reload to continue.
        </p>
        <button
          type="button"
          onClick={handleRetry}
          className="border border-border bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
        >
          Reload
        </button>
      </body>
    </html>
  )
}
