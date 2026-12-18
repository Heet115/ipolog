"use client"

import * as React from "react"
import { Calendar as CalendarIcon, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface DatePickerProps {
  date?: Date | null
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

export function DatePicker({
  date,
  onDateChange,
  placeholder = "Select date",
  disabled = false,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  const formattedDate = date
    ? date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null

  return (
    <div className={cn("relative flex w-full min-w-0 items-center", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              disabled={disabled}
              className={cn(
                "h-9 w-full justify-start rounded-lg border border-input bg-background px-3 text-left text-sm font-normal transition-colors",
                "hover:border-border hover:bg-muted/30",
                "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
                open && "border-ring ring-2 ring-ring/30",
                date && !disabled ? "pr-9" : "",
                !date && "text-muted-foreground"
              )}
            />
          }
        >
          <CalendarIcon className="mr-2 size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{formattedDate || placeholder}</span>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto rounded-xl border border-border bg-popover p-0 shadow-lg"
          align="start"
        >
          <Calendar
            mode="single"
            selected={date || undefined}
            onSelect={(newDate) => {
              onDateChange?.(newDate)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>

      {date && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="absolute top-1/2 right-1.5 z-10 size-6 -translate-y-1/2 rounded-md p-0 text-muted-foreground hover:text-foreground"
          onClick={(e) => {
            e.stopPropagation()
            e.preventDefault()
            onDateChange?.(undefined)
          }}
          title="Clear date"
        >
          <X className="size-3" />
          <span className="sr-only">Clear date</span>
        </Button>
      )}
    </div>
  )
}
