"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Users } from "lucide-react"

export function CourseManagement() {
  const [open, setOpen] = useState(false)

  // Mock data
  const courses = [
    { id: 1, name: "Tehnologije sigurnosti", code: "TS", professor: "Prof. Dr. Mehmed Kantardzic", students: 45 },
    { id: 2, name: "Web programiranje", code: "WP", professor: "Prof. Dr. Samir Ribic", students: 52 },
    { id: 3, name: "Mobilne aplikacije", code: "MA", professor: "Doc. Dr. Amila Akagic", students: 38 },
    { id: 4, name: "Računarske mreže", code: "RM", professor: "Prof. Dr. Mehmed Kantardzic", students: 41 },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Kursevi</CardTitle>
              <CardDescription>Upravljajte kursevima i predmetima</CardDescription>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Novi kurs
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Kreiraj novi kurs</DialogTitle>
                  <DialogDescription>Unesite podatke za novi kurs</DialogDescription>
                </DialogHeader>
                <form className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="courseName">Naziv kursa</Label>
                    <Input id="courseName" placeholder="Unesite naziv kursa" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="courseCode">Šifra kursa</Label>
                    <Input id="courseCode" placeholder="npr. TS, WP, MA" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Opis</Label>
                    <Input id="description" placeholder="Kratak opis kursa" />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                      Otkaži
                    </Button>
                    <Button type="submit">Kreiraj kurs</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {courses.map((course) => (
              <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary">{course.code}</Badge>
                    <h4 className="font-semibold">{course.name}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{course.professor}</p>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <Users className="w-3 h-3" />
                    {course.students} studenata
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    Upravljaj
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
