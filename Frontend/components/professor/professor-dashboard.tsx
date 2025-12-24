// components/professor/professor-dashboard.tsx
"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, LogOut, User, Users, BarChart3, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { SessionManagement } from "@/components/professor/session-management"
import { AttendanceReports } from "@/components/professor/attendance-reports"
import { authAPI, professorAPI} from "@/lib/api"
import {type Course } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export function ProfessorDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [courses, setCourses] = useState<Course[]>([])
  const [professorName, setProfessorName] = useState("Profesor")
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true
      loadCourses()
    }
  }, [])

  const loadCourses = async () => {
    try {
      setLoading(true)
      const data = await professorAPI.getCourses()
      setCourses(data)
      
      // Get professor name from first course
      if (data.length > 0 && data[0].professor) {
        setProfessorName(`${data[0].professor.firstName} ${data[0].professor.lastName}`)
      }
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće učitati kurseve",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await authAPI.logout()
      toast({
        title: "Odjavljeni ste",
        description: "Uspješno ste se odjavili sa sistema",
      })
      router.push("/")
    } catch (error) {
      toast({
        title: "Greška",
        description: "Nije moguće odjaviti se",
        variant: "destructive",
      })
    }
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
              <h2 className="font-semibold">{professorName}</h2>
              <p className="text-sm text-muted-foreground">Profesor</p>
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
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Upravljajte prisustvom studenata na vašim kursevima</p>
        </div>

        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList>
            <TabsTrigger value="courses">
              <BookOpen className="w-4 h-4 mr-2" />
              Moji kursevi
            </TabsTrigger>
            <TabsTrigger value="sessions">
              <Users className="w-4 h-4 mr-2" />
              Sesije prisustva
            </TabsTrigger>
            <TabsTrigger value="reports">
              <BarChart3 className="w-4 h-4 mr-2" />
              Izvještaji
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {courses.map((course) => (
                  <Card key={course.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <Badge variant="secondary">{course.code}</Badge>
                      </div>
                      <CardTitle className="mt-4">{course.name}</CardTitle>
                      <CardDescription>Kurs ID: {course.id}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button 
                        variant="outline" 
                        className="w-full bg-transparent"
                        onClick={() => router.push(`/professor/courses/${course.id}`)}
                      >
                        Pregled kursa
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sessions">
            <SessionManagement courses={courses} onRefresh={loadCourses} />
          </TabsContent>

          <TabsContent value="reports">
            <AttendanceReports courses={courses} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}