import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export function IpoListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading IPOs"
      className="flex flex-col gap-5"
    >
      {/* 4 Summary Strip Cards Skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-card p-3.5 shadow-xs"
          >
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-6 w-24" />
          </div>
        ))}
      </div>

      {/* Controls Bar Skeleton */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Skeleton className="h-9 w-full max-w-sm rounded-lg" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-40 rounded-lg" />
          <Skeleton className="h-9 w-56 rounded-lg" />
        </div>
      </div>

      {/* Grid of 6 IPO Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card
            key={i}
            className="rounded-xl border border-border/80 shadow-xs"
          >
            <CardContent className="flex flex-col justify-between gap-4 p-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex w-3/4 flex-col gap-1.5">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-3.5 w-24" />
                  </div>
                  <Skeleton className="size-8 rounded-lg" />
                </div>

                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>

                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-3.5 w-36" />
              </div>

              <Skeleton className="h-8 w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
