import { Timestamp } from "firebase/firestore"
import type { Ipo, IpoStatus } from "@/types"
export { formatBankAccount } from "@/types"

export type TimestampLike =
  | Timestamp
  | Date
  | { seconds: number; nanoseconds?: number }
  | { toMillis: () => number }
  | string
  | null
  | undefined

/**
 * Safely converts a Firestore Timestamp, serialized { seconds } object, Date, or ISO string to milliseconds.
 */
export function toTimestampMillis(value: TimestampLike): number | null {
  if (!value) return null
  if (value instanceof Timestamp) {
    return value.toMillis()
  }
  if (value instanceof Date) {
    const ms = value.getTime()
    return Number.isNaN(ms) ? null : ms
  }
  if (typeof value === "object") {
    if (
      "toMillis" in value &&
      typeof (value as { toMillis: unknown }).toMillis === "function"
    ) {
      const ms = (value as { toMillis: () => number }).toMillis()
      return Number.isFinite(ms) ? ms : null
    }
    if (
      "seconds" in value &&
      typeof (value as { seconds: unknown }).seconds === "number"
    ) {
      const ns =
        "nanoseconds" in value &&
        typeof (value as { nanoseconds?: unknown }).nanoseconds === "number"
          ? (value as { nanoseconds: number }).nanoseconds
          : 0
      const ms =
        (value as { seconds: number }).seconds * 1000 + Math.floor(ns / 1e6)
      return Number.isFinite(ms) ? ms : null
    }
    return null
  }
  if (typeof value === "string") {
    const ms = new Date(value).getTime()
    return Number.isNaN(ms) ? null : ms
  }
  return null
}

/**
 * Safely converts a TimestampLike value to a valid Date, or null if invalid/empty.
 */
export function toJsDate(value: TimestampLike): Date | null {
  const ms = toTimestampMillis(value)
  if (ms === null) return null
  const date = new Date(ms)
  return Number.isNaN(date.getTime()) ? null : date
}

function parseStrictIsoDate(val: string): Date | null {
  const cleanVal = val.trim().slice(0, 10)
  const parts = cleanVal.split("-")
  if (parts.length !== 3) return null
  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null
  }
  const date = new Date(year, month - 1, day, 12, 0, 0)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

/**
 * Derives IPO lifecycle status based on dates.
 */
export function getIpoStatus(ipo: Ipo): {
  status: IpoStatus
  label: string
  variant: "default" | "secondary" | "outline" | "destructive"
} {
  const now = Date.now()

  const openTime = toTimestampMillis(ipo.openDate)
  const closeTime = toTimestampMillis(ipo.closeDate)
  const allotmentTime = toTimestampMillis(ipo.allotmentDate)
  const listingTime = toTimestampMillis(ipo.listingDate)

  if (listingTime && now >= listingTime) {
    return { status: "listed", label: "Listed", variant: "default" }
  }

  if (allotmentTime && now >= allotmentTime) {
    return {
      status: "allotment_pending",
      label: "Allotment Out",
      variant: "secondary",
    }
  }

  if (closeTime && now > closeTime) {
    return {
      status: "closed",
      label: "Closed",
      variant: "outline",
    }
  }

  if (openTime && now >= openTime) {
    return { status: "open", label: "Open", variant: "default" }
  }

  if (openTime && now < openTime) {
    return { status: "upcoming", label: "Upcoming", variant: "secondary" }
  }

  return { status: "open", label: "Active", variant: "default" }
}

/**
 * Formats numbers into Indian Currency format (₹).
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return "₹0"
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount)
}

/**
 * Formats a Firestore Timestamp or Date object into a readable date string (e.g. 15 Sep 2026).
 */
export function formatDate(date: TimestampLike): string {
  const jsDate = toJsDate(date)
  if (!jsDate) return "—"

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(jsDate)
}

/**
 * Converts a Timestamp or Date into YYYY-MM-DD string for HTML date input.
 */
export function dateToInputValue(date: TimestampLike): string {
  const jsDate = toJsDate(date)
  if (!jsDate) return ""

  const y = jsDate.getFullYear()
  const m = String(jsDate.getMonth() + 1).padStart(2, "0")
  const d = String(jsDate.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

/**
 * Converts a YYYY-MM-DD input value or ISO date string to a Firestore Timestamp.
 */
export function inputValueToTimestamp(val: string): Timestamp | undefined {
  if (!val) return undefined
  const date = parseStrictIsoDate(val)
  if (!date) return undefined
  return Timestamp.fromDate(date)
}

/**
 * Formats an ISO YYYY-MM-DD date string into a friendly format (e.g. 28 Aug or 28 Aug 2026).
 */
export function formatIsoDate(
  isoDate?: string | null,
  includeYear = false
): string {
  if (!isoDate) return "—"
  const date = parseStrictIsoDate(isoDate)
  if (!date) return isoDate
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  }).format(date)
}

/**
 * Checks if an imported IPO's synced data is older than maxAgeHours (defaults to 24h).
 */
export function isIpoSyncStale(
  ipo: {
    archived?: boolean
    externalId?: string
    lastSyncedAt?: TimestampLike
  },
  maxAgeHours = 24
): boolean {
  if (ipo.archived) return false
  if (!ipo.externalId) return false
  if (!ipo.lastSyncedAt) return true

  const lastSyncMillis = toTimestampMillis(ipo.lastSyncedAt)
  if (lastSyncMillis === null) return true
  const ageMillis = Date.now() - lastSyncMillis
  return ageMillis >= maxAgeHours * 60 * 60 * 1000
}

/**
 * Formats relative freshness of last sync (e.g. "Just now", "3h ago", "2d ago").
 */
export function formatSyncFreshness(timestamp?: TimestampLike): string {
  if (!timestamp) return "Never synced"
  const date = toJsDate(timestamp)
  if (!date) return "Unknown"

  const diffMs = Date.now() - date.getTime()
  if (diffMs < 0) return "Just now"
  const diffMins = Math.floor(diffMs / (1000 * 60))
  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}
