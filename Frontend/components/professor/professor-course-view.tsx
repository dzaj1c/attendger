"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Users, Calendar, BarChart3, Loader2, CheckCircle2, XCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { Progress } from "@/components/ui/progress"
import { professorAPI} from "@/lib/api"
import {type Course, type CourseSession, type StudentAttendanceReport } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

interface ProfessorCourseViewProps {
  courseId: string
}

export function ProfessorCourseView({ courseId }: ProfessorCourseViewProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [course, setCourse] = useState<Course | null>(null)
  const [sessions, setSessions] = useState<CourseSession[]>([])
  const [reports, setReports] = useState<StudentAttendanceReport[]>([])
  const [loading, setLoading] = useState(true)

  const id = parseInt(courseId)

  useEffect(() => {
    fetchCourseData()
  }, [courseId])

  const fetchCourseData = async () => {
    try {
      setLoading(true)
      const [courses, sessionData, reportData] = await Promise.all([
        professorAPI.getCourses(),
        professorAPI.getCourseSessions(id),
        professorAPI.getCourseAttendanceReport(id)
      ])

      const foundCourse = courses.find(c => c.id === id)
      if (!foundCourse) throw new Error("Kurs nije pronađen")

      setCourse(foundCourse)
      setSessions(sessionData)
      setReports(reportData)
    } catch (err) {
      toast({
        title: "Greška",
        description: err instanceof Error ? err.message : "Nije moguće učitati podatke",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Calculate average attendance for the stat card
  const averageAttendance = reports.length > 0 
    ? reports.reduce((acc, curr) => acc + curr.attendancePercentage, 0) / reports.length 
    : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!course) return null

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => router.push("/professor/dashboard")} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Nazad na dashboard
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <Badge variant="secondary" className="mb-2">{course.code}</Badge>
              <h1 className="text-3xl font-bold">{course.name}</h1>
              <p className="text-muted-foreground mt-1">
                Profesor: {course.professor.firstName} {course.professor.lastName}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ukupno studenata</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reports.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Upisano na kurs</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ukupno sesija</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sessions.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Održano do danas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Prosječno prisustvo</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageAttendance.toFixed(1)}%</div>
              <Progress value={averageAttendance} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="students" className="space-y-6">
          <TabsList>
            <TabsTrigger value="students"><Users className="w-4 h-4 mr-2" />Studenti</TabsTrigger>
            <TabsTrigger value="sessions"><Calendar className="w-4 h-4 mr-2" />Sesije</TabsTrigger>
          </TabsList>

          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>Prisustvo studenata</CardTitle>
                <CardDescription>Individualni izvještaj za svakog studenta</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Indeks</TableHead>
                      <TableHead>Prisustvo (%)</TableHead>
                      <TableHead className="text-right">Sesije (P/U)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.studentIndex}>
                        <TableCell className="font-medium">{report.firstName} {report.lastName}</TableCell>
                        <TableCell>{report.studentIndex}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={report.attendancePercentage} className="w-20 h-2" />
                            <span className="text-xs">{report.attendancePercentage}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {report.attendedSessions} / {report.totalSessions}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions">
            <Card>
              <CardHeader>
                <CardTitle>Historija sesija</CardTitle>
                <CardDescription>Pregled svih otvorenih i zatvorenih sesija</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kod sesije</TableHead>
                      <TableHead>Početak</TableHead>
                      <TableHead>Kraj</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map((session) => (
                      <TableRow key={session.id}>
                        <TableCell className="font-mono font-bold">{session.sessionCode}</TableCell>
                        <TableCell>{format(new Date(session.sessionStartTime), "dd.MM.yyyy HH:mm")}</TableCell>
                        <TableCell>
                          {session.sessionEndTime 
                            ? format(new Date(session.sessionEndTime), "HH:mm") 
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {session.sessionEndTime ? (
                            <Badge variant="outline" className="text-muted-foreground">Zatvoreno</Badge>
                          ) : (
                            <Badge className="bg-green-500">Aktivno</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}