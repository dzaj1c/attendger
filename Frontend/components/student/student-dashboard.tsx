"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Calendar, CheckCircle2, LogOut, User, Loader2, Info } from "lucide-react"
import { useRouter } from "next/navigation"
import { AttendanceCodeForm } from "@/components/student/attendance-code-form"
import { AttendanceHistory } from "@/components/student/attendance-history"
import { studentAPI, authAPI} from "@/lib/api"
import { EnrolledCourses } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export function StudentDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [courses, setCourses] = useState<EnrolledCourses[]>([])
  const [loading, setLoading] = useState(true)
  const hasLoadedRef = useRef(false)
  const [firstName, setFirstName] = useState<string>("Student")
  const [lastName, setLastName] = useState<string>("")

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true
      fetchEnrolledCourses()
    }
    const firstName = localStorage.getItem("firstName")
    const lastName = localStorage.getItem("lastName")
    setFirstName(firstName ? firstName : "Student")
    setLastName(lastName ? lastName : "")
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
      await authAPI.logout()
      router.push("/")
    } catch (error) {
      router.push("/") // Redirect anyway on error
    }
  }

  if (loading) {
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
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">{firstName} {lastName}</h2>
              <p className="text-sm text-muted-foreground">Dashboard</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Odjava
          </Button>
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
            <AttendanceHistory courses={courses}/>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}