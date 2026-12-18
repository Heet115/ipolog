"use client"

import * as React from "react"
import { AnimateIcon } from "@animate-ui/react/icons"
import { Sun } from "@/components/animate-ui/icons/sun"
import { Moon } from "@/components/animate-ui/icons/moon"
import { useAnimatedTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { resolved, toggleTheme } = useAnimatedTheme()
  const isDark = resolved === "dark"
  const nextTheme = isDark ? "light" : "dark"

  return (
    <AnimateIcon animateOnHover animateOnTap asChild>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => toggleTheme(nextTheme)}
        title="Toggle theme (D)"
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        className="size-9 rounded-lg border-border/80 text-muted-foreground hover:text-foreground"
      >
        {isDark ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </Button>
    </AnimateIcon>
  )
}
