"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, AlertCircle } from "lucide-react"

interface Course {
  id: number
  name: string
  code: string
}

interface AttendanceCodeFormProps {
  courses: Course[]
}

export function AttendanceCodeForm({ courses }: AttendanceCodeFormProps) {
  const [selectedCourse, setSelectedCourse] = useState("")
  const [code, setCode] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)
    setLoading(true)

    // Simulate API call
    setTimeout(() => {
      if (code === "123456") {
        setSuccess(true)
        setCode("")
        setSelectedCourse("")
      } else {
        setError("Neispravan kod ili sesija nije aktivna")
      }
      setLoading(false)
    }, 1000)
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Upis prisustva</CardTitle>
        <CardDescription>Odaberite kurs i unesite kod koji je profesor podijelio</CardDescription>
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
            <Label htmlFor="course">Kurs</Label>
            <Select value={selectedCourse} onValueChange={setSelectedCourse} required>
              <SelectTrigger id="course">
                <SelectValue placeholder="Odaberite kurs" />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id.toString()}>
                    {course.code} - {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Kod prisustva</Label>
            <Input
              id="code"
              type="text"
              placeholder="Unesite 6-cifreni kod"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              required
            />
            <p className="text-xs text-muted-foreground">Demo kod: 123456</p>
          </div>

          <Button type="submit" disabled={loading || !selectedCourse || !code}>
            {loading ? "Upis u toku..." : "Evidentiraj prisustvo"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
