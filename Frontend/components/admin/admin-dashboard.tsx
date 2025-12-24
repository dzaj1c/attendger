// components/admin/admin-dashboard.tsx
"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, BookOpen, LogOut, User, Settings, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { UserManagement } from "@/components/admin/user-management"
import { CourseManagement } from "@/components/admin/course-management"
import { authAPI, userAPI, courseAPI} from "@/lib/api"
import {type User as UserType, type Course } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"


export function AdminDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState<UserType[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [professors, setProfessors] = useState<UserType[]>([])
  const [firstName, setFirstName] = useState<string>("Administrator")
  const [lastName, setLastName] = useState<string>("Sistema")
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true
      loadData()
    }
    const firstName = localStorage.getItem("firstName")
    const lastName = localStorage.getItem("lastName")
    setFirstName(firstName ? firstName : "Administrator")
    setLastName(lastName ? lastName : "Sistema")
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load users first
      const usersData = await userAPI.getAll()
      setUsers(usersData)
      
      // Filter professors from users
      const profsData = usersData.filter(u => u.role === "PROFESSOR")
      setProfessors(profsData)
      
      // Then load courses
      const coursesData = await courseAPI.getAll()
      setCourses(coursesData)
    } catch (error) {
      toast({
        title: "Greška",
        description: "Nije moguće učitati podatke",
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

  const stats = {
    totalUsers: users.filter(user => user.role !== "DEVELOPER").length,
    activeCourses: courses.length,
    professors: users.filter(u => u.role === "PROFESSOR").length,
    students: users.filter(u => u.role === "STUDENT").length,
  }

  const statsData = [
    { label: "Ukupno korisnika", value: stats.totalUsers.toString(), icon: Users, color: "text-blue-600" },
    { label: "Aktivnih kurseva", value: stats.activeCourses.toString(), icon: BookOpen, color: "text-green-600" },
    { label: "Profesora", value: stats.professors.toString(), icon: User, color: "text-purple-600" },
    { label: "Studenata", value: stats.students.toString(), icon: Users, color: "text-orange-600" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Settings className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">{firstName} {lastName}</h2>
              <p className="text-sm text-muted-foreground">Sistemski panel</p>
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
          <h1 className="text-3xl font-bold mb-2">Administratorski panel</h1>
          <p className="text-muted-foreground">Upravljajte korisnicima, kursevima i sistemom</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {statsData.map((stat) => (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>{stat.label}</CardDescription>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stat.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users">
              <Users className="w-4 h-4 mr-2" />
              Upravljanje korisnicima
            </TabsTrigger>
            <TabsTrigger value="courses">
              <BookOpen className="w-4 h-4 mr-2" />
              Upravljanje kursevima
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <UserManagement users={users} loading={loading} onRefresh={loadData} />
          </TabsContent>

          <TabsContent value="courses">
            <CourseManagement 
              courses={courses} 
              professors={professors}
              loading={loading} 
              onRefresh={loadData} 
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}