import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  limit,
  serverTimestamp,
  type DocumentData,
  type DocumentSnapshot,
  type Timestamp,
} from "firebase/firestore"
import { db } from "@/lib/firebase/firebase"
import {
  assertValidDocId,
  isMissingIndexError,
  toOptionalNumber,
} from "@/lib/firebase/utils"
import {
  deleteApplicationsByIpo,
  getIpoApplicationsCount,
} from "@/lib/firebase/applications"
import type { Ipo, IpoType } from "@/types"

function docToIpo(docSnap: DocumentSnapshot<DocumentData>): Ipo {
  const data = docSnap.data() || {}
  const lotSize = toOptionalNumber(data.lotSize)
  return {
    id: docSnap.id,
    userId: data.userId || "",
    name: data.name || "",
    companyName: data.companyName || "",
    symbol: data.symbol || undefined,
    type: data.type === "sme" ? "sme" : ("mainboard" as IpoType),
    issuePrice: toOptionalNumber(data.issuePrice) ?? 0,
    priceBandMin: toOptionalNumber(data.priceBandMin),
    priceBandMax: toOptionalNumber(data.priceBandMax),
    lotSize: lotSize && lotSize > 0 ? lotSize : 1,
    issueSize: toOptionalNumber(data.issueSize),
    openDate: data.openDate || undefined,
    closeDate: data.closeDate || undefined,
    allotmentDate: data.allotmentDate || undefined,
    listingDate: data.listingDate || undefined,
    listingPrice: toOptionalNumber(data.listingPrice),
    currentPrice: toOptionalNumber(data.currentPrice),
    isin: data.isin || undefined,
    registrar: data.registrar || undefined,
    registrarUrl: data.registrarUrl || undefined,
    source: data.source === "api" ? "api" : "manual",
    provider: data.provider || undefined,
    externalId: data.externalId || undefined,
    lastSyncedAt: data.lastSyncedAt || undefined,
    notes: data.notes || "",
    archived: Boolean(data.archived),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  }
}

/**
 * Fetches all IPOs for a user, ordered by creation date descending.
 * Uses native compound index query when filtering active IPOs, with graceful fallback.
 */
export async function getIpos(
  userId: string,
  includeArchived = false
): Promise<Ipo[]> {
  const iposRef = collection(db, "users", userId, "ipos")

  if (includeArchived) {
    const q = query(iposRef, orderBy("createdAt", "desc"))
    const snap = await getDocs(q)
    return snap.docs.map(docToIpo)
  }

  try {
    const q = query(
      iposRef,
      where("archived", "==", false),
      orderBy("createdAt", "desc")
    )
    const snap = await getDocs(q)
    return snap.docs.map(docToIpo)
  } catch (err) {
    if (!isMissingIndexError(err)) throw err
    console.warn("Fallback to in-memory filter for getIpos:", err)
    const fallbackQ = query(iposRef, orderBy("createdAt", "desc"))
    const fallbackSnap = await getDocs(fallbackQ)
    return fallbackSnap.docs.map(docToIpo).filter((ipo) => !ipo.archived)
  }
}

/**
 * Fetches a single IPO by ID.
 */
export async function getIpoById(
  userId: string,
  ipoId: string
): Promise<Ipo | null> {
  const ipoRef = doc(db, "users", userId, "ipos", ipoId)
  const snap = await getDoc(ipoRef)
  if (!snap.exists()) {
    return null
  }

  return docToIpo(snap)
}

/**
 * Finds an IPO document by provider and external ID within a user's collection.
 */
export async function findIpoByExternalId(
  userId: string,
  provider: string,
  externalId: string
): Promise<Ipo | null> {
  const safeUserId = assertValidDocId(userId, "userId")
  const iposRef = collection(db, "users", safeUserId, "ipos")
  const q = query(
    iposRef,
    where("provider", "==", provider),
    where("externalId", "==", externalId),
    limit(1)
  )
  const snap = await getDocs(q)
  if (snap.empty) {
    return null
  }
  return docToIpo(snap.docs[0])
}

/**
 * Creates a new IPO document.
 */
