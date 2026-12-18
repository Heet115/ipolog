import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  runTransaction,
  query,
  orderBy,
  where,
  serverTimestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore"
import { db } from "@/lib/firebase/firebase"
import {
  assertValidDocId,
  commitInChunks,
  toOptionalNumber,
} from "@/lib/firebase/utils"
import type { ApplicationAccount } from "@/types"

function docToAccount(
  docSnap: QueryDocumentSnapshot<DocumentData>
): ApplicationAccount {
  const data = docSnap.data()
  const type = data.type === "my" ? "my" : "other"
  const rawProfitShare = toOptionalNumber(data.profitSharePercent)
  return {
    id: docSnap.id,
    userId: data.userId,
    name: data.name || "",
    type,
    profitSharePercent:
      type === "my" ? 0 : (rawProfitShare ?? 40),
    pan: data.pan || undefined,
    dematAccount: data.dematAccount || undefined,
    phoneNumber: data.phoneNumber || undefined,
    notes: data.notes || "",
    sortIndex: toOptionalNumber(data.sortIndex),
    archived: Boolean(data.archived),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  }
}

/**
 * Sorts accounts by user-defined sortIndex (ascending), with createdAt fallback.
 */
export function sortAccounts(
  accounts: ApplicationAccount[]
): ApplicationAccount[] {
  return [...accounts].sort((a, b) => {
    const ai = a.sortIndex ?? Number.MAX_SAFE_INTEGER
    const bi = b.sortIndex ?? Number.MAX_SAFE_INTEGER
    if (ai !== bi) return ai - bi
    const at = a.createdAt?.toMillis?.() ?? 0
    const bt = b.createdAt?.toMillis?.() ?? 0
    return at - bt
  })
}

/**
 * Fetches all application accounts for the given user, ordered by user-defined sortIndex (or creation date).
 */
export async function getApplicationAccounts(
  userId: string,
  includeArchived = false
): Promise<ApplicationAccount[]> {
  const accountsRef = collection(db, "users", userId, "applicationAccounts")
  let q = query(accountsRef, orderBy("createdAt", "asc"))

  if (!includeArchived) {
    q = query(
      accountsRef,
      where("archived", "==", false),
      orderBy("createdAt", "asc")
    )
  }

  const snap = await getDocs(q)
  const list = snap.docs.map(docToAccount)
  return sortAccounts(list)
}

/**
 * Creates a new application account under users/{userId}/applicationAccounts.
 */
export async function createApplicationAccount(
  userId: string,
  data: {
    name: string
    type: "my" | "other"
    profitSharePercent?: number
    pan?: string
    dematAccount?: string
    phoneNumber?: string
    notes?: string
    sortIndex?: number
  }
): Promise<string> {
  const safeUserId = assertValidDocId(userId, "userId")
  const trimmedName = data.name.trim()
  if (!trimmedName) {
    throw new Error("Account name is required")
  }

  const accountsRef = collection(db, "users", safeUserId, "applicationAccounts")

  const rawShare = toOptionalNumber(data.profitSharePercent)
  const clampedShare =
    rawShare !== undefined ? Math.min(100, Math.max(0, rawShare)) : 40
  const profitSharePercent = data.type === "my" ? 0 : clampedShare

  const payload: Record<string, unknown> = {
    userId: safeUserId,
    name: trimmedName,
    type: data.type,
    profitSharePercent,
    notes: data.notes?.trim() || "",
    archived: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  if (data.sortIndex !== undefined && Number.isFinite(data.sortIndex)) {
    payload.sortIndex = data.sortIndex
  }
  if (data.pan) payload.pan = data.pan.trim().toUpperCase()
  if (data.dematAccount) payload.dematAccount = data.dematAccount.trim()
  if (data.phoneNumber) payload.phoneNumber = data.phoneNumber.trim()

  const docRef = await addDoc(accountsRef, payload)
  return docRef.id
}

/**
 * Updates an application account atomically, enforcing profitSharePercent = 0 for "my" accounts.
 */
export async function updateApplicationAccount(
  userId: string,
  accountId: string,
  data: Partial<{
    name: string
    type: "my" | "other"
    profitSharePercent: number
    pan: string | null
    dematAccount: string | null
    phoneNumber: string | null
    notes: string
    sortIndex: number
    archived: boolean
  }>
): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeAccountId = assertValidDocId(accountId, "accountId")
  const accountRef = doc(
    db,
    "users",
    safeUserId,
    "applicationAccounts",
    safeAccountId
  )

  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  }

  if (data.sortIndex !== undefined && Number.isFinite(data.sortIndex)) {
    updatePayload.sortIndex = data.sortIndex
  }

  if (data.name !== undefined) {
    const trimmed = data.name.trim()
    if (!trimmed) throw new Error("Account name cannot be empty")
    updatePayload.name = trimmed
  }
  if (data.type !== undefined) updatePayload.type = data.type
  if (data.pan !== undefined)
    updatePayload.pan = data.pan ? data.pan.trim().toUpperCase() : null
  if (data.dematAccount !== undefined)
    updatePayload.dematAccount = data.dematAccount
      ? data.dematAccount.trim()
      : null
  if (data.phoneNumber !== undefined)
    updatePayload.phoneNumber = data.phoneNumber
      ? data.phoneNumber.trim()
      : null
  if (data.notes !== undefined) updatePayload.notes = data.notes.trim()
  if (data.archived !== undefined) updatePayload.archived = data.archived

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(accountRef)
    if (!snap.exists()) {
      throw new Error("Account not found")
    }

    const effectiveType = data.type ?? snap.data()?.type
    if (effectiveType === "my") {
      updatePayload.profitSharePercent = 0
    } else if (data.profitSharePercent !== undefined) {
      const parsedShare = toOptionalNumber(data.profitSharePercent)
      if (parsedShare === undefined || parsedShare < 0 || parsedShare > 100) {
        throw new Error("Profit share percentage must be between 0 and 100")
      }
      updatePayload.profitSharePercent = parsedShare
    }

    tx.update(accountRef, updatePayload)
  })
}

/**
 * Toggles the archived state of an application account.
 */
export async function archiveApplicationAccount(
  userId: string,
  accountId: string,
  archived: boolean
): Promise<void> {
  const accountRef = doc(db, "users", userId, "applicationAccounts", accountId)
  await updateDoc(accountRef, {
    archived,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Permanently deletes an application account document.
 */
export async function deleteApplicationAccount(
  userId: string,
  accountId: string
): Promise<void> {
  const accountRef = doc(db, "users", userId, "applicationAccounts", accountId)
  await deleteDoc(accountRef)
}

/**
 * Batch-updates the sortIndex field for a list of accounts.
 * @param orderedIds - Account IDs in the desired display order (index 0 = top).
 */
export async function updateAccountSortOrder(
  userId: string,
  orderedIds: string[]
): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const now = serverTimestamp()

  await commitInChunks(orderedIds, (batch, accountId, index) => {
    const safeAccountId = assertValidDocId(accountId, "accountId")
    const ref = doc(
      db,
      "users",
      safeUserId,
      "applicationAccounts",
      safeAccountId
    )
    batch.update(ref, { sortIndex: index, updatedAt: now })
  })
}

export { getAccountApplicationsCount } from "@/lib/firebase/applications"
