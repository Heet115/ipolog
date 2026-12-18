"use client"

import Link from "next/link"
import {
  Sparkles,
  Users,
  Landmark,
  TrendingUp,
  ArrowRight,
  DownloadCloud,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export function DashboardOnboarding() {
  return (
    <div className="flex flex-col gap-6 py-2">
      {/* Welcome Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/4 to-card p-6 shadow-xs sm:p-10">
        <div className="relative z-10 flex max-w-2xl flex-col items-start gap-4">
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Welcome to IPOLOG
          </Badge>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Master Your Multi-Account IPO Portfolio
          </h1>

          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Track family and partner PAN bids, prevent ASBA bank overdrafts,
            check allotments directly from registrars, and calculate exact
            profit-sharing splits in one command center.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              className="rounded-lg font-semibold"
              nativeButton={false}
              render={<Link href="/ipos?import=true" />}
            >
              <DownloadCloud data-icon="inline-start" />
              Import Live IPO
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-lg"
              nativeButton={false}
              render={<Link href="/accounts" />}
            >
              Add First Account
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </div>

      {/* 3-Step Setup Guide */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card className="flex flex-col justify-between rounded-xl border border-border/80 p-6 shadow-xs transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md motion-reduce:transition-none">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Users className="size-5" aria-hidden="true" />
              </div>
              <Badge variant="secondary" className="font-mono text-xs">
                Step 01
              </Badge>
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Add Demat Accounts
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Register personal PANs, family members, HUFs, or partner
                accounts with custom profit-sharing percentages.
              </p>
            </div>
          </div>
          <Button
            className="mt-6 w-full rounded-lg"
            nativeButton={false}
            render={<Link href="/accounts?add=true" />}
          >
            Set Up Accounts
            <ArrowRight data-icon="inline-end" />
          </Button>
        </Card>

        <Card className="flex flex-col justify-between rounded-xl border border-border/80 p-6 shadow-xs transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md motion-reduce:transition-none">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Landmark className="size-5" aria-hidden="true" />
              </div>
              <Badge variant="secondary" className="font-mono text-xs">
                Step 02
              </Badge>
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Configure ASBA Banks
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Add bank accounts and ASBA capital limits to track live blocked
                funds and prevent limit breaches across bids.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="mt-6 w-full rounded-lg"
            nativeButton={false}
            render={<Link href="/bank-accounts?add=true" />}
          >
            Add Bank Accounts
            <ArrowRight data-icon="inline-end" />
          </Button>
        </Card>

        <Card className="flex flex-col justify-between rounded-xl border border-border/80 p-6 shadow-xs transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md motion-reduce:transition-none">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="size-5" aria-hidden="true" />
              </div>
              <Badge variant="secondary" className="font-mono text-xs">
                Step 03
              </Badge>
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Track &amp; Apply for IPOs
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Import live Mainboard and SME IPOs, bulk-apply across accounts,
                and reconcile allotments &amp; sales in seconds.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="mt-6 w-full rounded-lg"
            nativeButton={false}
            render={<Link href="/ipos" />}
          >
            Browse IPOs
            <ArrowRight data-icon="inline-end" />
          </Button>
        </Card>
      </div>
    </div>
  )
}
