"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Eye, EyeOff, TrendingUp } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { useAuth } from "@/lib/firebase/auth-context"
import { getAuthErrorMessage } from "@/lib/firebase/auth-errors"
import { usePageTitle } from "@/hooks/use-page-title"

export default function LoginPage() {
  usePageTitle("Sign In")
  const {
    user,
    loading: authLoading,
    signInWithEmail,
    signInWithGoogle,
  } = useAuth()
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/dashboard")
    }
  }, [user, authLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.")
      return
    }

    setError(null)
    setLoading(true)

    try {
      await signInWithEmail(email.trim(), password)
      toast.add({
        title: "Signed in successfully",
        type: "success",
      })
      router.replace("/dashboard")
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || ""
      setError(getAuthErrorMessage(code))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    setGoogleLoading(true)

    try {
      await signInWithGoogle()
      toast.add({
        title: "Signed in with Google",
        type: "success",
      })
      router.replace("/dashboard")
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || ""
      if (code !== "auth/popup-closed-by-user") {
        setError(getAuthErrorMessage(code))
      }
    } finally {
      setGoogleLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[320px] items-center justify-center"
      >
        <Spinner className="size-6" />
      </div>
    )
  }

  const busy = loading || googleLoading

  return (
    <Card className="w-full rounded-2xl border-border/80 shadow-lg">
      <CardHeader className="gap-2 pb-2 text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
          <TrendingUp className="size-6" aria-hidden="true" />
        </div>
        <CardTitle className="font-heading text-2xl font-bold tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Sign in to manage your IPO applications, ASBA limits, and settlements
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 pt-2">
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email address</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
                aria-invalid={Boolean(error && !email.trim())}
                required
                autoComplete="email"
                className="h-10"
              />
            </Field>

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <InputGroup className="h-10">
                <InputGroupInput
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                  aria-invalid={Boolean(error && !password)}
                  required
                  autoComplete="current-password"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="size-8"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full rounded-lg font-semibold shadow-xs"
            disabled={busy}
          >
            {loading && <Spinner data-icon="inline-start" />}
            {loading ? "Signing in…" : "Sign In"}
          </Button>
        </form>

        <div className="relative flex items-center justify-center py-1">
          <Separator className="w-full" />
          <span className="absolute bg-card px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Or continue with
          </span>
        </div>

        <GoogleAuthButton
          onClick={handleGoogleSignIn}
          disabled={busy}
          loading={googleLoading}
        />

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
