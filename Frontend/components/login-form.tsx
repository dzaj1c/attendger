"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { TwoFactorVerification } from "@/components/two-factor-verification"
import { TwoFactorSetup } from "@/components/two-factor-setup"

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false)
  const [needsTwoFactorSetup, setNeedsTwoFactorSetup] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Simulated authentication - replace with actual API call
    setTimeout(() => {
      // Demo credentials
      if (email === "student@example.com" && password === "student") {
        router.push("/student/dashboard")
      } else if (email === "profesor@example.com" && password === "profesor") {
        router.push("/professor/dashboard")
      } else if (email === "admin@example.com" && password === "admin") {
        setRequiresTwoFactor(true)
        setLoading(false)
      } else if (email === "newadmin@example.com" && password === "admin") {
        setNeedsTwoFactorSetup(true)
        setLoading(false)
      } else {
        setError("Pogrešna email adresa ili lozinka")
        setLoading(false)
      }
    }, 1000)
  }

  const handleTwoFactorSuccess = () => {
    router.push("/admin/dashboard")
  }

  const handleTwoFactorCancel = () => {
    setRequiresTwoFactor(false)
    setEmail("")
    setPassword("")
  }

  const handleTwoFactorSetupComplete = () => {
    router.push("/admin/dashboard")
  }

  const handleTwoFactorSetupSkip = () => {
    setNeedsTwoFactorSetup(false)
    setEmail("")
    setPassword("")
  }

  if (needsTwoFactorSetup) {
    return <TwoFactorSetup onComplete={handleTwoFactorSetupComplete} onSkip={handleTwoFactorSetupSkip} />
  }

  if (requiresTwoFactor) {
    return <TwoFactorVerification onSuccess={handleTwoFactorSuccess} onCancel={handleTwoFactorCancel} />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prijava</CardTitle>
        <CardDescription>Unesite vaše pristupne podatke</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="ime.prezime@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Lozinka</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Prijava u toku..." : "Prijavi se"}
          </Button>

          <div className="text-xs text-muted-foreground mt-4 p-3 bg-muted/50 rounded-md">
            <p className="font-semibold mb-2">Demo pristupni podaci:</p>
            <p>Student: student@example.com / student</p>
            <p>Profesor: profesor@example.com / profesor</p>
            <p>Admin: admin@example.com / admin (2FA kod: 123456)</p>
            <p>Novi admin: newadmin@example.com / admin (2FA setup)</p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
