"use client"

import { WorkflowSheet } from "@/components/ui/workflow-sheet"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { useBulkApplication } from "@/hooks/use-bulk-application"
import { BulkApplicationStepAccounts } from "@/components/applications/bulk-application-step-accounts"
import { BulkApplicationStepConfig } from "@/components/applications/bulk-application-step-config"
import { BulkApplicationPanModal } from "@/components/applications/bulk-application-pan-modal"
import { cn } from "@/lib/utils"
import type { Ipo, ApplicationAccount, BankAccount, Application } from "@/types"

interface BulkApplicationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  ipo: Ipo
  existingApplications: Application[]
  accounts: ApplicationAccount[]
  bankAccounts: BankAccount[]
  onSuccess: () => void
}

export function BulkApplicationDialog({
  open,
  onOpenChange,
  userId,
  ipo,
  existingApplications,
  accounts,
  bankAccounts,
  onSuccess,
}: BulkApplicationDialogProps) {
  return (
    <BulkApplicationSheet
      key={ipo.id}
      open={open}
      onOpenChange={onOpenChange}
      userId={userId}
      ipo={ipo}
      existingApplications={existingApplications}
      accounts={accounts}
      bankAccounts={bankAccounts}
      onCancel={() => onOpenChange(false)}
      onSuccess={() => {
        onOpenChange(false)
        onSuccess()
      }}
    />
  )
}

function BulkApplicationSheet({
  open,
  onOpenChange,
  userId,
  ipo,
  existingApplications,
  accounts,
  bankAccounts,
  onCancel,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  ipo: Ipo
  existingApplications: Application[]
  accounts: ApplicationAccount[]
  bankAccounts: BankAccount[]
  onCancel: () => void
  onSuccess: () => void
}) {
  const {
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
    showDuplicatePanConfirm,
    setShowDuplicatePanConfirm,
    appliedAccountIds,
    appliedCategoriesByAccount,
    isAccountAppliedForCategory,
    activeAccounts,
    myAccounts,
    otherAccounts,
    activeBankAccounts,
    accountMap,
    bankAsbaBreaches,
    intraBatchDuplicatePans,
    selectedPanConflictsWithApplied,
    problematicAccountIds,
    hasDuplicatePanIssues,
    allAccountsAlreadyApplied,
    getPanAppliedWarning,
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
  } = useBulkApplication({
    userId,
    ipo,
    existingApplications,
    accounts,
    bankAccounts,
    onSuccess,
  })

  return (
    <WorkflowSheet
      open={open}
      onOpenChange={onOpenChange}
      size="4xl"
      title={`Record Applications — ${ipo.name}`}
      badge={
        <Badge variant="outline" className="font-mono text-xs">
          Step {step} of 2
        </Badge>
      }
      description={
        step === 1
          ? "Select investor accounts, bidding quota category, and funding banks"
          : "Review individual lots, check ASBA limits, and submit batch"
      }
      bodyClassName="flex flex-col gap-4"
    >
      {/* Clean 2-Step Progress Strip */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/40 p-1.5 text-xs">
        <button
          type="button"
          onClick={() => step === 2 && setStep(1)}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 font-medium transition-colors",
            step === 1
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-primary/12 font-mono text-[11px] font-semibold text-primary">
            1
          </span>
          <span>Select Accounts</span>
        </button>
        <div
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 font-medium",
            step === 2
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground"
          )}
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-primary/12 font-mono text-[11px] font-semibold text-primary">
            2
          </span>
          <span>Configure &amp; Review</span>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" role="alert" className="rounded-xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {step === 1 && (
        <BulkApplicationStepAccounts
          activeAccounts={activeAccounts}
          myAccounts={myAccounts}
          otherAccounts={otherAccounts}
          selectedAccountIds={selectedAccountIds}
          appliedAccountIds={appliedAccountIds}
          appliedCategoriesByAccount={appliedCategoriesByAccount}
          allAccountsAlreadyApplied={allAccountsAlreadyApplied}
          hideAppliedAccounts={hideAppliedAccounts}
          onToggleHideAppliedAccounts={() =>
            setHideAppliedAccounts(!hideAppliedAccounts)
          }
          hasDuplicatePanIssues={hasDuplicatePanIssues}
          intraBatchDuplicatePans={intraBatchDuplicatePans}
          selectedPanConflictsWithApplied={selectedPanConflictsWithApplied}
          problematicAccountIds={problematicAccountIds}
          defaultCategory={defaultCategory}
          onApplyGlobalCategory={applyGlobalCategory}
          defaultLots={defaultLots}
          oneLotAmount={oneLotAmount}
          getPanAppliedWarning={getPanAppliedWarning}
          onToggleAccountSelection={toggleAccountSelection}
          onSelectAllMy={selectAllMy}
          onSelectAllOther={selectAllOther}
          onSelectAllAvailable={selectAllAvailable}
          onDeselectAll={deselectAll}
          onCancel={onCancel}
          onProceedToStep2={handleProceedToStep2}
        />
      )}

      {step === 2 && (
        <BulkApplicationStepConfig
          ipo={ipo}
          selectedAccountIds={selectedAccountIds}
          sortedSelectedAccountIds={sortedSelectedAccountIds}
          accountMap={accountMap}
          activeBankAccounts={activeBankAccounts}
          accountConfigs={accountConfigs}
          defaultCategory={defaultCategory}
          onApplyGlobalCategory={applyGlobalCategory}
          defaultBankId={defaultBankId}
          onApplyGlobalBank={applyGlobalBank}
          defaultLots={defaultLots}
          onApplyGlobalLots={applyGlobalLots}
          minShniLots={minShniLots}
          minBhniLots={minBhniLots}
          oneLotAmount={oneLotAmount}
          bankAsbaBreaches={bankAsbaBreaches}
          hasDuplicatePanIssues={hasDuplicatePanIssues}
          intraBatchDuplicatePans={intraBatchDuplicatePans}
          selectedPanConflictsWithApplied={selectedPanConflictsWithApplied}
          problematicAccountIds={problematicAccountIds}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onToggleSort={toggleSort}
          onUpdateIndividualBank={updateIndividualBank}
          onUpdateIndividualCategory={updateIndividualCategory}
          onUpdateIndividualLots={updateIndividualLots}
          isAccountAppliedForCategory={isAccountAppliedForCategory}
          totalLots={totalLots}
          totalAmount={totalAmount}
          loading={loading}
          onBack={() => setStep(1)}
          onSubmit={handleSubmit}
        />
      )}

      <BulkApplicationPanModal
        open={showDuplicatePanConfirm}
        onOpenChange={setShowDuplicatePanConfirm}
        loading={loading}
        intraBatchDuplicatePans={intraBatchDuplicatePans}
        selectedPanConflictsWithApplied={selectedPanConflictsWithApplied}
        onCancel={() => setShowDuplicatePanConfirm(false)}
        onConfirm={executeSubmission}
      />
    </WorkflowSheet>
  )
}
