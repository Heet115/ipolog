"use client"

import * as React from "react"
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency } from "@/lib/utils/ipo"
import type { DashboardMetrics } from "@/lib/calculations/financials"

interface DashboardChartsProps {
  metrics: DashboardMetrics
}

const profitConfig = {
  realized: {
    label: "Your Realized Profit",
    color: "var(--chart-2)",
  },
  unrealized: {
    label: "Unrealized MTM",
    color: "var(--chart-1)",
  },
  shared: {
    label: "Partner Shared",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

const capitalConfig = {
  amount: {
    label: "Amount (₹)",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

const outcomeConfig = {
  count: {
    label: "Applications",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export function DashboardCharts({ metrics }: DashboardChartsProps) {
  const profitSlices = React.useMemo(
    () =>
      [
        {
          key: "realized",
          name: "Your Realized",
          value: Math.max(0, metrics.totalYourRealizedProfit),
          rawValue: metrics.totalYourRealizedProfit,
          color: "var(--chart-2)",
        },
        {
          key: "unrealized",
          name: "Unrealized MTM",
          value: Math.max(0, metrics.totalUnrealizedProfit),
          rawValue: metrics.totalUnrealizedProfit,
          color: "var(--chart-1)",
        },
        {
          key: "shared",
          name: "Partner Share",
          value: Math.max(0, metrics.totalProfitShared),
          rawValue: metrics.totalProfitShared,
          color: "var(--chart-3)",
        },
      ].filter((slice) => slice.value > 0),
    [
      metrics.totalYourRealizedProfit,
      metrics.totalUnrealizedProfit,
      metrics.totalProfitShared,
    ]
  )

  const capitalData = React.useMemo(
    () => [
      {
        stage: "Blocked",
        amount: metrics.totalBlocked,
        fill: "var(--chart-1)",
      },
      {
        stage: "Holding",
        amount: metrics.activeInvested,
        fill: "var(--chart-2)",
      },
      {
        stage: "Lifetime",
        amount: metrics.lifetimeInvested,
        fill: "var(--chart-3)",
      },
    ],
    [metrics.totalBlocked, metrics.activeInvested, metrics.lifetimeInvested]
  )

  const outcomeData = React.useMemo(
    () => [
      {
        status: "Pending",
        count: metrics.pendingApplications,
        fill: "var(--chart-4)",
      },
      {
        status: "Allotted",
        count: metrics.allottedApplications,
        fill: "var(--chart-2)",
      },
      {
        status: "Sold",
        count: metrics.soldApplications,
        fill: "var(--chart-1)",
      },
      {
        status: "Not Allotted",
        count: metrics.notAllottedApplications,
        fill: "var(--muted-foreground)",
      },
    ],
    [
      metrics.pendingApplications,
      metrics.allottedApplications,
      metrics.soldApplications,
      metrics.notAllottedApplications,
    ]
  )

  const allotmentDenom =
    metrics.allottedApplications +
    metrics.soldApplications +
    metrics.notAllottedApplications
  const hitRate =
    allotmentDenom > 0
      ? Math.round(
          ((metrics.allottedApplications + metrics.soldApplications) /
            allotmentDenom) *
            100
        )
      : 0

  return (
    <div className="flex flex-col gap-6">
      {/* Analytics Switcher */}
      <Card className="rounded-xl border border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/60 p-4 sm:p-5">
          <CardTitle className="font-heading text-base font-semibold">
            Portfolio Analytics
          </CardTitle>
          <CardDescription className="text-xs">
            Visual breakdown of profits, capital deployed, and allotment hit
            rate
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-5">
          <Tabs defaultValue="profit" className="gap-3">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profit">Profit Mix</TabsTrigger>
              <TabsTrigger value="capital">Capital</TabsTrigger>
              <TabsTrigger value="outcomes">Hit Rate</TabsTrigger>
            </TabsList>

            <TabsContent value="profit" className="flex flex-col gap-3">
              {profitSlices.length === 0 ? (
                <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 p-4 text-center text-xs text-muted-foreground">
                  Profit slices appear once allotted positions gain value or are
                  sold.
                </div>
              ) : (
                <>
                  <ChartContainer
                    config={profitConfig}
                    initialDimension={{ width: 320, height: 180 }}
                    className="aspect-auto h-[180px] w-full"
                  >
                    <PieChart>
                      <ChartTooltip
                        cursor={false}
                        content={
                          <ChartTooltipContent
                            formatter={(val) => formatCurrency(Number(val))}
                          />
                        }
                      />
                      <Pie
                        data={profitSlices}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={76}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {profitSlices.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>

                  <div className="flex flex-col gap-2">
                    {profitSlices.map((slice) => (
                      <div
                        key={slice.key}
                        className="flex items-center justify-between rounded-lg bg-muted/35 px-3 py-2 text-xs"
                      >
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <span
                            className="size-2.5 rounded-full"
                            style={{ backgroundColor: slice.color }}
                            aria-hidden="true"
                          />
                          {slice.name}
                        </span>
                        <span className="font-mono font-semibold text-foreground tabular-nums">
                          {formatCurrency(slice.rawValue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="capital" className="flex flex-col gap-3">
              <ChartContainer
                config={capitalConfig}
                className="aspect-auto h-[210px] w-full"
              >
                <BarChart
                  data={capitalData}
                  margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="stage"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={54}
                    fontSize={11}
                    tickFormatter={(v) =>
                      v >= 100000
                        ? `₹${(v / 100000).toFixed(1)}L`
                        : v >= 1000
                          ? `₹${Math.round(v / 1000)}k`
                          : `₹${v}`
                    }
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(val) => formatCurrency(Number(val))}
                      />
                    }
                  />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={44}>
                    {capitalData.map((entry) => (
                      <Cell key={entry.stage} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </TabsContent>

            <TabsContent value="outcomes" className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-xs">
                <span className="text-muted-foreground">
                  Allotment Hit Rate
                </span>
                <span className="font-mono text-sm font-bold text-primary tabular-nums">
                  {hitRate}% (
                  {metrics.allottedApplications + metrics.soldApplications}/
                  {allotmentDenom})
                </span>
              </div>

              <ChartContainer
                config={outcomeConfig}
                className="aspect-auto h-[190px] w-full"
              >
                <BarChart
                  data={outcomeData}
                  margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="status"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={28}
                    fontSize={11}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={38}>
                    {outcomeData.map((entry) => (
                      <Cell key={entry.status} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
