import { writeBatch, type WriteBatch } from "firebase/firestore"
import { db } from "@/lib/firebase/firebase"

const FIRESTORE_BATCH_LIMIT = 450

/**
 * Parses an unknown Firestore field into a finite number, returning undefined for null/undefined/NaN.
 */
export function toOptionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined
  const num = Number(value)
  return Number.isFinite(num) ? num : undefined
}

/**
 * Validates that a Firestore path segment (userId or docId) is a non-empty single segment.
 */
export function assertValidDocId(id: string, label = "Document ID"): string {
  const trimmed = typeof id === "string" ? id.trim() : ""
  if (!trimmed || trimmed.includes("/")) {
    throw new Error(`Invalid ${label}`)
  }
  return trimmed
}

/**
 * Checks whether a Firestore error is a missing composite index precondition failure.
 */
export function isMissingIndexError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false
  const code = (err as { code?: unknown }).code
  const message = (err as { message?: unknown }).message
  return (
    code === "failed-precondition" ||
    (typeof message === "string" && message.toLowerCase().includes("index"))
  )
}

/**
 * Executes an arbitrary number of batch mutations in <=450-operation Firestore WriteBatch chunks.
 */
export async function commitInChunks<T>(
  items: T[],
  applyOp: (batch: WriteBatch, item: T, index: number) => void,
  chunkSize = FIRESTORE_BATCH_LIMIT
): Promise<void> {
  if (items.length === 0) return
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize)
    const batch = writeBatch(db)
    chunk.forEach((item, offset) => applyOp(batch, item, i + offset))
    await batch.commit()
  }
}
