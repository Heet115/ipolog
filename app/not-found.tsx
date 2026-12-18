import Link from "next/link"
import { FileQuestion } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground">
        <FileQuestion className="size-6" aria-hidden="true" />
      </div>
      <div className="flex max-w-md flex-col gap-1.5">
        <h1 className="font-heading text-xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="text-sm text-muted-foreground">
          The page you are looking for does not exist or may have been moved.
        </p>
      </div>
      <Button
        size="sm"
        className="rounded-lg"
        nativeButton={false}
        render={<Link href="/dashboard" />}
      >
        Return to Dashboard
      </Button>
    </div>
  )
}