export async function createIpo(
  userId: string,
  data: {
    name: string
    companyName?: string
    symbol?: string
    isin?: string
    type: IpoType
    issuePrice: number
    priceBandMin?: number
    priceBandMax?: number
    lotSize: number
    issueSize?: number
    openDate?: Timestamp
    closeDate?: Timestamp
    allotmentDate?: Timestamp
    listingDate?: Timestamp
    listingPrice?: number
    currentPrice?: number
    registrar?: string
    registrarUrl?: string
    source?: "manual" | "api"
    provider?: string
    externalId?: string
    lastSyncedAt?: Timestamp
    notes?: string
  }
): Promise<string> {
  const safeUserId = assertValidDocId(userId, "userId")
  const trimmedName = data.name.trim()
  if (!trimmedName) {
    throw new Error("IPO name is required")
  }
  const issuePrice = toOptionalNumber(data.issuePrice)
  const lotSize = toOptionalNumber(data.lotSize)
  if (issuePrice === undefined || issuePrice < 0) {
    throw new Error("Valid issue price is required")
  }
  if (lotSize === undefined || lotSize <= 0) {
    throw new Error("Valid lot size is required")
  }

  const iposRef = collection(db, "users", safeUserId, "ipos")

  const payload: Record<string, unknown> = {
    userId: safeUserId,
    name: trimmedName,
    companyName: data.companyName?.trim() || "",
    type: data.type,
    issuePrice,
    lotSize,
    source: data.source || "manual",
    notes: data.notes?.trim() || "",
    archived: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  if (data.symbol) payload.symbol = data.symbol.trim()
  if (data.isin) payload.isin = data.isin.trim()
  if (data.registrar) payload.registrar = data.registrar.trim()
  if (data.registrarUrl) payload.registrarUrl = data.registrarUrl.trim()
  if (data.provider) payload.provider = data.provider
  if (data.externalId) payload.externalId = data.externalId
  if (data.lastSyncedAt) payload.lastSyncedAt = data.lastSyncedAt

  const issueSize = toOptionalNumber(data.issueSize)
  if (issueSize !== undefined && issueSize >= 0) payload.issueSize = issueSize
  const priceBandMin = toOptionalNumber(data.priceBandMin)
  if (priceBandMin !== undefined && priceBandMin >= 0)
    payload.priceBandMin = priceBandMin
  const priceBandMax = toOptionalNumber(data.priceBandMax)
  if (priceBandMax !== undefined && priceBandMax >= 0)
    payload.priceBandMax = priceBandMax
  if (data.openDate) payload.openDate = data.openDate
  if (data.closeDate) payload.closeDate = data.closeDate
  if (data.allotmentDate) payload.allotmentDate = data.allotmentDate
  if (data.listingDate) payload.listingDate = data.listingDate
  const listingPrice = toOptionalNumber(data.listingPrice)
  if (listingPrice !== undefined && listingPrice >= 0)
    payload.listingPrice = listingPrice
  const currentPrice = toOptionalNumber(data.currentPrice)
  if (currentPrice !== undefined && currentPrice >= 0)
    payload.currentPrice = currentPrice

  const docRef = await addDoc(iposRef, payload)
  return docRef.id
}

/**
 * Updates an existing IPO document.
 */
export async function updateIpo(
  userId: string,
  ipoId: string,
  data: Partial<{
    name: string
    companyName: string
    type: IpoType
    issuePrice: number
    priceBandMin?: number
    priceBandMax?: number
    lotSize: number
    openDate?: Timestamp | null
    closeDate?: Timestamp | null
    allotmentDate?: Timestamp | null
    listingDate?: Timestamp | null
    registrar?: string | null
    registrarUrl?: string | null
    notes: string
    archived: boolean
  }>
): Promise<void> {
  const ipoRef = doc(db, "users", userId, "ipos", ipoId)

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  }

  if (data.name !== undefined) {
    const trimmed = data.name.trim()
    if (!trimmed) throw new Error("IPO name cannot be empty")
    payload.name = trimmed
  }
  if (data.companyName !== undefined)
    payload.companyName = data.companyName.trim()
  if (data.type !== undefined) payload.type = data.type
  if (data.issuePrice !== undefined) {
    const issuePrice = toOptionalNumber(data.issuePrice)
    if (issuePrice === undefined || issuePrice < 0) {
      throw new Error("Invalid issue price")
    }
    payload.issuePrice = issuePrice
  }
  if (data.lotSize !== undefined) {
    const lotSize = toOptionalNumber(data.lotSize)
    if (lotSize === undefined || lotSize <= 0) {
      throw new Error("Invalid lot size")
    }
    payload.lotSize = lotSize
  }
  if (data.notes !== undefined) payload.notes = data.notes.trim()
  if (data.archived !== undefined) payload.archived = data.archived
  if (data.registrar !== undefined)
    payload.registrar = data.registrar?.trim() || null
  if (data.registrarUrl !== undefined)
    payload.registrarUrl = data.registrarUrl?.trim() || null

  if (data.priceBandMin !== undefined) {
    const priceBandMin = toOptionalNumber(data.priceBandMin)
    if (priceBandMin !== undefined && priceBandMin < 0) {
      throw new Error("Price band minimum cannot be negative")
    }
    payload.priceBandMin = priceBandMin ?? null
  }
  if (data.priceBandMax !== undefined) {
    const priceBandMax = toOptionalNumber(data.priceBandMax)
    if (priceBandMax !== undefined && priceBandMax < 0) {
      throw new Error("Price band maximum cannot be negative")
    }
    payload.priceBandMax = priceBandMax ?? null
  }
  if (data.openDate !== undefined) payload.openDate = data.openDate
  if (data.closeDate !== undefined) payload.closeDate = data.closeDate
  if (data.allotmentDate !== undefined)
    payload.allotmentDate = data.allotmentDate
  if (data.listingDate !== undefined) payload.listingDate = data.listingDate

  await updateDoc(ipoRef, payload)
}

