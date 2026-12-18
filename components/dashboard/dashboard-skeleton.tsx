import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex flex-col gap-6"
    >
      {/* Header Skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-64 rounded-lg" />
          <Skeleton className="h-4 w-80 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-24 rounded-lg" />
          <Skeleton className="h-9 w-36 rounded-lg" />
        </div>
      </div>

      {/* Hero KPI Strip Skeleton */}
      <Card className="overflow-hidden rounded-2xl border border-border/80 shadow-xs">
        <div className="flex items-center justify-between border-b border-border/60 bg-muted/20 px-5 py-3">
          <Skeleton className="h-4 w-36 rounded-md" />
          <Skeleton className="h-4 w-32 rounded-md" />
        </div>
        <div className="grid grid-cols-1 divide-y divide-border/60 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col justify-between gap-3 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="size-8 rounded-lg" />
              </div>
              <Skeleton className="h-9 w-40 rounded-lg" />
              <Skeleton className="h-3.5 w-44 rounded-md" />
            </div>
          ))}
        </div>
      </Card>

      {/* Secondary Tiles Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card
            key={i}
            className="rounded-xl border border-border/80 shadow-xs"
          >
            <CardContent className="flex flex-col justify-between gap-3 p-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-28 rounded-md" />
                <Skeleton className="size-8 rounded-lg" />
              </div>
              <Skeleton className="h-7 w-28 rounded-md" />
              <Skeleton className="h-3.5 w-36 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Workspace Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card className="flex flex-col gap-3 rounded-xl border border-border/80 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-44 rounded-md" />
              <Skeleton className="h-8 w-44 rounded-lg" />
            </div>
            <Skeleton className="h-52 w-full rounded-lg" />
          </Card>
          <Card className="flex flex-col gap-3 rounded-xl border border-border/80 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-48 rounded-md" />
              <Skeleton className="h-8 w-44 rounded-lg" />
            </div>
            <Skeleton className="h-52 w-full rounded-lg" />
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3 rounded-xl border border-border/80 p-5 shadow-xs">
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </Card>
        </div>
      </div>
    </div>
  )
}
