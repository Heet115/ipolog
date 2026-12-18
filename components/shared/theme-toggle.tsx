"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import {
  ThemeToggler,
  type ThemeSelection,
  type Resolved,
} from "@animate-ui/react/primitives/effects/theme-toggler"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()

  return (
    <ThemeToggler
      theme={(theme as ThemeSelection) ?? "system"}
      resolvedTheme={(resolvedTheme as Resolved) ?? "light"}
      setTheme={setTheme}
      direction="ltr"
    >
      {({ resolved, toggleTheme }) => {
        const isDark = resolved === "dark"
        const nextTheme: Resolved = isDark ? "light" : "dark"

        return (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => toggleTheme(nextTheme)}
            title="Toggle theme (D)"
            aria-label={
              isDark ? "Switch to light theme" : "Switch to dark theme"
            }
            className="size-9 rounded-lg border-border/80 text-muted-foreground hover:text-foreground"
          >
            {isDark ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </Button>
        )
      }}
    </ThemeToggler>
  )
}
