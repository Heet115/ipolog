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
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { useAuth } from "@/lib/firebase/auth-context"
import { usePageTitle } from "@/hooks/use-page-title"
import { getAuthErrorMessage } from "@/lib/firebase/auth-errors"

export default function SignupPage() {
  usePageTitle("Sign Up")
  const {
    user,
    loading: authLoading,
    signUpWithEmail,
    signInWithGoogle,
  } = useAuth()
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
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

    if (!email.trim() || !password || !confirmPassword) {
      setError("Please fill in all required fields.")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setError(null)
    setLoading(true)

    try {
      await signUpWithEmail(email.trim(), password)
      toast.add({
        title: "Account created successfully",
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
  const mismatch = Boolean(confirmPassword) && password !== confirmPassword

  return (
    <Card className="w-full rounded-2xl border-border/80 shadow-lg">
      <CardHeader className="gap-2 pb-2 text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
          <TrendingUp className="size-6" aria-hidden="true" />
        </div>
        <CardTitle className="font-heading text-2xl font-bold tracking-tight">
          Create your account
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Start tracking multi-account IPO applications and partner splits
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
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <InputGroup className="h-10">
                <InputGroupInput
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                  aria-invalid={Boolean(password && password.length < 6)}
                  required
                  autoComplete="new-password"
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
              <FieldDescription>Minimum 6 characters required</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="confirmPassword">
                Confirm password
              </FieldLabel>
              <InputGroup className="h-10">
                <InputGroupInput
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={busy}
                  aria-invalid={mismatch}
                  required
                  autoComplete="new-password"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="size-8"
                  >
                    {showConfirmPassword ? (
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
            {loading ? "Creating account…" : "Create Account"}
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
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
