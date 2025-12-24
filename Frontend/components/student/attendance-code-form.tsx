"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { studentAPI} from "@/lib/api"
import {type EnrolledCourses, type Course} from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface AttendanceCodeFormProps {
  courses: EnrolledCourses[]
}

export function AttendanceCodeForm({ courses }: AttendanceCodeFormProps) {
  const { toast } = useToast()
  const [code, setCode] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)

    if (!code || code.length === 0) {
      setError("Molimo unesite kod")
      return
    }

    try {
      setLoading(true)
      
      await studentAPI.registerAttendance({
        sessionCode: code.trim()
      })
      
      setSuccess(true)
      setCode("")
      
      toast({
        title: "Uspjeh",
        description: "Prisustvo uspješno evidentirano!",
      })
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
      
    } catch (err) {
      console.error("Error registering attendance:", err)
      if(err instanceof Error && err.message === "Invalid session code"){
        setError("Neispravan kod ili sesija nije aktivna")
        err.message = "Neispravan kod ili sesija nije aktivna"
      }
      else {
        setError(err instanceof Error ? err.message : "Neispravan kod ili sesija nije aktivna")
      }
      
      toast({
        title: "Greška",
        description: err instanceof Error ? err.message : "Neispravan kod ili sesija nije aktivna",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Upis prisustva</CardTitle>
        <CardDescription>Unesite kod sesije koji je profesor podijelio</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {success && (
            <Alert className="bg-green-500/10 text-green-700 border-green-500/20">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>Prisustvo uspješno evidentirano!</AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="code">Kod sesije</Label>
            <Input
              id="code"
              type="text"
              placeholder="Unesite kod sesije"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={loading}
              required
            />
            <p className="text-xs text-muted-foreground">
              Profesor će podijeliti kod tokom predavanja
            </p>
          </div>

          <Button type="submit" disabled={loading || !code}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Upis u toku...
              </>
            ) : (
              "Evidentiraj prisustvo"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}