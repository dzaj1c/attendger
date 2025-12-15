"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, LogOut, User, Users, BarChart3 } from "lucide-react"
import { useRouter } from "next/navigation"
import { SessionManagement } from "@/components/professor/session-management"
import { AttendanceReports } from "@/components/professor/attendance-reports"

export function ProfessorDashboard() {
  const router = useRouter()

  const courses = [
    { id: 1, name: "Tehnologije sigurnosti", code: "TS", students: 45, activeSession: false },
    { id: 2, name: "Računarske mreže", code: "RM", students: 38, activeSession: false },
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">Prof. Dr. Mehmed Kantardzic</h2>
              <p className="text-sm text-muted-foreground">Profesor</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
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
            <div className="grid gap-4 md:grid-cols-2">
              {courses.map((course) => (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary">{course.code}</Badge>
                      {course.activeSession && <Badge className="bg-green-500 text-white">Aktivna sesija</Badge>}
                    </div>
                    <CardTitle className="mt-4">{course.name}</CardTitle>
                    <CardDescription>{course.students} upisanih studenata</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full bg-transparent">
                      Pregled kursa
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="sessions">
            <SessionManagement courses={courses} />
          </TabsContent>

          <TabsContent value="reports">
            <AttendanceReports courses={courses} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
