"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, Copy, PlayCircle, StopCircle, Clock } from "lucide-react"

interface Course {
  id: number
  name: string
  code: string
}

interface SessionManagementProps {
  courses: Course[]
}

export function SessionManagement({ courses }: SessionManagementProps) {
  const [selectedCourse, setSelectedCourse] = useState("")
  const [activeSession, setActiveSession] = useState<any>(null)
  const [presentStudents, setPresentStudents] = useState<any[]>([])

  const startSession = () => {
    const session = {
      code: Math.floor(100000 + Math.random() * 900000).toString(),
      startTime: new Date().toLocaleTimeString("hr-BA", { hour: "2-digit", minute: "2-digit" }),
    }
    setActiveSession(session)
    setPresentStudents([])

    // Simulate students marking attendance
    setTimeout(() => {
      setPresentStudents([
        { id: 1, name: "Emir Kapić", time: "10:15" },
        { id: 2, name: "Nedim Džajić", time: "10:16" },
        { id: 3, name: "Muaz Sikirić", time: "10:17" },
      ])
    }, 2000)
  }

  const stopSession = () => {
    setActiveSession(null)
  }

  const copyCode = () => {
    if (activeSession) {
      navigator.clipboard.writeText(activeSession.code)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upravljanje sesijom prisustva</CardTitle>
          <CardDescription>Pokrenite sesiju i pratite prisustvo studenata uživo</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger>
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

          {!activeSession ? (
            <Button onClick={startSession} disabled={!selectedCourse} className="w-full">
              <PlayCircle className="w-4 h-4 mr-2" />
              Pokreni sesiju prisustva
            </Button>
          ) : (
            <div className="space-y-4">
              <Alert className="bg-green-500/10 text-green-700 border-green-500/20">
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  <div className="flex items-center justify-between">
                    <span>Sesija aktivna od {activeSession.startTime}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={stopSession}
                      className="text-green-700 hover:text-green-800"
                    >
                      <StopCircle className="w-4 h-4 mr-2" />
                      Zatvori sesiju
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>

              <Card className="bg-muted/50">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Kod za studente:</p>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-3xl font-bold tracking-wider">{activeSession.code}</span>
                      <Button size="sm" variant="outline" onClick={copyCode}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>

      {activeSession && (
        <Card>
          <CardHeader>
            <CardTitle>Prisutni studenti ({presentStudents.length})</CardTitle>
            <CardDescription>Uživo ažurirano</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {presentStudents.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="font-medium">{student.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {student.time}
                    </div>
                    <Badge className="bg-green-500/10 text-green-700 border-green-500/20">Prisutan</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
