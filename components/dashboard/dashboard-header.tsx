"use client"

import Link from "next/link"
import { DownloadCloud, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getGreeting } from "@/lib/utils/greeting"

interface DashboardHeaderProps {
  userName: string
  activeIposCount?: number
}

export function DashboardHeader({
  userName,
  activeIposCount = 0,
}: DashboardHeaderProps) {
  const todayLabel = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date())

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {getGreeting()}, {userName}
          </h1>
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-primary/25 bg-primary/8 px-2.5 py-0.5 text-xs font-medium text-primary"
          >
            <span
              className="size-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
            {activeIposCount > 0
              ? `${activeIposCount} Active IPO${activeIposCount > 1 ? "s" : ""}`
              : "Live Portfolio"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {todayLabel} · Capital allocation, ASBA limits, allotments &amp;
          realized returns
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/ipos" />}
          className="h-9 rounded-lg"
        >
          <Plus data-icon="inline-start" />
          New IPO
        </Button>
        <Button
          size="sm"
          nativeButton={false}
          render={<Link href="/ipos?import=true" />}
          className="h-9 rounded-lg shadow-xs"
        >
          <DownloadCloud data-icon="inline-start" />
          Import Live IPO
        </Button>
      </div>
    </div>
  )
}
