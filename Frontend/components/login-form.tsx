"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { authAPI } from "@/lib/api"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"

import Link from "next/link"

export function LoginForm() {
  const router = useRouter()
  const { login } = useAuth()
  const { toast } = useToast()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const user = await authAPI.login({ email, password })
      login(user)

      toast({
        title: "Uspješna prijava",
        description: `Dobrodošli nazad, ${user.firstName}!`,
      })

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
      const errorMessage = err instanceof Error ? err.message : "Neispravan email ili lozinka";
      setError(errorMessage)
      toast({
        title: "Greška",
        description: errorMessage,
        variant: "destructive",
      })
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
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Lozinka</Label>
              <Link
                href="/password-reset/request"
                className="text-xs text-muted-foreground hover:text-primary transition-colors duration-200"
                tabIndex={-1}
              >
                Zaboravili ste lozinku?
              </Link>
            </div>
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
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Prijavi se"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}