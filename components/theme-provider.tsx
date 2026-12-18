"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"
import { AnimateUIProvider } from "@animate-ui/react/provider"
import {
  ThemeToggler,
  type ThemeSelection,
  type Resolved,
} from "@animate-ui/react/primitives/effects/theme-toggler"

interface AnimatedThemeContextValue {
  effective: ThemeSelection
  resolved: Resolved
  toggleTheme: (theme: ThemeSelection) => void
}

const AnimatedThemeContext =
  React.createContext<AnimatedThemeContextValue | null>(null)

export function useAnimatedTheme() {
  const ctx = React.useContext(AnimatedThemeContext)
  if (!ctx) {
    throw new Error("useAnimatedTheme must be used within ThemeProvider")
  }
  return ctx
}

function ThemeBridge({ children }: { children: React.ReactNode }) {
  const { theme, resolvedTheme, setTheme } = useTheme()

  return (
    <ThemeToggler
      theme={(theme as ThemeSelection) ?? "system"}
      resolvedTheme={(resolvedTheme as Resolved) ?? "light"}
      setTheme={setTheme}
      direction="ltr"
    >
      {({ effective, resolved, toggleTheme }) => (
        <AnimatedThemeScope
          effective={effective}
          resolved={resolved}
          toggleTheme={toggleTheme}
        >
          {children}
        </AnimatedThemeScope>
      )}
    </ThemeToggler>
  )
}

function AnimatedThemeScope({
  effective,
  resolved,
  toggleTheme,
  children,
}: AnimatedThemeContextValue & { children: React.ReactNode }) {
  const value = React.useMemo(
    () => ({ effective, resolved, toggleTheme }),
    [effective, resolved, toggleTheme]
  )

  return (
    <AnimatedThemeContext.Provider value={value}>
      <ThemeHotkey />
      {children}
    </AnimatedThemeContext.Provider>
  )
}

function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      <AnimateUIProvider reducedMotion="user">
        <ThemeBridge>{children}</ThemeBridge>
      </AnimateUIProvider>
    </NextThemesProvider>
  )
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolved, toggleTheme } = useAnimatedTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key.toLowerCase() !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      toggleTheme(resolved === "dark" ? "light" : "dark")
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [resolved, toggleTheme])

  return null
}

export { ThemeProvider }
