"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Search, Loader2, Edit2, Check, X } from "lucide-react"
import { professorAPI } from "@/lib/api"
import { type Course, type StudentAttendanceReport, type Attendance } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { format } from "date-fns"

interface AttendanceReportsProps {
  courses: Course[]
}

export function AttendanceReports({ courses }: AttendanceReportsProps) {
  const { toast } = useToast()
  const [selectedCourse, setSelectedCourse] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [reports, setReports] = useState<StudentAttendanceReport[]>([])
  const [loading, setLoading] = useState(false)

  // States for Editing Attendance
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [targetStudentName, setTargetStudentName] = useState("")
  const [studentSessions, setStudentSessions] = useState<Attendance[]>([])
  const [loadingSessions, setLoadingSessions] = useState(false)

  useEffect(() => {
    if (selectedCourse) {
      fetchAttendanceReport(parseInt(selectedCourse))
    } else {
      setReports([])
    }
  }, [selectedCourse])

  const fetchAttendanceReport = async (courseId: number) => {
    try {
      setLoading(true)
      const data = await professorAPI.getCourseAttendanceReport(courseId)
      setReports(data)
    } catch (err) {
      toast({
        title: "Greška",
        description: "Nije moguće učitati izvještaj",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // logic to fetch detailed sessions for a specific student
  const handleEditAttendance = async (report: StudentAttendanceReport) => {
    setTargetStudentName(`${report.firstName} ${report.lastName}`)
    setEditDialogOpen(true)
    setLoadingSessions(true)

    try {
      // 1. Get all sessions for this course
      const sessions = await professorAPI.getCourseSessions(parseInt(selectedCourse))

      // 2. For each session, get the attendance list and filter for this specific student
      // Note: In a production app, you'd ideally have an endpoint GET /attendance/student/{id}/course/{id}
      const sessionPromises = sessions.map(s => professorAPI.getSessionAttendance(s.id))
      const allAttendances = await Promise.all(sessionPromises)

      const studentSpecificAttendance = allAttendances
        .flat()
        .filter(a => a.student.index === report.studentIndex || (a.student.firstName === report.firstName && a.student.lastName === report.lastName))

      setStudentSessions(studentSpecificAttendance)
    } catch (err) {
      toast({ title: "Greška", description: "Neuspješno učitavanje sesija", variant: "destructive" })
    } finally {
      setLoadingSessions(false)
    }
  }

  const handleToggleAttendance = async (attendanceId: number, currentStatus: boolean) => {
    try {
      await professorAPI.updateAttendanceStatus(attendanceId, { present: !currentStatus })

      // Update local state for the dialog
      setStudentSessions(prev => prev.map(a =>
        a.id === attendanceId ? { ...a, present: !currentStatus } : a
      ))

      // Refresh the main report to update percentages
      fetchAttendanceReport(parseInt(selectedCourse))

      toast({ title: "Ažurirano", description: "Status prisustva je promijenjen." })
    } catch (err) {
      toast({ title: "Greška", description: "Izmjena nije uspjela", variant: "destructive" })
    }
  }

  const downloadCSV = () => {
    const course = courses.find(c => c.id.toString() === selectedCourse)
    const csvContent = [
      ["Ime", "Prezime", "Indeks", "Ukupno", "Prisutno", "Procenat"],
      ...filteredReports.map(r => [r.firstName, r.lastName, r.studentIndex, r.totalSessions, r.attendedSessions, `${r.attendancePercentage}%`])
    ].map(e => e.join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `izvjestaj_${course?.code}.csv`
    link.click()
  }

  const filteredReports = reports.filter(report =>
    `${report.firstName} ${report.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Izvještaji o prisustvu</CardTitle>
          <CardDescription>Analizirajte i preuzmite podatke o prisustvu</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Kurs</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger><SelectValue placeholder="Odaberite kurs" /></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.code} - {c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pretraga</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Ime studenta..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  disabled={!selectedCourse}
                />
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={downloadCSV}
            disabled={!selectedCourse || filteredReports.length === 0}
          >
            <Download className="w-4 h-4 mr-2" /> Preuzmi CSV
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Statistika po studentima</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin" /></div>
          ) : filteredReports.map((report, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-muted/50 transition-colors">
              <div>
                <h4 className="font-bold">{report.firstName} {report.lastName}</h4>
                <p className="text-sm text-muted-foreground">Indeks: {report.studentIndex} • {report.attendedSessions}/{report.totalSessions} dolazaka</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-xl font-bold">{report.attendancePercentage}%</span>
                </div>
                <Badge variant={report.attendancePercentage >= 80 ? "outline" : "destructive"}>
                  {report.attendancePercentage >= 80 ? "Zadovoljava" : "Ispod minimuma"}
                </Badge>
                <Button size="sm" variant="ghost" onClick={() => handleEditAttendance(report)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detaljno prisustvo: {targetStudentName}</DialogTitle>
          </DialogHeader>
          {loadingSessions ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
            <div className="space-y-2">
              {/* Added index (idx) to the map function */}
              {studentSessions.map((att, idx) => (
                <div key={att.id} className="flex justify-between items-center p-3 border rounded">
                  <div>
                    {/* Using idx + 1 for relative numbering */}
                    <span className="text-sm font-medium">Sesija #{idx + 1}</span>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(att.courseSession.sessionStartTime), "dd.MM.yyyy HH:mm")}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={att.present ? "default" : "outline"}
                    onClick={() => handleToggleAttendance(att.id, att.present)}
                  >
                    {att.present ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    {att.present ? "Prisutan" : "Odsutan"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}