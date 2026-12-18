"use client"

import { AlertCircle, RefreshCw } from "lucide-react"
import { useAuth } from "@/lib/firebase/auth-context"
import { usePageTitle } from "@/hooks/use-page-title"
import { useDashboardData } from "@/hooks/use-dashboard-data"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardActionQueue } from "@/components/dashboard/dashboard-action-queue"
import { DashboardCommandCenter } from "@/components/dashboard/dashboard-command-center"
import { DashboardSecondaryMetrics } from "@/components/dashboard/dashboard-secondary-metrics"
import { DashboardActiveIpos } from "@/components/dashboard/dashboard-active-ipos"
import { DashboardRecentApps } from "@/components/dashboard/dashboard-recent-apps"
import { DashboardCharts } from "@/components/dashboard/dashboard-charts"
import { DashboardOnboarding } from "@/components/dashboard/dashboard-onboarding"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"

export default function DashboardPage() {
  usePageTitle("Dashboard")
  const { user } = useAuth()
  const {
    loading,
    fetchError,
    isCompletelyEmpty,
    applications,
    accounts,
    metrics,
    ipoMap,
    accountMap,
    bankMap,
    receivables,
    activeIpos,
    openIpos,
    allotmentIpos,
    recentApps,
    soldApps,
    exceededWarnings,
    asbaUtilization,
    totalAsbaLimit,
  } = useDashboardData()

  if (loading) {
    return <DashboardSkeleton />
  }

  if (fetchError) {
    return (
      <Alert variant="destructive" role="alert" className="rounded-xl">
        <AlertCircle className="size-4" aria-hidden="true" />
        <AlertTitle>Unable to load portfolio data</AlertTitle>
        <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>
            We couldn&apos;t load your latest portfolio records. Please check
            your connection and try again.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="w-fit rounded-lg bg-background"
          >
            <RefreshCw data-icon="inline-start" />
            Reload Page
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (isCompletelyEmpty) {
    return <DashboardOnboarding />
  }

  const userName = user?.displayName || user?.email?.split("@")[0] || "Investor"
  const partnerAccountsCount = accounts.filter(
    (a) => a.type === "other" && !a.archived
  ).length

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <DashboardHeader
        userName={userName}
        activeIposCount={activeIpos.length}
      />

      <DashboardCommandCenter
        metrics={metrics}
        activeIposCount={activeIpos.length}
        totalAsbaLimit={totalAsbaLimit}
      />

      <DashboardActionQueue
        exceededWarnings={exceededWarnings}
        openIpos={openIpos}
        allotmentIpos={allotmentIpos}
        applications={applications}
        receivables={receivables}
      />

      <DashboardSecondaryMetrics
        receivables={receivables}
        metrics={metrics}
        partnerAccountsCount={partnerAccountsCount}
        asbaUtilization={asbaUtilization}
        totalAsbaLimit={totalAsbaLimit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <DashboardActiveIpos
            activeIpos={activeIpos}
            applications={applications}
            accountMap={accountMap}
          />
          <DashboardRecentApps
            recentApps={recentApps}
            soldApps={soldApps}
            ipoMap={ipoMap}
            accountMap={accountMap}
            bankMap={bankMap}
          />
        </div>

        <div className="min-w-0">
          <DashboardCharts metrics={metrics} />
        </div>
      </div>
    </div>
  )
}
