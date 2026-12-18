import {
  collection,
  doc,
  getDocs,
  query,
  where,
  serverTimestamp,
  type DocumentReference,
  type Timestamp,
} from "firebase/firestore"
import { db } from "@/lib/firebase/firebase"
import {
  assertValidDocId,
  commitInChunks,
  toOptionalNumber,
} from "@/lib/firebase/utils"
import type { ApplicationStatus, ApplicationCategory } from "@/types"
import {
  inferCategoryFromAmount,
  getCategoryGroup,
} from "@/lib/calculations/categories"

/**
 * Creates multiple applications in chunked batch writes for efficiency.
 */
export async function createApplicationsBatch(
  userId: string,
  applications: Array<{
    ipoId: string
    accountId: string
    bankAccountId: string
    category?: ApplicationCategory
    applicationNumber?: string
    lotsApplied: number
    sharesApplied: number
    amountApplied: number
    applicationDate?: Timestamp
    notes?: string
  }>
): Promise<string[]> {
  if (applications.length === 0) return []
  const safeUserId = assertValidDocId(userId, "userId")

  // Deduplicate per (ipoId, accountId, categoryGroup) within the batch
  const seenAccountCategoryKeys = new Set<string>()
  const uniqueApplications = applications.filter((app) => {
    const group = getCategoryGroup(app.category || "retail")
    const key = `${app.ipoId}_${app.accountId}_${group}`
    if (seenAccountCategoryKeys.has(key)) return false
    seenAccountCategoryKeys.add(key)
    return true
  })

  const appsRef = collection(db, "users", safeUserId, "applications")
  const prepared = uniqueApplications.map((app) => {
    const newDocRef = doc(appsRef)
    const lotsApplied = toOptionalNumber(app.lotsApplied) ?? 1
    const sharesApplied = toOptionalNumber(app.sharesApplied) ?? 0
    const amountApplied = toOptionalNumber(app.amountApplied) ?? 0
    return {
      ref: newDocRef,
      payload: {
        userId: safeUserId,
        ipoId: assertValidDocId(app.ipoId, "ipoId"),
        accountId: assertValidDocId(app.accountId, "accountId"),
        bankAccountId: assertValidDocId(app.bankAccountId, "bankAccountId"),
        ...(app.applicationNumber?.trim()
          ? { applicationNumber: app.applicationNumber.trim() }
          : {}),
        category:
          app.category ||
          (amountApplied > 0
            ? inferCategoryFromAmount(amountApplied)
            : "retail"),
        lotsApplied: Math.max(0, lotsApplied),
        sharesApplied: Math.max(0, sharesApplied),
        amountApplied: Math.max(0, amountApplied),
        status: "pending",
        applicationDate: app.applicationDate || serverTimestamp(),
        notes: app.notes?.trim() || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    }
  })

  await commitInChunks(prepared, (batch, item) => {
    batch.set(item.ref, item.payload)
  })

  return prepared.map((item) => item.ref.id)
}

/**
 * Batch updates settlement status for multiple applications.
 */
export async function updateSettlementsBatch(
  userId: string,
  applicationIds: string[],
  settlementStatus: "pending" | "settled"
): Promise<void> {
  if (applicationIds.length === 0) return
  const safeUserId = assertValidDocId(userId, "userId")
  const now = serverTimestamp()

  await commitInChunks(applicationIds, (batch, appId) => {
    const safeAppId = assertValidDocId(appId, "applicationId")
    const appRef = doc(db, "users", safeUserId, "applications", safeAppId)
    batch.update(appRef, {
      settlementStatus,
      settledAt: settlementStatus === "settled" ? now : null,
      updatedAt: now,
    })
  })
}

/**
 * Permanently deletes all applications associated with an IPO (and optionally an extra doc ref, e.g. the IPO itself).
 */
export async function deleteApplicationsByIpo(
  userId: string,
  ipoId: string,
  additionalDeleteRef?: DocumentReference
): Promise<number> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeIpoId = assertValidDocId(ipoId, "ipoId")
  const appsRef = collection(db, "users", safeUserId, "applications")
  const q = query(appsRef, where("ipoId", "==", safeIpoId))
  const snap = await getDocs(q)
  if (snap.empty) return 0

  const refs = snap.docs.map((d) => d.ref)
  if (additionalDeleteRef) {
    refs.push(additionalDeleteRef)
  }

  await commitInChunks(refs, (batch, ref) => {
    batch.delete(ref)
  })

  return snap.docs.length
}

/**
 * Cleans up any orphaned applications whose parent IPO has been deleted.
 */
export async function cleanupOrphanedApplications(
  userId: string,
  existingIpoIds: string[]
): Promise<number> {
  const safeUserId = assertValidDocId(userId, "userId")
  const appsRef = collection(db, "users", safeUserId, "applications")
  const snap = await getDocs(appsRef)
  if (snap.empty) return 0

  const validSet = new Set(existingIpoIds)
  const orphanedRefs = snap.docs
    .filter((d) => {
      const ipoId = d.data().ipoId
      return !ipoId || !validSet.has(ipoId)
    })
    .map((d) => d.ref)

  if (orphanedRefs.length === 0) return 0

  await commitInChunks(orphanedRefs, (batch, ref) => {
    batch.delete(ref)
  })

  return orphanedRefs.length
}

