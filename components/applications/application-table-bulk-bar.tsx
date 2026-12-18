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
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center md:bottom-6">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : popTransition}
        className="pointer-events-auto flex max-w-full items-center gap-3 rounded-2xl border border-border/90 bg-card/95 px-4 py-2.5 shadow-xl backdrop-blur-md sm:gap-4"
      >
        <div className="flex items-center gap-2.5">
          <Badge
            variant="default"
            className="rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums"
          >
            {selectedCount}
          </Badge>
          <div className="flex flex-col text-xs">
            <span className="font-semibold text-foreground">
              {selectedCount} application{selectedCount > 1 ? "s" : ""} selected
            </span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {selectedLots} lots · {formatCurrency(selectedAmount)}
            </span>
          </div>
        </div>

        <div className="h-6 w-px bg-border/60" />

        <div className="flex items-center gap-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  size="xs"
                  disabled={updatingStatus}
                  className="h-8 gap-1.5 text-xs font-semibold"
                >
                  {updatingStatus ? (
                    <Spinner className="size-3.5" />
                  ) : (
                    <CheckCircle2 className="size-3.5 text-success-foreground" />
                  )}
                  Status
                  <ChevronDown className="size-3 opacity-60" />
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
            className="h-8 gap-1.5 text-xs font-semibold"
          >
            <Landmark className="size-3.5" />
            <span className="hidden sm:inline">Change</span> Bank
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={onDelete}
            className="h-8 gap-1.5 border-destructive/40 text-xs font-semibold text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-3.5" />
            Delete
          </Button>

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={onClearSelection}
            title="Clear selection"
            aria-label="Clear selection"
            className="size-8"
          >
            <X className="size-3.5" />
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
