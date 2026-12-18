import {
  doc,
  updateDoc,
  deleteDoc,
  runTransaction,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore"
import { db } from "@/lib/firebase/firebase"
import { assertValidDocId, toOptionalNumber } from "@/lib/firebase/utils"
import type { Application } from "@/types"

function requireNonNegativeNumber(value: unknown, fieldName: string): number {
  const num = toOptionalNumber(value)
  if (num === undefined || num < 0) {
    throw new Error(`Invalid ${fieldName}`)
  }
  return num
}

/**
 * Updates a single application document.
 */
export async function updateApplication(
  userId: string,
  applicationId: string,
  data: Partial<Application>
): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeAppId = assertValidDocId(applicationId, "applicationId")
  const appRef = doc(db, "users", safeUserId, "applications", safeAppId)

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  }

  if (data.category !== undefined) payload.category = data.category
  if (data.bankAccountId !== undefined)
    payload.bankAccountId = assertValidDocId(
      data.bankAccountId,
      "bankAccountId"
    )
  if (data.applicationNumber !== undefined)
    payload.applicationNumber = data.applicationNumber?.trim() || null
  if (data.lotsApplied !== undefined)
    payload.lotsApplied = requireNonNegativeNumber(
      data.lotsApplied,
      "lotsApplied"
    )
  if (data.sharesApplied !== undefined)
    payload.sharesApplied = requireNonNegativeNumber(
      data.sharesApplied,
      "sharesApplied"
    )
  if (data.amountApplied !== undefined)
    payload.amountApplied = requireNonNegativeNumber(
      data.amountApplied,
      "amountApplied"
    )
  if (data.status !== undefined) payload.status = data.status
  if (data.allottedLots !== undefined)
    payload.allottedLots = requireNonNegativeNumber(
      data.allottedLots,
      "allottedLots"
    )
  if (data.allottedShares !== undefined)
    payload.allottedShares = requireNonNegativeNumber(
      data.allottedShares,
      "allottedShares"
    )
  if (data.listingPrice !== undefined)
    payload.listingPrice = requireNonNegativeNumber(
      data.listingPrice,
      "listingPrice"
    )
  if (data.currentPrice !== undefined)
    payload.currentPrice = requireNonNegativeNumber(
      data.currentPrice,
      "currentPrice"
    )
  if (data.sharesSold !== undefined)
    payload.sharesSold = requireNonNegativeNumber(data.sharesSold, "sharesSold")
  if (data.salePrice !== undefined)
    payload.salePrice = requireNonNegativeNumber(data.salePrice, "salePrice")
  if (data.saleDate !== undefined) payload.saleDate = data.saleDate
  if (data.settlementStatus !== undefined)
    payload.settlementStatus = data.settlementStatus
  if (data.settledAt !== undefined) payload.settledAt = data.settledAt
  if (data.notes !== undefined) payload.notes = data.notes.trim()

  await updateDoc(appRef, payload)
}

/**
 * Updates the settlement status of an individual application.
 */
export async function updateApplicationSettlement(
  userId: string,
  applicationId: string,
  settlementStatus: "pending" | "settled"
): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeAppId = assertValidDocId(applicationId, "applicationId")
  const appRef = doc(db, "users", safeUserId, "applications", safeAppId)
  await updateDoc(appRef, {
    settlementStatus,
    settledAt: settlementStatus === "settled" ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Permanently deletes an application document.
 */
export async function deleteApplication(
  userId: string,
  applicationId: string
): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeAppId = assertValidDocId(applicationId, "applicationId")
  const appRef = doc(db, "users", safeUserId, "applications", safeAppId)
  await deleteDoc(appRef)
}

export interface RecordSaleData {
  sharesSold: number
  salePrice: number
  saleDate?: Timestamp
  notes?: string
}

/**
 * Records sale for an individual application transactionally and updates its status to 'sold'.
 */
export async function recordSaleSingle(
  userId: string,
  applicationId: string,
  data: RecordSaleData
): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeAppId = assertValidDocId(applicationId, "applicationId")
  const sharesSold = toOptionalNumber(data.sharesSold)
  const salePrice = toOptionalNumber(data.salePrice)

  if (sharesSold === undefined || sharesSold <= 0) {
    throw new Error("Shares sold must be greater than zero")
  }
  if (salePrice === undefined || salePrice < 0) {
    throw new Error("Sale price cannot be negative")
  }

  const appRef = doc(db, "users", safeUserId, "applications", safeAppId)
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(appRef)
    if (!snap.exists()) {
      throw new Error("Application not found")
    }
    const existing = snap.data()
    const allottedShares = toOptionalNumber(existing.allottedShares)
    if (
      allottedShares !== undefined &&
      allottedShares > 0 &&
      sharesSold > allottedShares
    ) {
      throw new Error("Shares sold cannot exceed allotted shares")
    }

    tx.update(appRef, {
      status: "sold",
      sharesSold,
      salePrice,
      saleDate: data.saleDate || serverTimestamp(),
      ...(data.notes !== undefined ? { notes: data.notes.trim() } : {}),
      updatedAt: serverTimestamp(),
    })
  })
}
