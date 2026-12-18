import {
  doc,
  getDoc,
  setDoc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore"
import type { User as FirebaseUser } from "firebase/auth"
import { db } from "@/lib/firebase/firebase"
import { assertValidDocId } from "@/lib/firebase/utils"

export interface UserProfile {
  uid: string
  email: string | null
  displayName?: string | null
  createdAt: unknown
  updatedAt: unknown
}

/**
 * Creates or updates the user profile document at users/{uid} in Firestore atomically.
 */
export async function createOrUpdateUserProfile(
  user: FirebaseUser
): Promise<void> {
  const uid = assertValidDocId(user.uid, "userId")
  const userRef = doc(db, "users", uid)

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(userRef)
    if (!snap.exists()) {
      tx.set(userRef, {
        uid,
        email: user.email ?? null,
        displayName: user.displayName?.trim() || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    } else {
      tx.set(
        userRef,
        {
          email: user.email ?? null,
          ...(user.displayName?.trim()
            ? { displayName: user.displayName.trim() }
            : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )
    }
  })
}

/**
 * Updates the user's display name in Firestore.
 */
export async function updateUserDisplayName(
  uid: string,
  displayName: string
): Promise<void> {
  const safeUid = assertValidDocId(uid, "userId")
  const trimmedName = displayName.trim()
  if (!trimmedName) {
    throw new Error("Display name cannot be empty")
  }
  const userRef = doc(db, "users", safeUid)
  await setDoc(
    userRef,
    {
      displayName: trimmedName,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

/**
 * Retrieves the user profile document from Firestore.
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const safeUid = assertValidDocId(uid, "userId")
  const userRef = doc(db, "users", safeUid)
  const snap = await getDoc(userRef)
  if (!snap.exists()) {
    return null
  }
  const data = snap.data()
  return {
    uid: typeof data.uid === "string" ? data.uid : snap.id,
    email: typeof data.email === "string" ? data.email : null,
    displayName: typeof data.displayName === "string" ? data.displayName : null,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  }
}
