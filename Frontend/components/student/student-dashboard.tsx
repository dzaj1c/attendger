"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Calendar, CheckCircle2, Loader2, Info, GraduationCap } from "lucide-react"
import { AttendanceCodeForm } from "@/components/student/attendance-code-form"
import { AttendanceHistory } from "@/components/student/attendance-history"
import { studentAPI } from "@/lib/api"
import { EnrolledCourses } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"

import { UserMenu } from "@/components/user-menu"

export function StudentDashboard() {
  const { toast } = useToast()
  const { user, logout, loading: authLoading } = useAuth()
  const [courses, setCourses] = useState<EnrolledCourses[]>([])
  const [loading, setLoading] = useState(true)
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true
      fetchEnrolledCourses()
    }
  }, [])

  const fetchEnrolledCourses = async () => {
    try {
      setLoading(true)
      const enrolledCourses = await studentAPI.getMyCourses()
      setCourses(enrolledCourses)
    } catch (err) {
      console.error("Error fetching courses:", err)
      toast({
        title: "Greška",
        description: err instanceof Error ? err.message : "Nije moguće učitati kurseve",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      toast({
        title: "Odjavljeni ste",
        description: "Uspješno ste se odjavili sa sistema",
      })
    } catch (error) {
      toast({
        title: "Greška",
        description: "Nije moguće odjaviti se",
        variant: "destructive",
      })
    }
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="font-semibold text-xl flex items-center gap-2">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mr-1">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
            AttendGer
          </div>
          <UserMenu user={user} onLogout={handleLogout} />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dobrodošli</h1>
          <p className="text-muted-foreground">Pregledajte Vaše kurseve i registrujte prisustvo</p>
        </div>

        <Tabs defaultValue="attendance" className="space-y-6">
          <TabsList>
            <TabsTrigger value="courses">
              <BookOpen className="w-4 h-4 mr-2" />
              Moji kursevi
            </TabsTrigger>
            <TabsTrigger value="attendance">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Upis prisustva
            </TabsTrigger>
            <TabsTrigger value="history">
              <Calendar className="w-4 h-4 mr-2" />
              Historija
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="space-y-4">
            {courses.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Info className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium">Nemate upisanih kurseva</h3>
                  <p className="text-sm text-muted-foreground max-w-xs mt-1">
                    Trenutno niste registrovani ni na jedan predmet. Kontaktirajte administraciju ako je ovo greška.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                  <Card key={course.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <Badge variant="secondary">{course.code}</Badge>
                        <Badge variant="outline" className="bg-green-500/10 text-green-700 border-green-500/20">
                          Upisan
                        </Badge>
                      </div>
                      <CardTitle className="mt-4">{course.name}</CardTitle>
                      <CardDescription>
                        Prof. {course.professor.user.firstName} {course.professor.user.lastName}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="attendance">
            <AttendanceCodeForm courses={courses} />
          </TabsContent>

          <TabsContent value="history">
            <AttendanceHistory courses={courses} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}