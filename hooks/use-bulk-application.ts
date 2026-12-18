"use client"

import { useState, useMemo, useCallback } from "react"
import { toast } from "@/components/ui/toast"
import { createApplicationsBatch } from "@/lib/firebase/applications"
import { sortAccounts } from "@/lib/firebase/accounts"
import {
  calculateSharesApplied,
  calculateAmountApplied,
} from "@/lib/calculations/financials"
import {
  getCategoryMinLots,
  getCategoryGroup,
  type CategoryGroup,
} from "@/lib/calculations/categories"
import type {
  Ipo,
  ApplicationAccount,
  BankAccount,
  Application,
  ApplicationCategory,
} from "@/types"

export interface AccountConfig {
  accountId: string
  bankAccountId: string
  lots: number
  category: ApplicationCategory
}

export type BulkAppSortColumn =
  "account" | "bank" | "category" | "lots" | "amount" | null

interface UseBulkApplicationProps {
  userId: string
  ipo: Ipo
  existingApplications: Application[]
  accounts: ApplicationAccount[]
  bankAccounts: BankAccount[]
  onSuccess: () => void
}

export function useBulkApplication({
  userId,
  ipo,
  existingApplications,
  accounts,
  bankAccounts,
  onSuccess,
}: UseBulkApplicationProps) {
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([])
  const [defaultCategory, setDefaultCategory] =
    useState<ApplicationCategory>("retail")
  const [defaultBankId, setDefaultBankId] = useState<string>(
    bankAccounts.find((b) => !b.archived)?.id || ""
  )
  const [defaultLots, setDefaultLots] = useState<number>(1)
  const [accountConfigs, setAccountConfigs] = useState<
    Record<string, AccountConfig>
  >({})
  const [sortColumn, setSortColumn] = useState<BulkAppSortColumn>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hideAppliedAccounts, setHideAppliedAccounts] = useState(false)

  const toggleSort = useCallback(
    (col: "account" | "bank" | "category" | "lots" | "amount") => {
      if (sortColumn !== col) {
        setSortColumn(col)
        setSortDirection("asc")
      } else if (sortDirection === "asc") {
        setSortDirection("desc")
      } else {
        setSortColumn(null)
      }
    },
    [sortColumn, sortDirection]
  )

  // Map of accountId -> Set of CategoryGroup already applied for this IPO
  const appliedGroupsByAccount = useMemo(() => {
    const map = new Map<string, Set<CategoryGroup>>()
    for (const app of existingApplications) {
      const group = getCategoryGroup(app.category || "retail")
      const set = map.get(app.accountId) || new Set<CategoryGroup>()
      set.add(group)
      map.set(app.accountId, set)
    }
    return map
  }, [existingApplications])

  // Map of accountId -> list of ApplicationCategory already applied
  const appliedCategoriesByAccount = useMemo(() => {
    const map = new Map<string, ApplicationCategory[]>()
    for (const app of existingApplications) {
      const list = map.get(app.accountId) || []
      list.push(app.category || "retail")
      map.set(app.accountId, list)
    }
    return map
  }, [existingApplications])

  // Check if an account has already applied in a category's group
  const isAccountAppliedForCategory = useCallback(
    (accountId: string, category: ApplicationCategory) => {
      const grp = getCategoryGroup(category)
      return appliedGroupsByAccount.get(accountId)?.has(grp) || false
    },
    [appliedGroupsByAccount]
  )

  // Accounts that have applied for the CURRENT defaultCategory group (for Step 1 dynamic disable state)
  const appliedAccountIds = useMemo(() => {
    const ids = new Set<string>()
    const currentGroup = getCategoryGroup(defaultCategory)
    appliedGroupsByAccount.forEach((groups, accId) => {
      if (groups.has(currentGroup)) {
        ids.add(accId)
      }
    })
    return ids
  }, [appliedGroupsByAccount, defaultCategory])

  const activeAccounts = useMemo(
    () => sortAccounts(accounts.filter((a) => !a.archived)),
    [accounts]
  )
  const myAccounts = useMemo(
    () => activeAccounts.filter((a) => a.type === "my"),
    [activeAccounts]
  )
  const otherAccounts = useMemo(
    () => activeAccounts.filter((a) => a.type === "other"),
    [activeAccounts]
  )
  const activeBankAccounts = useMemo(
    () => bankAccounts.filter((b) => !b.archived),
    [bankAccounts]
  )

  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts]
  )
  const bankAccountMap = useMemo(
    () => new Map(bankAccounts.map((b) => [b.id, b])),
    [bankAccounts]
  )

  // Track potential ASBA limit breaches for bank accounts in this application batch
  const bankAsbaBreaches = useMemo(() => {
    const breaches: Array<{
      bank: BankAccount
      currentBlocked: number
      newBlocked: number
      totalAfter: number
      limit: number
      exceededAmount: number
    }> = []

    const newAmountByBank = new Map<string, number>()
    for (const id of selectedAccountIds) {
      const cfg = accountConfigs[id]
      const lots = cfg?.lots || defaultLots
      const bankId = cfg?.bankAccountId || defaultBankId
      if (!bankId) continue
      const amount = calculateAmountApplied(lots, ipo.lotSize, ipo.issuePrice)
      newAmountByBank.set(bankId, (newAmountByBank.get(bankId) || 0) + amount)
    }

    const existingPendingByBank = new Map<string, number>()
    for (const app of existingApplications) {
      if (app.status === "pending" && app.bankAccountId) {
        existingPendingByBank.set(
          app.bankAccountId,
          (existingPendingByBank.get(app.bankAccountId) || 0) +
            (app.amountApplied || 0)
        )
      }
    }

    newAmountByBank.forEach((newAmt, bankId) => {
      const bank = bankAccountMap.get(bankId)
      if (!bank || !bank.asbaLimit || bank.asbaLimit <= 0) return
      const currentBlocked = existingPendingByBank.get(bankId) || 0
      const totalAfter = currentBlocked + newAmt
      if (totalAfter > bank.asbaLimit) {
        breaches.push({
          bank,
          currentBlocked,
          newBlocked: newAmt,
          totalAfter,
          limit: bank.asbaLimit,
          exceededAmount: totalAfter - bank.asbaLimit,
        })
      }
    })

    return breaches
  }, [
    selectedAccountIds,
    accountConfigs,
    defaultLots,
    defaultBankId,
    existingApplications,
    bankAccountMap,
    ipo.lotSize,
    ipo.issuePrice,
  ])

  const allAccountsAlreadyApplied =
    activeAccounts.length > 0 &&
    activeAccounts.every((a) =>
      isAccountAppliedForCategory(a.id, defaultCategory)
    )

  const toggleAccountSelection = useCallback(
    (accountId: string) => {
      if (isAccountAppliedForCategory(accountId, defaultCategory)) return

      if (selectedAccountIds.includes(accountId)) {
        setSelectedAccountIds((prev) => prev.filter((id) => id !== accountId))
        setAccountConfigs((cfg) => {
          const updated = { ...cfg }
          delete updated[accountId]
          return updated
        })
      } else {
        setSelectedAccountIds((prev) =>
          prev.includes(accountId) ? prev : [...prev, accountId]
        )
        setAccountConfigs((cfg) => ({
          ...cfg,
          [accountId]: {
            accountId,
            bankAccountId: defaultBankId,
            lots: defaultLots,
            category: defaultCategory,
          },
        }))
      }
    },
    [
      selectedAccountIds,
      isAccountAppliedForCategory,
      defaultBankId,
      defaultLots,
      defaultCategory,
    ]
  )

  const selectAccountsFromGroup = useCallback(
    (targetAccounts: ApplicationAccount[]) => {
      const available = targetAccounts
        .filter((a) => !isAccountAppliedForCategory(a.id, defaultCategory))
        .map((a) => a.id)

      setSelectedAccountIds((prev) =>
        Array.from(new Set([...prev, ...available]))
      )
      setAccountConfigs((cfg) => {
        const nextCfg = { ...cfg }
        for (const id of available) {
          if (!nextCfg[id]) {
            nextCfg[id] = {
              accountId: id,
              bankAccountId: defaultBankId,
              lots: defaultLots,
              category: defaultCategory,
            }
          }
        }
        return nextCfg
      })
    },
    [isAccountAppliedForCategory, defaultBankId, defaultLots, defaultCategory]
  )

  const selectAllMy = useCallback(
    () => selectAccountsFromGroup(myAccounts),
    [selectAccountsFromGroup, myAccounts]
  )

  const selectAllOther = useCallback(
    () => selectAccountsFromGroup(otherAccounts),
    [selectAccountsFromGroup, otherAccounts]
  )

  const selectAllAvailable = useCallback(() => {
    const available = activeAccounts
      .filter((a) => !isAccountAppliedForCategory(a.id, defaultCategory))
      .map((a) => a.id)

    setSelectedAccountIds(available)
    setAccountConfigs((cfg) => {
      const nextCfg = { ...cfg }
      for (const id of available) {
        if (!nextCfg[id]) {
          nextCfg[id] = {
            accountId: id,
            bankAccountId: defaultBankId,
            lots: defaultLots,
            category: defaultCategory,
          }
        }
      }
      return nextCfg
    })
  }, [
    activeAccounts,
    isAccountAppliedForCategory,
    defaultBankId,
    defaultLots,
    defaultCategory,
  ])

  const deselectAll = useCallback(() => {
    setSelectedAccountIds([])
    setAccountConfigs({})
  }, [])

  const applyGlobalCategory = useCallback(
    (cat: ApplicationCategory) => {
      setDefaultCategory(cat)
      const recommendedLots = getCategoryMinLots(
        cat,
        ipo.lotSize,
        ipo.issuePrice
      )
      setDefaultLots(recommendedLots)

      const eligible = selectedAccountIds.filter(
        (id) => !isAccountAppliedForCategory(id, cat)
      )
      const deselected = selectedAccountIds.length - eligible.length
      if (deselected > 0) {
        toast.add({
          title: `${deselected} account(s) deselected because they already applied in this quota.`,
          type: "warning",
        })
      }

      setSelectedAccountIds(eligible)

      setAccountConfigs((prev) => {
        const updated: Record<string, AccountConfig> = {}
        for (const id of eligible) {
          updated[id] = {
            accountId: id,
            bankAccountId: prev[id]?.bankAccountId || defaultBankId,
            lots: recommendedLots,
            category: cat,
          }
        }
        return updated
      })
    },
    [
      selectedAccountIds,
      ipo.lotSize,
      ipo.issuePrice,
      defaultBankId,
      isAccountAppliedForCategory,
    ]
  )

  const applyGlobalBank = useCallback(
    (bankId: string) => {
      setDefaultBankId(bankId)
      setAccountConfigs((prev) => {
        const updated: Record<string, AccountConfig> = {}
        for (const id of selectedAccountIds) {
          updated[id] = {
            accountId: id,
            bankAccountId: bankId,
            lots: prev[id]?.lots || defaultLots,
            category: prev[id]?.category || defaultCategory,
          }
        }
        return updated
      })
    },
    [selectedAccountIds, defaultLots, defaultCategory]
  )

  const applyGlobalLots = useCallback(
    (lots: number) => {
      const safeLots = Math.max(1, lots)
      setDefaultLots(safeLots)
      setAccountConfigs((prev) => {
        const updated: Record<string, AccountConfig> = {}
        for (const id of selectedAccountIds) {
          updated[id] = {
            accountId: id,
            bankAccountId: prev[id]?.bankAccountId || defaultBankId,
            lots: safeLots,
            category: prev[id]?.category || defaultCategory,
          }
        }
        return updated
      })
    },
    [selectedAccountIds, defaultBankId, defaultCategory]
  )

  const updateIndividualBank = useCallback(
    (accountId: string, bankId: string) => {
      setAccountConfigs((prev) => ({
        ...prev,
        [accountId]: {
          accountId,
          bankAccountId: bankId,
          lots: prev[accountId]?.lots || defaultLots,
          category: prev[accountId]?.category || defaultCategory,
        },
      }))
    },
    [defaultLots, defaultCategory]
  )

  const updateIndividualCategory = useCallback(
    (accountId: string, cat: ApplicationCategory) => {
      if (isAccountAppliedForCategory(accountId, cat)) {
        toast.add({
          title: `This account has already applied under the ${cat.toUpperCase()} category for this IPO.`,
          type: "warning",
        })
        return
      }

      const minLots = getCategoryMinLots(cat, ipo.lotSize, ipo.issuePrice)
      setAccountConfigs((prev) => {
        const currentLots = prev[accountId]?.lots || defaultLots
        return {
          ...prev,
          [accountId]: {
            accountId,
            bankAccountId: prev[accountId]?.bankAccountId || defaultBankId,
            lots: Math.max(currentLots, minLots),
            category: cat,
          },
        }
      })
    },
    [
      ipo.lotSize,
      ipo.issuePrice,
      defaultLots,
      defaultBankId,
      isAccountAppliedForCategory,
    ]
  )

  const updateIndividualLots = useCallback(
    (accountId: string, lots: number) => {
      const safeLots = Math.max(1, lots)
      setAccountConfigs((prev) => ({
        ...prev,
        [accountId]: {
          accountId,
          bankAccountId: prev[accountId]?.bankAccountId || defaultBankId,
          lots: safeLots,
          category: prev[accountId]?.category || defaultCategory,
        },
      }))
    },
    [defaultBankId, defaultCategory]
  )

  const handleProceedToStep2 = useCallback(() => {
    if (selectedAccountIds.length === 0) {
      setError("Please select at least one account to proceed.")
      return
    }

    if (activeBankAccounts.length === 0) {
      setError(
        "No bank accounts found. Please add a bank account before recording applications."
      )
      return
    }

    setError(null)
    setStep(2)
  }, [selectedAccountIds.length, activeBankAccounts.length])

  const executeSubmission = useCallback(async () => {
    setError(null)
    setLoading(true)

    try {
      if (selectedAccountIds.length === 0) {
        throw new Error("No accounts selected")
      }

      // Filter out any accounts that already have applications in the same category group (race condition / double-submit guard)
      const sanitizedAccountIds = selectedAccountIds.filter((id) => {
        const cat = accountConfigs[id]?.category || defaultCategory
        return !isAccountAppliedForCategory(id, cat)
      })

      if (sanitizedAccountIds.length === 0) {
        throw new Error(
          "All selected accounts have already applied under their chosen category for this IPO."
        )
      }

      for (const id of sanitizedAccountIds) {
        const cfg = accountConfigs[id]
        if (!cfg?.bankAccountId && !defaultBankId) {
          throw new Error("Please select a bank account for all applications.")
        }
      }

      const applicationsToCreate = sanitizedAccountIds.map((accountId) => {
        const cfg = accountConfigs[accountId]
        const lots = cfg?.lots || defaultLots
        const bankAccountId = cfg?.bankAccountId || defaultBankId
        const category = cfg?.category || defaultCategory

        const sharesApplied = calculateSharesApplied(lots, ipo.lotSize)
        const amountApplied = calculateAmountApplied(
          lots,
          ipo.lotSize,
          ipo.issuePrice
        )

        return {
          ipoId: ipo.id,
          accountId,
          bankAccountId,
          category,
          lotsApplied: lots,
          sharesApplied,
          amountApplied,
        }
      })

      await createApplicationsBatch(userId, applicationsToCreate)
      toast.add({
        title: `${applicationsToCreate.length} Applications recorded successfully`,
        type: "success",
      })
      onSuccess()
    } catch (err: unknown) {
      console.error(err)
      setError(
        err instanceof Error ? err.message : "Failed to create applications."
      )
    } finally {
      setLoading(false)
    }
  }, [
    selectedAccountIds,
    isAccountAppliedForCategory,
    accountConfigs,
    defaultBankId,
    defaultCategory,
    defaultLots,
    ipo,
    userId,
    onSuccess,
  ])

  const handleSubmit = useCallback(async () => {
    await executeSubmission()
  }, [executeSubmission])

  const totalLots = useMemo(
    () =>
      selectedAccountIds.reduce(
        (sum, id) => sum + (accountConfigs[id]?.lots || defaultLots),
        0
      ),
    [selectedAccountIds, accountConfigs, defaultLots]
  )

  const totalAmount = useMemo(
    () => totalLots * ipo.lotSize * ipo.issuePrice,
    [totalLots, ipo.lotSize, ipo.issuePrice]
  )

  const sortedSelectedAccountIds = useMemo(() => {
    if (!sortColumn) {
      return [...selectedAccountIds].sort((idA, idB) => {
        const accA = accountMap.get(idA)
        const accB = accountMap.get(idB)
        const ai = accA?.sortIndex ?? Number.MAX_SAFE_INTEGER
        const bi = accB?.sortIndex ?? Number.MAX_SAFE_INTEGER
        if (ai !== bi) return ai - bi
        const at = accA?.createdAt?.toMillis?.() ?? 0
        const bt = accB?.createdAt?.toMillis?.() ?? 0
        return at - bt
      })
    }

    const list = [...selectedAccountIds]
    list.sort((idA, idB) => {
      const accA = accountMap.get(idA)
      const accB = accountMap.get(idB)
      const cfgA = accountConfigs[idA]
      const cfgB = accountConfigs[idB]

      let res = 0
      if (sortColumn === "account") {
        res = (accA?.name || "").localeCompare(accB?.name || "")
      } else if (sortColumn === "bank") {
        const bankA = bankAccountMap.get(cfgA?.bankAccountId || defaultBankId)
        const bankB = bankAccountMap.get(cfgB?.bankAccountId || defaultBankId)
        res = (bankA?.bankName || "").localeCompare(bankB?.bankName || "")
      } else if (sortColumn === "category") {
        const catA = cfgA?.category || defaultCategory
        const catB = cfgB?.category || defaultCategory
        res = catA.localeCompare(catB)
      } else if (sortColumn === "lots") {
        const lotsA = cfgA?.lots || defaultLots
        const lotsB = cfgB?.lots || defaultLots
        res = lotsA - lotsB
      } else if (sortColumn === "amount") {
        const lotsA = cfgA?.lots || defaultLots
        const lotsB = cfgB?.lots || defaultLots
        res = lotsA - lotsB
      }

      return sortDirection === "asc" ? res : -res
    })
    return list
  }, [
    selectedAccountIds,
    sortColumn,
    sortDirection,
    accountMap,
    accountConfigs,
    bankAccountMap,
    defaultBankId,
    defaultLots,
    defaultCategory,
  ])

  const minShniLots = useMemo(
    () => getCategoryMinLots("shni", ipo.lotSize, ipo.issuePrice),
    [ipo.lotSize, ipo.issuePrice]
  )
  const minBhniLots = useMemo(
    () => getCategoryMinLots("bhni", ipo.lotSize, ipo.issuePrice),
    [ipo.lotSize, ipo.issuePrice]
  )
  const oneLotAmount = useMemo(
    () => ipo.lotSize * ipo.issuePrice,
    [ipo.lotSize, ipo.issuePrice]
  )

  return {
    step,
    setStep,
    selectedAccountIds,
    defaultCategory,
    defaultBankId,
    defaultLots,
    accountConfigs,
    sortColumn,
    sortDirection,
    toggleSort,
    loading,
    error,
    hideAppliedAccounts,
    setHideAppliedAccounts,
    appliedAccountIds,
    appliedCategoriesByAccount,
    isAccountAppliedForCategory,
    activeAccounts,
    myAccounts,
    otherAccounts,
    activeBankAccounts,
    accountMap,
    bankAccountMap,
    bankAsbaBreaches,
    allAccountsAlreadyApplied,
    toggleAccountSelection,
    selectAllMy,
    selectAllOther,
    selectAllAvailable,
    deselectAll,
    applyGlobalCategory,
    applyGlobalBank,
    applyGlobalLots,
    updateIndividualBank,
    updateIndividualCategory,
    updateIndividualLots,
    handleProceedToStep2,
    handleSubmit,
    executeSubmission,
    totalLots,
    totalAmount,
    sortedSelectedAccountIds,
    minShniLots,
    minBhniLots,
    oneLotAmount,
  }
}
