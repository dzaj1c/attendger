"use client"

import { useState } from "react"
import { authAPI } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

export default function RequestResetPage() {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await authAPI.requestPasswordReset({ email })
      const successMsg = 'Ako postoji račun s tim emailom, poslat ćemo uputstvo.'
      setMessage(successMsg)
      toast({
        title: "Zahtjev poslan",
        description: successMsg,
      })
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
        <CardTitle>Reset lozinke</CardTitle>
        <CardDescription>Unesite vaš email za reset lozinke</CardDescription>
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

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Pošalji uputstvo"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
