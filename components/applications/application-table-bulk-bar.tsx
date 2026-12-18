"use client"

import { motion } from "motion/react"
import {
  motionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion"
import {
  Landmark,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  X,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatCurrency } from "@/lib/utils/ipo"
import type { ApplicationStatus } from "@/types"

interface ApplicationTableBulkBarProps {
  selectedCount: number
  selectedLots: number
  selectedAmount: number
  updatingStatus: boolean
  hasActiveBankAccounts: boolean
  onBulkStatus: (status: ApplicationStatus) => void
  onChangeBank: () => void
  onDelete: () => void
  onClearSelection: () => void
}

export function ApplicationTableBulkBar({
  selectedCount,
  selectedLots,
  selectedAmount,
  updatingStatus,
  hasActiveBankAccounts,
  onBulkStatus,
  onChangeBank,
  onDelete,
  onClearSelection,
}: ApplicationTableBulkBarProps) {
  const reduceMotion = useShouldReduceMotion()
  const popTransition = useTempoTransition(motionTokens.spring.pop)

  if (selectedCount === 0) return null

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 flex justify-center sm:inset-x-4 md:bottom-6">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : popTransition}
        className="pointer-events-auto flex w-full max-w-md flex-col gap-2.5 rounded-2xl border border-border/90 bg-card/95 p-3 shadow-xl backdrop-blur-md sm:w-auto sm:max-w-full sm:flex-row sm:items-center sm:gap-3.5 sm:px-4 sm:py-2.5"
      >
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Badge
              variant="default"
              className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums"
            >
              {selectedCount}
            </Badge>
            <div className="flex min-w-0 flex-col text-xs">
              <span className="truncate font-semibold text-foreground">
                {selectedCount} application{selectedCount > 1 ? "s" : ""}{" "}
                selected
              </span>
              <span className="truncate font-mono text-[11px] text-muted-foreground tabular-nums">
                {selectedLots} lots · {formatCurrency(selectedAmount)}
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={onClearSelection}
            title="Clear selection"
            aria-label="Clear selection"
            className="size-7 shrink-0 rounded-lg text-muted-foreground hover:text-foreground sm:hidden"
          >
            <X className="size-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div className="hidden h-6 w-px bg-border/60 sm:block" />

        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  size="xs"
                  disabled={updatingStatus}
                  className="h-8 w-full justify-center gap-1.5 px-2 text-xs font-semibold sm:w-auto sm:px-2.5"
                >
                  {updatingStatus ? (
                    <Spinner className="size-3.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="size-3.5 shrink-0 text-success-foreground" />
                  )}
                  <span className="truncate">Status</span>
                  <ChevronDown className="size-3 shrink-0 opacity-60" />
                </Button>
              }
            />
            <DropdownMenuContent align="center" className="w-48 text-xs">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => onBulkStatus("allotted")}>
                  <CheckCircle2
                    data-icon="inline-start"
                    className="text-success"
                  />
                  Mark Allotted
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkStatus("not_allotted")}>
                  <XCircle
                    data-icon="inline-start"
                    className="text-muted-foreground"
                  />
                  Mark Not Allotted
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkStatus("pending")}>
                  <Clock
                    data-icon="inline-start"
                    className="text-warning-foreground"
                  />
                  Revert to Pending
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="xs"
            onClick={onChangeBank}
            disabled={!hasActiveBankAccounts}
            className="h-8 w-full justify-center gap-1.5 px-2 text-xs font-semibold sm:w-auto sm:px-2.5"
          >
            <Landmark className="size-3.5 shrink-0" />
            <span className="truncate">
              <span className="hidden sm:inline">Change </span>Bank
            </span>
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={onDelete}
            className="h-8 w-full justify-center gap-1.5 border-destructive/40 px-2 text-xs font-semibold text-destructive hover:bg-destructive/10 sm:w-auto sm:px-2.5"
          >
            <Trash2 className="size-3.5 shrink-0" />
            <span className="truncate">Delete</span>
          </Button>

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={onClearSelection}
            title="Clear selection"
            aria-label="Clear selection"
            className="hidden size-8 shrink-0 sm:inline-flex"
          >
            <X className="size-3.5" />
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
