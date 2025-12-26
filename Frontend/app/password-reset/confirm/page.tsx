"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { authAPI } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

import { Suspense } from "react"

function ConfirmResetContent() {
  const params = useSearchParams()
  const token = params.get('token')
  const router = useRouter()
  const [newPassword, setNewPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (!token) {
      router.push('/')
    }
  }, [token, router])

  if (!token) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Token nedostaje");
      return;
    }
    setError('');
    setLoading(true);

    try {
      await authAPI.resetPassword({ token, newPassword })
      toast({
        title: 'Uspjeh',
        description: 'Lozinka uspješno postavljena'
      })
      setTimeout(() => router.push('/'), 800)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Greška'
      setError(errorMsg)
      toast({
        title: "Greška",
        description: errorMsg,
        variant: "destructive",
      })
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
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Postavi lozinku"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default function ConfirmResetPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <ConfirmResetContent />
    </Suspense>
  )
}
