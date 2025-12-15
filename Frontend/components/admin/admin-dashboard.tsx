"use client"

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, BookOpen, LogOut, User, Settings } from "lucide-react"
import { useRouter } from "next/navigation"
import { UserManagement } from "@/components/admin/user-management"
import { CourseManagement } from "@/components/admin/course-management"

export function AdminDashboard() {
  const router = useRouter()

  const stats = [
    { label: "Ukupno korisnika", value: "156", icon: Users, color: "text-blue-600" },
    { label: "Aktivnih kurseva", value: "24", icon: BookOpen, color: "text-green-600" },
    { label: "Profesora", value: "18", icon: User, color: "text-purple-600" },
    { label: "Studenata", value: "138", icon: Users, color: "text-orange-600" },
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
              <h2 className="font-semibold">Administrator</h2>
              <p className="text-sm text-muted-foreground">Sistemski panel</p>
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
          <h1 className="text-3xl font-bold mb-2">Administratorski panel</h1>
          <p className="text-muted-foreground">Upravljajte korisnicima, kursevima i sistemom</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>{stat.label}</CardDescription>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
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
            <UserManagement />
          </TabsContent>

          <TabsContent value="courses">
            <CourseManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
