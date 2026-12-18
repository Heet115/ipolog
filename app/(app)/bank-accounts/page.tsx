"use client"

import { Suspense, useState, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Plus, Landmark, AlertTriangle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty"
import { BankAccountDialog } from "@/components/bank-accounts/bank-account-dialog"
import { usePageTitle } from "@/hooks/use-page-title"
import { BankAccountList } from "@/components/bank-accounts/bank-account-list"
import { BankListSkeleton } from "@/components/bank-accounts/bank-skeleton"
import { toast } from "@/components/ui/toast"
import { useAuth } from "@/lib/firebase/auth-context"
import { getBankAccounts } from "@/lib/firebase/bank-accounts"
import { getApplications } from "@/lib/firebase/applications"
import { getIpos } from "@/lib/firebase/ipos"
import type { BankAccount, Application, Ipo } from "@/types"

function AddBankQueryTrigger({ onTrigger }: { onTrigger: () => void }) {
  const searchParams = useSearchParams()
  const shouldAdd = searchParams.get("add") === "true"

  useEffect(() => {
    if (shouldAdd) {
      onTrigger()
    }
  }, [shouldAdd, onTrigger])

  return null
}

export default function BankAccountsPage() {
  usePageTitle("Bank Accounts")
  const { user } = useAuth()

  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [ipos, setIpos] = useState<Ipo[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [fetchTrigger, setFetchTrigger] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [bankAccountToEdit, setBankAccountToEdit] =
    useState<BankAccount | null>(null)

  const reloadAll = useCallback(async () => {
    if (!user) return
    try {
      const [banksData, appsData, iposData] = await Promise.all([
        getBankAccounts(user.uid, true),
        getApplications(user.uid),
        getIpos(user.uid, true),
      ])
      const validIpoIds = new Set(iposData.map((i) => i.id))
      setBankAccounts(banksData)
      setApplications(appsData.filter((a) => validIpoIds.has(a.ipoId)))
      setIpos(iposData)
    } catch (err) {
      console.error("Failed to load bank accounts data:", err)
      toast.add({
        title: "Failed to refresh bank accounts",
        description:
          "Could not load the latest bank accounts data. Please try again.",
        type: "error",
      })
    }
  }, [user])

  useEffect(() => {
    let ignore = false
    if (!user) return

    Promise.all([
      getBankAccounts(user.uid, true),
      getApplications(user.uid),
      getIpos(user.uid, true),
    ])
      .then(([banksData, appsData, iposData]) => {
        if (!ignore) {
          const validIpoIds = new Set(iposData.map((i) => i.id))
          setBankAccounts(banksData)
          setApplications(appsData.filter((a) => validIpoIds.has(a.ipoId)))
          setIpos(iposData)
          setLoading(false)
        }
      })
      .catch((err) => {
        console.error("Failed to load bank accounts:", err)
        if (!ignore) {
          setFetchError(true)
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [user, fetchTrigger])

  const handleAddClick = useCallback(() => {
    setBankAccountToEdit(null)
    setDialogOpen(true)
  }, [])

  const handleEditClick = (bank: BankAccount) => {
    setBankAccountToEdit(bank)
    setDialogOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={null}>
        <AddBankQueryTrigger onTrigger={handleAddClick} />
      </Suspense>

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Bank Accounts
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage ASBA capital limits, UPI mandate IDs, and funding accounts
          </p>
        </div>
        <Button size="sm" onClick={handleAddClick} className="h-9 rounded-lg">
          <Plus data-icon="inline-start" />
          Add Bank Account
        </Button>
      </div>

      {fetchError ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertTriangle className="size-6 text-destructive" />
            </EmptyMedia>
            <EmptyTitle>Failed to load data</EmptyTitle>
            <EmptyDescription>
              Something went wrong while loading your bank accounts. Please
              check your connection and try again.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              size="sm"
              onClick={() => {
                setLoading(true)
                setFetchError(false)
                setFetchTrigger((prev) => prev + 1)
              }}
            >
              <RefreshCw data-icon="inline-start" className="size-3.5" />
              Retry
            </Button>
          </EmptyContent>
        </Empty>
      ) : loading ? (
        <BankListSkeleton />
      ) : bankAccounts.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Landmark />
            </EmptyMedia>
            <EmptyTitle>No bank accounts yet</EmptyTitle>
            <EmptyDescription>
              Add bank accounts (e.g. &quot;HDFC Bank •1234&quot;, &quot;SBI
              •5678&quot;) to link with your IPO applications.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" onClick={handleAddClick}>
              <Plus data-icon="inline-start" />
              Add First Bank Account
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <BankAccountList
          bankAccounts={bankAccounts}
          applications={applications}
          ipos={ipos}
          userId={user?.uid || ""}
          onEdit={handleEditClick}
          onRefresh={reloadAll}
        />
      )}

      {/* Add / Edit Dialog */}
      {user && (
        <BankAccountDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          userId={user.uid}
          bankAccountToEdit={bankAccountToEdit}
          onSuccess={reloadAll}
        />
      )}
    </div>
  )
}