/**
 * Updates public IPO fields from an external sync without affecting user notes or applications.
 */
export async function syncIpoPublicData(
  userId: string,
  ipoId: string,
  data: {
    name?: string
    companyName?: string
    symbol?: string
    isin?: string
    type?: IpoType
    issuePrice?: number
    priceBandMin?: number
    priceBandMax?: number
    lotSize?: number
    issueSize?: number
    openDate?: Timestamp
    closeDate?: Timestamp
    allotmentDate?: Timestamp
    listingDate?: Timestamp
    listingPrice?: number
    registrar?: string
    registrarUrl?: string
    lastSyncedAt: Timestamp
  }
): Promise<void> {
  const ipoRef = doc(db, "users", userId, "ipos", ipoId)

  const payload: Record<string, unknown> = {
    lastSyncedAt: data.lastSyncedAt,
    updatedAt: serverTimestamp(),
  }

  if (data.name !== undefined) payload.name = data.name.trim()
  if (data.companyName !== undefined)
    payload.companyName = data.companyName.trim()
  if (data.symbol !== undefined) payload.symbol = data.symbol.trim()
  if (data.isin !== undefined) payload.isin = data.isin.trim()
  if (data.registrar !== undefined) payload.registrar = data.registrar.trim()
  if (data.registrarUrl !== undefined)
    payload.registrarUrl = data.registrarUrl.trim()
  if (data.type !== undefined) payload.type = data.type
  if (data.issuePrice !== undefined && !isNaN(data.issuePrice)) {
    payload.issuePrice = Number(data.issuePrice)
  }
  if (data.lotSize !== undefined && !isNaN(data.lotSize)) {
    payload.lotSize = Number(data.lotSize)
  }
  if (data.issueSize !== undefined && !isNaN(data.issueSize)) {
    payload.issueSize = Number(data.issueSize)
  }
  if (data.priceBandMin !== undefined) {
    payload.priceBandMin =
      data.priceBandMin != null ? Number(data.priceBandMin) : null
  }
  if (data.priceBandMax !== undefined) {
    payload.priceBandMax =
      data.priceBandMax != null ? Number(data.priceBandMax) : null
  }
  if (data.openDate !== undefined) payload.openDate = data.openDate
  if (data.closeDate !== undefined) payload.closeDate = data.closeDate
  if (data.allotmentDate !== undefined)
    payload.allotmentDate = data.allotmentDate
  if (data.listingDate !== undefined) payload.listingDate = data.listingDate
  if (data.listingPrice !== undefined && !isNaN(data.listingPrice)) {
    payload.listingPrice = Number(data.listingPrice)
  }

  await updateDoc(ipoRef, payload)
}

/**
 * Toggles an IPO's archived state.
 */
export async function archiveIpo(
  userId: string,
  ipoId: string,
  archived: boolean
): Promise<void> {
  const ipoRef = doc(db, "users", userId, "ipos", ipoId)
  await updateDoc(ipoRef, {
    archived,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Permanently deletes an IPO document and all its associated applications.
 */
export async function deleteIpo(userId: string, ipoId: string): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeIpoId = assertValidDocId(ipoId, "ipoId")
  const ipoRef = doc(db, "users", safeUserId, "ipos", safeIpoId)
  const deletedApps = await deleteApplicationsByIpo(
    safeUserId,
    safeIpoId,
    ipoRef
  )
  if (deletedApps === 0) {
    await deleteDoc(ipoRef)
  }
}

/**
 * Updates market prices (listingPrice and currentPrice) for an IPO.
 */
export async function updateIpoPrices(
  userId: string,
  ipoId: string,
  prices: {
    listingPrice?: number
    currentPrice?: number
  }
): Promise<void> {
  const safeUserId = assertValidDocId(userId, "userId")
  const safeIpoId = assertValidDocId(ipoId, "ipoId")
  const ipoRef = doc(db, "users", safeUserId, "ipos", safeIpoId)
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  }

  if (prices.listingPrice !== undefined) {
    const listingPrice = toOptionalNumber(prices.listingPrice)
    if (listingPrice !== undefined && listingPrice < 0) {
      throw new Error("Listing price cannot be negative")
    }
    payload.listingPrice = listingPrice ?? null
  }
  if (prices.currentPrice !== undefined) {
    const currentPrice = toOptionalNumber(prices.currentPrice)
    if (currentPrice !== undefined && currentPrice < 0) {
      throw new Error("Current price cannot be negative")
    }
    payload.currentPrice = currentPrice ?? null
  }

  await updateDoc(ipoRef, payload)
}

export { getIpoApplicationsCount }
