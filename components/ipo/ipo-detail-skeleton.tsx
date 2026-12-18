import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function IpoDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading IPO details"
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-4 w-28" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-24 rounded-lg" />
          <Skeleton className="h-8 w-20 rounded-lg" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>

      <Card className="rounded-2xl border border-border/80">
        <CardContent className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex w-1/2 flex-col gap-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="flex flex-col items-end gap-1">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-7 w-24" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>

          <Skeleton className="h-16 w-full rounded-xl" />
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="rounded-xl border border-border/80">
            <CardContent className="flex flex-col gap-1.5 p-4">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-3.5 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-xl border border-border/80">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 p-4 sm:p-5">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3.5 w-56" />
          </div>
          <Skeleton className="h-8 w-32 rounded-lg" />
        </CardHeader>
        <CardContent className="p-4">
          <Skeleton className="h-48 w-full rounded-xl" />
        </CardContent>
      </Card>
    </div>
  )
}
