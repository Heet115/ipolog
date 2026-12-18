import type { ExternalIPO } from "@/lib/ipo/types"
import type { Ipo, IpoType } from "@/types"

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null }

interface FirestoreDocument {
  name: string
  fields?: Record<string, FirestoreValue>
}

export interface SerializedTimestamp {
  seconds: number
  nanoseconds: number
}

export interface ServerIpo
  extends Omit<
    Ipo,
    | "openDate"
    | "closeDate"
    | "allotmentDate"
    | "listingDate"
    | "lastSyncedAt"
    | "createdAt"
    | "updatedAt"
  > {
  openDate?: SerializedTimestamp
  closeDate?: SerializedTimestamp
  allotmentDate?: SerializedTimestamp
  listingDate?: SerializedTimestamp
  lastSyncedAt?: SerializedTimestamp
  createdAt?: SerializedTimestamp
  updatedAt?: SerializedTimestamp
}

function getProjectId(): string {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim()
  if (!projectId) {
    throw new Error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not configured")
  }
  return projectId
}

function getBaseUrl(userId: string): string {
  return `https://firestore.googleapis.com/v1/projects/${getProjectId()}/databases/(default)/documents/users/${encodeURIComponent(userId)}`
}

function parseIsoDateToIsoTimestamp(val?: string): string | undefined {
  if (!val) return undefined
  const cleanVal = val.trim().slice(0, 10)
  const parts = cleanVal.split("-")
  if (parts.length !== 3) return undefined
  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return undefined
  }
  const date = new Date(year, month - 1, day, 12, 0, 0)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined
  }
  return date.toISOString()
}

function serializedTimestampToIso(ts?: SerializedTimestamp): string | undefined {
  if (!ts || typeof ts.seconds !== "number") return undefined
  const ms = ts.seconds * 1000 + Math.floor((ts.nanoseconds || 0) / 1e6)
  const d = new Date(ms)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

function encodeValue(val: unknown): FirestoreValue | undefined {
  if (val === undefined) return undefined
  if (val === null) return { nullValue: null }
  if (typeof val === "boolean") return { booleanValue: val }
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return undefined
    return Number.isInteger(val)
      ? { integerValue: String(val) }
      : { doubleValue: val }
  }
  if (typeof val === "string") return { stringValue: val }
  if (val instanceof Date) return { timestampValue: val.toISOString() }
  if (typeof val === "object" && "timestampValue" in val) {
    return {
      timestampValue: String((val as { timestampValue: string }).timestampValue),
    }
  }
  return undefined
}

function decodeValue(val?: FirestoreValue): unknown {
  if (!val) return undefined
  if ("stringValue" in val) return val.stringValue
  if ("booleanValue" in val) return val.booleanValue
  if ("integerValue" in val) return Number(val.integerValue)
  if ("doubleValue" in val) return Number(val.doubleValue)
  if ("nullValue" in val) return undefined
  if ("timestampValue" in val) {
    const ms = Date.parse(val.timestampValue)
    if (Number.isNaN(ms)) return undefined
    return {
      seconds: Math.floor(ms / 1000),
      nanoseconds: (ms % 1000) * 1e6,
    } satisfies SerializedTimestamp
  }
  return undefined
}

function decodeIpoDocument(doc: FirestoreDocument): ServerIpo {
  const f = doc.fields || {}
  const get = (k: string) => decodeValue(f[k])
  const id = doc.name.split("/").pop() || ""
  const rawLot = get("lotSize")
  const lotSize = typeof rawLot === "number" && rawLot > 0 ? rawLot : 1

  return {
    id,
    userId: String(get("userId") || ""),
    name: String(get("name") || ""),
    companyName: String(get("companyName") || ""),
    symbol: (get("symbol") as string | undefined) || undefined,
    type: (get("type") === "sme" ? "sme" : "mainboard") as IpoType,
    issuePrice: Number(get("issuePrice") ?? 0),
    priceBandMin: get("priceBandMin") as number | undefined,
    priceBandMax: get("priceBandMax") as number | undefined,
    lotSize,
    issueSize: get("issueSize") as number | undefined,
    openDate: get("openDate") as SerializedTimestamp | undefined,
    closeDate: get("closeDate") as SerializedTimestamp | undefined,
    allotmentDate: get("allotmentDate") as SerializedTimestamp | undefined,
    listingDate: get("listingDate") as SerializedTimestamp | undefined,
    listingPrice: get("listingPrice") as number | undefined,
    currentPrice: get("currentPrice") as number | undefined,
    isin: (get("isin") as string | undefined) || undefined,
    registrar: (get("registrar") as string | undefined) || undefined,
    registrarUrl: (get("registrarUrl") as string | undefined) || undefined,
    source: get("source") === "api" ? "api" : "manual",
    provider: (get("provider") as string | undefined) || undefined,
    externalId: (get("externalId") as string | undefined) || undefined,
    lastSyncedAt: get("lastSyncedAt") as SerializedTimestamp | undefined,
    notes: String(get("notes") || ""),
    archived: Boolean(get("archived")),
    createdAt: get("createdAt") as SerializedTimestamp | undefined,
    updatedAt: get("updatedAt") as SerializedTimestamp | undefined,
  }
}

