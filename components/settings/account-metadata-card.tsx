"use client"

import { ShieldCheck, Calendar, Clock } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CopyActionButton } from "@/components/ui/copy-action-button"
import type { User } from "firebase/auth"

interface AccountMetadataCardProps {
  user: User | null
}

function formatDate(isoString?: string | null) {
  if (!isoString) return "N/A"
  try {
    return new Date(isoString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  } catch {
    return isoString
  }
}

export function AccountMetadataCard({ user }: AccountMetadataCardProps) {
  const isGoogleProvider =
    user?.providerData.some((p) => p.providerId === "google.com") ?? false

  return (
    <Card size="sm" className="rounded-xl">
      <CardHeader>
        <CardTitle>Account Details</CardTitle>
        <CardDescription>
          Technical information and session identifiers for this account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid min-w-0 gap-3 text-xs sm:grid-cols-2 [&>*]:min-w-0">
          <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-muted/20 p-3">
            <span className="text-[11px] font-medium text-muted-foreground">
              Account UID
            </span>
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className="min-w-0 truncate font-mono text-xs text-foreground">
                {user?.uid || "N/A"}
              </span>
              {user?.uid && (
                <CopyActionButton
                  value={user.uid}
                  label="Copy account UID"
                  successMessage="User ID copied to clipboard"
                  className="size-7 rounded-lg border-0 bg-transparent hover:bg-muted"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-muted/20 p-3">
            <span className="text-[11px] font-medium text-muted-foreground">
              Auth Provider
            </span>
            <div className="flex items-center gap-2 pt-0.5">
              <ShieldCheck
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="font-medium text-foreground">
                {isGoogleProvider ? "Google (OAuth)" : "Email & Password"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-muted/20 p-3">
            <span className="text-[11px] font-medium text-muted-foreground">
              Joined On
            </span>
            <div className="flex items-center gap-2 pt-0.5">
              <Calendar
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="font-mono text-xs text-foreground">
                {formatDate(user?.metadata.creationTime)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-muted/20 p-3">
            <span className="text-[11px] font-medium text-muted-foreground">
              Last Sign In
            </span>
            <div className="flex items-center gap-2 pt-0.5">
              <Clock
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="font-mono text-xs text-foreground">
                {formatDate(user?.metadata.lastSignInTime)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
