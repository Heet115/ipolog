"use client"

import { useCallback, useMemo, useSyncExternalStore } from "react"

const LOCAL_STORAGE_EVENT = "ipolog:local-storage"

function subscribeLocalStorage(callback: () => void) {
  if (typeof window === "undefined") return () => {}
  const handler = () => callback()
  window.addEventListener("storage", handler)
  window.addEventListener(LOCAL_STORAGE_EVENT, handler)
  return () => {
    window.removeEventListener("storage", handler)
    window.removeEventListener(LOCAL_STORAGE_EVENT, handler)
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const rawValue = useSyncExternalStore(
    subscribeLocalStorage,
    () => {
      try {
        return window.localStorage.getItem(key)
      } catch {
        return null
      }
    },
    () => null
  )

  const storedValue = useMemo(() => {
    if (rawValue === null) return initialValue
    try {
      return JSON.parse(rawValue) as T
    } catch (error) {
      console.warn(`Error parsing localStorage key "${key}":`, error)
      return initialValue
    }
  }, [key, rawValue, initialValue])

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      if (typeof window === "undefined") return
      try {
        const currentRaw = window.localStorage.getItem(key)
        const currentVal =
          currentRaw !== null ? (JSON.parse(currentRaw) as T) : initialValue
        const nextValue = value instanceof Function ? value(currentVal) : value
        window.localStorage.setItem(key, JSON.stringify(nextValue))
        window.dispatchEvent(new Event(LOCAL_STORAGE_EVENT))
      } catch (error) {
        console.warn(`Error writing localStorage key "${key}":`, error)
      }
    },
    [key, initialValue]
  )

  return [storedValue, setValue]
}
