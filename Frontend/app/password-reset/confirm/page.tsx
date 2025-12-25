"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { authAPI } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Loader2 } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"

export default function ConfirmResetPage() {
  const params = useSearchParams()
  const token = params.get('token') || ''
  const router = useRouter()
  const [newPassword, setNewPassword] = useState("")
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await authAPI.resetPassword({ token, newPassword })
      toast({ title: 'Uspjeh', description: 'Lozinka uspješno postavljena' })
      setTimeout(() => router.push('/'), 800)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Postavljanje nove lozinke</CardTitle>
        <CardDescription>Unesite novu lozinku</CardDescription>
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
            <Label htmlFor="newPassword">Nova lozinka</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <p className="text-xs text-muted-foreground mt-1">
            Lozinka mora sadržavati najmanje 8 znakova, jedno veliko i jedno malo slovo, cifru i specijalni znak.
          </p>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {loading ? "..." : "Postavi lozinku"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