async function firestoreFetch(
  url: string,
  idToken: string,
  init?: RequestInit
): Promise<Response> {
  return fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
      ...(init?.headers || {}),
    },
    signal: AbortSignal.timeout(8000),
  })
}

export async function getIpoByIdServer(
  userId: string,
  ipoId: string,
  idToken: string
): Promise<ServerIpo | null> {
  const url = `${getBaseUrl(userId)}/ipos/${encodeURIComponent(ipoId)}`
  const res = await firestoreFetch(url, idToken, { method: "GET" })
  if (res.status === 404) return null
  if (!res.ok) {
    throw new Error(`Firestore read failed (${res.status})`)
  }
  const doc = (await res.json()) as FirestoreDocument
  return decodeIpoDocument(doc)
}

export async function findIpoByExternalIdServer(
  userId: string,
  provider: string,
  externalId: string,
  idToken: string
): Promise<ServerIpo | null> {
  const url = `${getBaseUrl(userId)}:runQuery`
  const res = await firestoreFetch(url, idToken, {
    method: "POST",
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "ipos" }],
        where: {
          compositeFilter: {
            op: "AND",
            filters: [
              {
                fieldFilter: {
                  field: { fieldPath: "provider" },
                  op: "EQUAL",
                  value: { stringValue: provider },
                },
              },
              {
                fieldFilter: {
                  field: { fieldPath: "externalId" },
                  op: "EQUAL",
                  value: { stringValue: externalId },
                },
              },
            ],
          },
        },
        limit: 1,
      },
    }),
  })

  if (!res.ok) {
    throw new Error(`Firestore query failed (${res.status})`)
  }

  const rows = (await res.json()) as Array<{ document?: FirestoreDocument }>
  const doc = rows.find((r) => r.document)?.document
  return doc ? decodeIpoDocument(doc) : null
}

export async function getActiveIposServer(
  userId: string,
  idToken: string
): Promise<ServerIpo[]> {
  const url = `${getBaseUrl(userId)}:runQuery`
  const res = await firestoreFetch(url, idToken, {
    method: "POST",
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "ipos" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "archived" },
            op: "EQUAL",
            value: { booleanValue: false },
          },
        },
      },
    }),
  })

  if (!res.ok) {
    throw new Error(`Firestore query failed (${res.status})`)
  }

  const rows = (await res.json()) as Array<{ document?: FirestoreDocument }>
  return rows
    .filter((r): r is { document: FirestoreDocument } => Boolean(r.document))
    .map((r) => decodeIpoDocument(r.document))
    .filter((ipo) => !ipo.archived)
}

