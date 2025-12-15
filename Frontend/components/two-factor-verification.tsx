"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Shield } from "lucide-react"

interface TwoFactorVerificationProps {
  onSuccess: () => void
  onCancel: () => void
}

export function TwoFactorVerification({ onSuccess, onCancel }: TwoFactorVerificationProps) {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Simulated 2FA verification - replace with actual API call
    setTimeout(() => {
      // Demo 2FA code: 123456
      if (code === "123456") {
        onSuccess()
      } else {
        setError("Neispravan kod. Molimo pokušajte ponovo.")
        setLoading(false)
        setCode("")
      }
    }, 1000)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
            <Shield className="w-5 h-5 text-primary" />
          </div>
        </div>
        <CardTitle>Dvofaktorska autentifikacija</CardTitle>
        <CardDescription>Unesite 6-cifreni kod za potvrdu identiteta</CardDescription>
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
            <Label htmlFor="code">Kod za autentifikaciju</Label>
            <Input
              id="code"
              type="text"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              maxLength={6}
              className="text-center text-2xl tracking-widest font-mono"
              required
              autoFocus
            />
            <p className="text-xs text-muted-foreground">Kod možete dobiti iz vaše autentifikacione aplikacije</p>
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              Otkaži
            </Button>
            <Button type="submit" className="flex-1" disabled={loading || code.length !== 6}>
              {loading ? "Verifikacija..." : "Potvrdi"}
            </Button>
          </div>

          <div className="text-xs text-muted-foreground mt-4 p-3 bg-muted/50 rounded-md">
            <p className="font-semibold mb-1">Demo 2FA kod:</p>
            <p className="font-mono">123456</p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
