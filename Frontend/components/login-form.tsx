"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Loader2 } from "lucide-react"
import { authAPI } from "@/lib/api"

export function LoginForm() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const user = await authAPI.login({ username, password })
      await new Promise(resolve => setTimeout(resolve, 200));
      localStorage.setItem("firstName", user.firstName);
      localStorage.setItem("lastName", user.lastName);
      // If backend requires initial password change, redirect to change-password
      if (user.mustChangePassword) {
        router.push('/change-password')
        return;
      }
      // Redirect based on role
      if (user.role === "ADMINISTRATOR" || user.role === "DEVELOPER") {
        router.push("/admin/dashboard")
      } else if (user.role === "PROFESSOR") {
        router.push("/professor/dashboard")
      } else if (user.role === "STUDENT") {
        router.push("/student/dashboard")
      } else {
        // Fallback for unknown roles
        router.push("/dashboard")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pogrešno korisničko ime ili lozinka")
    } finally {
      setLoading(false)
    }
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
            <Label htmlFor="username">Korisničko ime</Label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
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
              disabled={loading}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {loading ? "Prijava u toku..." : "Prijavi se"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}