export interface AllotmentUpdateItem {
  applicationId: string
  status: ApplicationStatus
  allottedLots?: number
  allottedShares?: number
}

/**
 * Updates allotment results (status, allotted lots, allotted shares) for multiple applications in chunked batches.
 */
export async function updateAllotmentsBatch(
  userId: string,
  updates: AllotmentUpdateItem[]
): Promise<void> {
  if (updates.length === 0) return
  const safeUserId = assertValidDocId(userId, "userId")
  const now = serverTimestamp()

  await commitInChunks(updates, (batch, item) => {
    const safeAppId = assertValidDocId(item.applicationId, "applicationId")
    const appRef = doc(db, "users", safeUserId, "applications", safeAppId)
    const payload: Record<string, unknown> = {
      status: item.status,
      updatedAt: now,
    }

    if (item.status === "allotted" || item.status === "sold") {
      const lots = toOptionalNumber(item.allottedLots)
      const shares = toOptionalNumber(item.allottedShares)
      if (lots !== undefined && lots >= 0) payload.allottedLots = lots
      if (shares !== undefined && shares >= 0) payload.allottedShares = shares
    } else {
      payload.allottedLots = 0
      payload.allottedShares = 0
      payload.sharesSold = null
      payload.salePrice = null
      payload.saleDate = null
      payload.settlementStatus = null
      payload.settledAt = null
    }

    batch.update(appRef, payload)
  })
}

export interface BulkSaleItem {
  applicationId: string
  sharesSold: number
  salePrice: number
  saleDate?: Timestamp
  notes?: string
}

/**
 * Records sales for multiple applications in chunked batch writes.
 */
export async function recordSaleBulk(
  userId: string,
  sales: BulkSaleItem[]
): Promise<void> {
  if (sales.length === 0) return
  const safeUserId = assertValidDocId(userId, "userId")
  const now = serverTimestamp()

  for (const item of sales) {
    const sharesSold = toOptionalNumber(item.sharesSold)
    const salePrice = toOptionalNumber(item.salePrice)
    if (sharesSold === undefined || sharesSold <= 0) {
      throw new Error("Shares sold must be greater than zero")
    }
    if (salePrice === undefined || salePrice < 0) {
      throw new Error("Sale price cannot be negative")
    }
  }

  await commitInChunks(sales, (batch, item) => {
    const safeAppId = assertValidDocId(item.applicationId, "applicationId")
    const appRef = doc(db, "users", safeUserId, "applications", safeAppId)
    batch.update(appRef, {
      status: "sold",
      sharesSold: Number(item.sharesSold),
      salePrice: Number(item.salePrice),
      saleDate: item.saleDate || now,
      ...(item.notes !== undefined ? { notes: item.notes.trim() } : {}),
      updatedAt: now,
    })
  })
}

/**
 * Batch deletes multiple applications in chunked batch writes.
 */
export async function deleteApplicationsBatch(
  userId: string,
  applicationIds: string[]
): Promise<void> {
  if (applicationIds.length === 0) return
  const safeUserId = assertValidDocId(userId, "userId")

  await commitInChunks(applicationIds, (batch, id) => {
    const safeAppId = assertValidDocId(id, "applicationId")
    const ref = doc(db, "users", safeUserId, "applications", safeAppId)
    batch.delete(ref)
  })
}

/**
 * Batch updates funding bank account for multiple applications.
 */
export async function updateApplicationsBankBatch(
  userId: string,
  applicationIds: string[],
  bankAccountId: string
): Promise<void> {
  if (applicationIds.length === 0) return
  const safeUserId = assertValidDocId(userId, "userId")
  const safeBankId = assertValidDocId(bankAccountId, "bankAccountId")
  const now = serverTimestamp()

  await commitInChunks(applicationIds, (batch, id) => {
    const safeAppId = assertValidDocId(id, "applicationId")
    const ref = doc(db, "users", safeUserId, "applications", safeAppId)
    batch.update(ref, { bankAccountId: safeBankId, updatedAt: now })
  })
}

export interface StatusUpdateBatchItem {
  applicationId: string
  status: ApplicationStatus
  allottedLots?: number
  allottedShares?: number
}

/**
 * Batch updates application status for multiple applications.
 */
export async function updateApplicationsStatusBatch(
  userId: string,
  updates: StatusUpdateBatchItem[]
): Promise<void> {
  if (updates.length === 0) return
  const safeUserId = assertValidDocId(userId, "userId")
  const now = serverTimestamp()

  await commitInChunks(updates, (batch, item) => {
    const safeAppId = assertValidDocId(item.applicationId, "applicationId")
    const ref = doc(db, "users", safeUserId, "applications", safeAppId)
    const payload: Record<string, unknown> = {
      status: item.status,
      updatedAt: now,
    }
    if (item.status === "allotted") {
      const lots = toOptionalNumber(item.allottedLots)
      const shares = toOptionalNumber(item.allottedShares)
      if (lots !== undefined && lots >= 0) payload.allottedLots = lots
      if (shares !== undefined && shares >= 0) payload.allottedShares = shares
    } else if (item.status === "not_allotted" || item.status === "pending") {
      payload.allottedLots = 0
      payload.allottedShares = 0
      payload.sharesSold = null
      payload.salePrice = null
      payload.saleDate = null
      payload.settlementStatus = null
      payload.settledAt = null
    }
    batch.update(ref, payload)
  })
}
