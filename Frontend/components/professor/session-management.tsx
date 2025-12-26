// components/professor/session-management.tsx
"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, Copy, PlayCircle, StopCircle, Clock, Loader2 } from "lucide-react"
import { professorAPI } from "@/lib/api"
import { type Course, type CourseSession, type Attendance } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface SessionManagementProps {
  courses: Course[]
  onRefresh: () => void
}

export function SessionManagement({ courses, onRefresh }: SessionManagementProps) {
  const [selectedCourse, setSelectedCourse] = useState("")
  const [activeSession, setActiveSession] = useState<CourseSession | null>(null)
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(false)
  const [polling, setPolling] = useState(false)
  const { toast } = useToast()
  const activeSessionRef = useRef<number | null>(null)

  useEffect(() => {
    activeSessionRef.current = activeSession?.id || null
  }, [activeSession])

  useEffect(() => {
    const loadActiveSession = async () => {
      try {
        const sessions = await professorAPI.getActiveSessions()
        if (sessions.length > 0) {
          // Assuming the professor only manages one active session at a time in this UI
          const session = sessions[0]
          setActiveSession(session)
          setSelectedCourse(session.course.id.toString())
        }
      } catch (error) {
        console.error("Failed to load active sessions:", error)
      }
    }
    loadActiveSession()
  }, [])

  // Poll attendance every 3 seconds when session is active
  useEffect(() => {
    if (activeSession) {
      setPolling(true)
      const interval = setInterval(loadAttendance, 3000)
      return () => {
        clearInterval(interval)
        setPolling(false)
      }
    }
  }, [activeSession])

  const loadAttendance = async () => {
    if (!activeSession) return

    try {
      const data = await professorAPI.getSessionAttendance(activeSession.id)
      setAttendance(data)
    } catch (error) {
      console.error("Failed to load attendance:", error)
    }
  }

  const startSession = async () => {
    if (!selectedCourse) return

    try {
      setLoading(true)
      const session = await professorAPI.openSession(parseInt(selectedCourse))
      setActiveSession(session)
      setAttendance([])
      toast({
        title: "Sesija pokrenuta",
        description: "Studenti mogu prijaviti prisustvo",
      })
      onRefresh()
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće pokrenuti sesiju",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const stopSession = async () => {
    if (!activeSession) return

    try {
      setLoading(true)
      await professorAPI.closeSession(activeSession.id)
      toast({
        title: "Sesija zatvorena",
        description: `Prisustvo zabilježeno za ${attendance.filter(a => a.present).length} studenata`,
      })
      setActiveSession(null)
      activeSessionRef.current = null
      setAttendance([])
      onRefresh()
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće zatvoriti sesiju",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const copySessionId = () => {
    if (activeSession) {
      navigator.clipboard.writeText(activeSession.sessionCode)
      toast({
        title: "Kopirano",
        description: "ID sesije kopiran u clipboard",
      })
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("hr-BA", {
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  const presentStudents = attendance.filter(a => a.present)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upravljanje sesijom prisustva</CardTitle>
          <CardDescription>Pokrenite sesiju i pratite prisustvo studenata uživo</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Select value={selectedCourse} onValueChange={setSelectedCourse} disabled={!!activeSession}>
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
            <Button
              onClick={startSession}
              disabled={!selectedCourse || loading}
              className="w-full"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <PlayCircle className="w-4 h-4" />
              )}
              Pokreni sesiju prisustva
            </Button>
          ) : (
            <div className="space-y-4">
              <Alert className="bg-green-500/10 text-green-700 border-green-500/20 flex items-center justify-between">

                <div className="flex items-center justify-between">
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  <span>Sesija aktivna od {formatTime(activeSession.sessionStartTime)}</span>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={stopSession}
                  disabled={loading}
                  className="text-green-700 hover:text-green-800"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <StopCircle className="w-4 h-4" />
                  )}
                  Zatvori sesiju
                </Button>
              </Alert>

              <Card className="bg-muted/50">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">ID sesije za studente:</p>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-3xl font-bold tracking-wider">{activeSession.sessionCode}</span>
                      <Button size="sm" variant="outline" onClick={copySessionId}>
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
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Prisutni studenti ({presentStudents.length})</CardTitle>
                <CardDescription>
                  {polling ? "Uživo ažurirano" : "Učitavanje..."}
                </CardDescription>
              </div>
              {polling && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
            </div>
          </CardHeader>
          <CardContent>
            {presentStudents.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Nema prisutnih studenata
              </p>
            ) : (
              <div className="space-y-3">
                {presentStudents.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">
                      {record.student.firstName} {record.student.lastName}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-500/10 text-green-700 border-green-500/20">
                        Prisutan
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}