export async function createIpoFromExternalServer(
  userId: string,
  externalIpo: ExternalIPO,
  idToken: string
): Promise<ServerIpo> {
  const nowIso = new Date().toISOString()
  const rawFields: Record<string, unknown> = {
    userId,
    name: externalIpo.name.trim(),
    companyName: externalIpo.companyName?.trim() || "",
    symbol: externalIpo.symbol?.trim() || undefined,
    isin: externalIpo.isin?.trim() || undefined,
    type: externalIpo.type,
    issuePrice: Number(externalIpo.issuePrice) || 0,
    priceBandMin: externalIpo.priceBandMin,
    priceBandMax: externalIpo.priceBandMax,
    lotSize: Number(externalIpo.lotSize) || 1,
    issueSize: externalIpo.issueSize,
    listingPrice: externalIpo.listingPrice,
    registrar: externalIpo.registrarName?.trim() || undefined,
    registrarUrl: externalIpo.registrarUrl?.trim() || undefined,
    source: "api",
    provider: externalIpo.provider || "upstox",
    externalId: externalIpo.externalId,
    notes: "",
    archived: false,
    lastSyncedAt: { timestampValue: nowIso },
    createdAt: { timestampValue: nowIso },
    updatedAt: { timestampValue: nowIso },
  }

  const openIso = parseIsoDateToIsoTimestamp(externalIpo.openDate)
  const closeIso = parseIsoDateToIsoTimestamp(externalIpo.closeDate)
  const allotmentIso = parseIsoDateToIsoTimestamp(externalIpo.allotmentDate)
  const listingIso = parseIsoDateToIsoTimestamp(externalIpo.listingDate)

  if (openIso) rawFields.openDate = { timestampValue: openIso }
  if (closeIso) rawFields.closeDate = { timestampValue: closeIso }
  if (allotmentIso) rawFields.allotmentDate = { timestampValue: allotmentIso }
  if (listingIso) rawFields.listingDate = { timestampValue: listingIso }

  const fields: Record<string, FirestoreValue> = {}
  for (const [k, v] of Object.entries(rawFields)) {
    const encoded = encodeValue(v)
    if (encoded) fields[k] = encoded
  }

  const url = `${getBaseUrl(userId)}/ipos`
  const res = await firestoreFetch(url, idToken, {
    method: "POST",
    body: JSON.stringify({ fields }),
  })

  if (!res.ok) {
    throw new Error(`Firestore create failed (${res.status})`)
  }

  const created = (await res.json()) as FirestoreDocument
  return decodeIpoDocument(created)
}

export async function syncIpoFromExternalServer(
  userId: string,
  existingIpo: ServerIpo,
  externalIpo: ExternalIPO,
  idToken: string
): Promise<ServerIpo> {
  const nowIso = new Date().toISOString()

  const openIso =
    parseIsoDateToIsoTimestamp(externalIpo.openDate) ??
    serializedTimestampToIso(existingIpo.openDate)
  const closeIso =
    parseIsoDateToIsoTimestamp(externalIpo.closeDate) ??
    serializedTimestampToIso(existingIpo.closeDate)
  const allotmentIso =
    parseIsoDateToIsoTimestamp(externalIpo.allotmentDate) ??
    serializedTimestampToIso(existingIpo.allotmentDate)
  const listingIso =
    parseIsoDateToIsoTimestamp(externalIpo.listingDate) ??
    serializedTimestampToIso(existingIpo.listingDate)

  const rawFields: Record<string, unknown> = {
    name: externalIpo.name.trim(),
    companyName: externalIpo.companyName?.trim() || "",
    symbol: externalIpo.symbol?.trim(),
    isin: externalIpo.isin?.trim(),
    type: externalIpo.type,
    issuePrice: Number(externalIpo.issuePrice) || existingIpo.issuePrice,
    priceBandMin: externalIpo.priceBandMin ?? null,
    priceBandMax: externalIpo.priceBandMax ?? null,
    lotSize: Number(externalIpo.lotSize) || existingIpo.lotSize,
    issueSize: externalIpo.issueSize,
    listingPrice: externalIpo.listingPrice || existingIpo.listingPrice,
    registrar:
      externalIpo.registrarName?.trim() || existingIpo.registrar || undefined,
    registrarUrl:
      externalIpo.registrarUrl?.trim() || existingIpo.registrarUrl || undefined,
    lastSyncedAt: { timestampValue: nowIso },
    updatedAt: { timestampValue: nowIso },
  }

  if (openIso) rawFields.openDate = { timestampValue: openIso }
  if (closeIso) rawFields.closeDate = { timestampValue: closeIso }
  if (allotmentIso) rawFields.allotmentDate = { timestampValue: allotmentIso }
  if (listingIso) rawFields.listingDate = { timestampValue: listingIso }

  const fields: Record<string, FirestoreValue> = {}
  const maskParams = new URLSearchParams()
  for (const [k, v] of Object.entries(rawFields)) {
    const encoded = encodeValue(v)
    if (encoded) {
      fields[k] = encoded
      maskParams.append("updateMask.fieldPaths", k)
    }
  }

  const url = `${getBaseUrl(userId)}/ipos/${encodeURIComponent(existingIpo.id)}?${maskParams.toString()}`
  const res = await firestoreFetch(url, idToken, {
    method: "PATCH",
    body: JSON.stringify({ fields }),
  })

  if (!res.ok) {
    throw new Error(`Firestore sync update failed (${res.status})`)
  }

  const updated = (await res.json()) as FirestoreDocument
  return decodeIpoDocument(updated)
}
