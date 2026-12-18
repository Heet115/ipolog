"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, KeyRound, CheckCircle2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/lib/firebase/auth-context"
import { usePageTitle } from "@/hooks/use-page-title"
import { getAuthErrorMessage } from "@/lib/firebase/auth-errors"

export default function ForgotPasswordPage() {
  usePageTitle("Reset Password")
  const { sendPasswordReset } = useAuth()

  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email.trim()) {
      setError("Please enter your email address.")
      return
    }

    setError(null)
    setLoading(true)

    try {
      await sendPasswordReset(email.trim())
      setSuccess(true)
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || ""
      setError(getAuthErrorMessage(code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full rounded-2xl border-border/80 shadow-lg">
      <CardHeader className="gap-2 pb-2 text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <KeyRound className="size-6" aria-hidden="true" />
        </div>
        <CardTitle className="font-heading text-2xl font-bold tracking-tight">
          Reset password
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Enter the email registered with your account and we&apos;ll send you a
          password reset link
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 pt-2">
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success ? (
          <div className="flex flex-col gap-4">
            <Alert role="status" className="border-success/30 bg-success/10">
              <CheckCircle2 className="text-success" aria-hidden="true" />
              <AlertTitle className="font-semibold text-foreground">
                Reset link sent
              </AlertTitle>
              <AlertDescription className="text-muted-foreground">
                Check your inbox at{" "}
                <strong className="font-medium text-foreground">{email}</strong>{" "}
                and follow the instructions to set a new password.
              </AlertDescription>
            </Alert>

            <Button
              variant="outline"
              size="lg"
              className="h-11 w-full rounded-lg font-medium"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              <ArrowLeft data-icon="inline-start" />
              Back to Sign In
            </Button>
          </div>
        ) : (
          <>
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
                    disabled={loading}
                    aria-invalid={Boolean(error)}
                    required
                    autoComplete="email"
                    className="h-10"
                  />
                </Field>
              </FieldGroup>

              <Button
                type="submit"
                size="lg"
                className="h-11 w-full rounded-lg font-semibold shadow-xs"
                disabled={loading}
              >
                {loading && <Spinner data-icon="inline-start" />}
                {loading ? "Sending link…" : "Send Reset Link"}
              </Button>
            </form>

            <div className="text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Back to Sign In
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
