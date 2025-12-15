"use client"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Calendar, CheckCircle2, LogOut, User } from "lucide-react"
import { useRouter } from "next/navigation"
import { AttendanceCodeForm } from "@/components/student/attendance-code-form"
import { AttendanceHistory } from "@/components/student/attendance-history"

export function StudentDashboard() {
  const router = useRouter()

  // Mock data - replace with actual API calls
  const courses = [
    { id: 1, name: "Tehnologije sigurnosti", code: "TS", professor: "Prof. Dr. Mehmed Kantardzic", enrolled: true },
    { id: 2, name: "Web programiranje", code: "WP", professor: "Prof. Dr. Samir Ribic", enrolled: true },
    { id: 3, name: "Mobilne aplikacije", code: "MA", professor: "Doc. Dr. Amila Akagic", enrolled: true },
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
              <h2 className="font-semibold">Emir Kapić</h2>
              <p className="text-sm text-muted-foreground">Student</p>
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
          <h1 className="text-3xl font-bold mb-2">Dobrodošli, Emir!</h1>
          <p className="text-muted-foreground">Pregledajte kurseve i unesite prisustvo</p>
        </div>

        <Tabs defaultValue="courses" className="space-y-6">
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
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary">{course.code}</Badge>
                      <Badge variant="outline" className="bg-green-500/10 text-green-700 border-green-500/20">
                        Upisan
                      </Badge>
                    </div>
                    <CardTitle className="mt-4">{course.name}</CardTitle>
                    <CardDescription>{course.professor}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="attendance">
            <AttendanceCodeForm courses={courses} />
          </TabsContent>

          <TabsContent value="history">
            <AttendanceHistory />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
