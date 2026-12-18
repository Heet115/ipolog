"use client"

import { useEffect } from "react"
import { usePageTitleContext } from "@/components/shared/page-title-context"

export function usePageTitle(title: string, options?: { breadcrumb?: string }) {
  const context = usePageTitleContext()
  const setCustomTitle = context?.setCustomTitle
  const breadcrumbText = options?.breadcrumb ?? title

  useEffect(() => {
    document.title = `${title} | IPOLOG`
    setCustomTitle?.(breadcrumbText)

    return () => {
      setCustomTitle?.(null)
    }
  }, [title, breadcrumbText, setCustomTitle])
}
