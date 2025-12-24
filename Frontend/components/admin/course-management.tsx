// components/admin/course-management.tsx
"use client"

import type React from "react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Users, Loader2 } from "lucide-react"
import { courseAPI, userAPI, enrollmentAPI} from "@/lib/api"
import {type Course, type User } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"


interface CourseManagementProps {
  courses: Course[];
  professors: User[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function CourseManagement({ courses, professors, loading, onRefresh }: CourseManagementProps) {
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [enrollmentCounts, setEnrollmentCounts] = useState<Record<number, number>>({})
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    professorId: "",
  })
  const { toast } = useToast()

  // We only fetch enrollment counts when the 'courses' prop changes
  useEffect(() => {
    const loadEnrollmentCounts = async () => {
      const counts: Record<number, number> = {}
      await Promise.all(
        courses.map(async (course) => {
          try {
            const enrollments = await enrollmentAPI.getCourseEnrollments(course.id)
            counts[course.id] = enrollments.length
          } catch {
            counts[course.id] = 0
          }
        })
      )
      setEnrollmentCounts(counts)
    }

    if (courses.length > 0) {
      loadEnrollmentCounts()
    }
  }, [courses])

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await courseAPI.create({
        name: formData.name,
        code: formData.code,
        professorId: parseInt(formData.professorId),
      })
      toast({ title: "Uspjeh", description: "Kurs je uspješno kreiran" })
      setOpen(false)
      resetForm()
      await onRefresh() // Tell parent to reload everything
    } catch (error) {
      toast({ title: "Greška", variant: "destructive", description: "Greška pri kreiranju" })
    }
  }

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCourse) return
    try {
      await courseAPI.update(selectedCourse.id, {
        name: formData.name,
        code: formData.code,
        professorId: parseInt(formData.professorId),
      })
      toast({ title: "Uspjeh", description: "Kurs uspješno ažuriran" })
      setEditOpen(false)
      resetForm()
      await onRefresh()
    } catch (error) {
       toast({ title: "Greška", variant: "destructive" })
    }
  }

  const handleDeleteCourse = async (id: number) => {
    if (!confirm("Da li ste sigurni?")) return
    try {
      await courseAPI.delete(id)
      toast({ title: "Uspjeh", description: "Kurs obrisan" })
      await onRefresh()
    } catch (error) {
      toast({ title: "Greška", variant: "destructive" })
    }
  }

  const handleEdit = (course: Course) => {
    setSelectedCourse(course)
    setFormData({
      name: course.name,
      code: course.code,
      professorId: course.professor.id.toString(),
    })
    setEditOpen(true)
  }

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      professorId: "",
    })
  }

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
                <form onSubmit={handleCreateCourse} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="courseName">Naziv kursa</Label>
                    <Input
                      id="courseName"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="courseCode">Šifra kursa</Label>
                    <Input
                      id="courseCode"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="professor">Profesor</Label>
                    <Select value={formData.professorId} onValueChange={(value) => setFormData({ ...formData, professorId: value })}>
                      <SelectTrigger id="professor">
                        <SelectValue placeholder="Odaberite profesora" />
                      </SelectTrigger>
                      <SelectContent>
                        {professors.map((prof) => (
                          <SelectItem key={prof.id} value={prof.id.toString()}>
                            {prof.firstName} {prof.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button type="button" variant="outline" onClick={() => { setOpen(false); resetForm() }}>
                      Otkaži
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Kreiraj kurs
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {loading && courses.length === 0 ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-3">
              {courses.map((course) => (
                <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary">{course.code}</Badge>
                      <h4 className="font-semibold">{course.name}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {course.professor.firstName} {course.professor.lastName}
                    </p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Users className="w-3 h-3" />
                      {enrollmentCounts[course.id] || 0} studenata
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/courses/${course.id}`}>
                      <Button variant="outline" size="sm">
                        Upravljaj
                      </Button>
                    </Link>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(course)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteCourse(course.id)} disabled={loading}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Uredi kurs</DialogTitle>
            <DialogDescription>Ažurirajte podatke za kurs</DialogDescription>
          </DialogHeader>
          {selectedCourse && (
            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="editCourseName">Naziv kursa</Label>
                <Input
                  id="editCourseName"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editCourseCode">Šifra kursa</Label>
                <Input
                  id="editCourseCode"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editProfessor">Profesor</Label>
                <Select value={formData.professorId} onValueChange={(value) => setFormData({ ...formData, professorId: value })}>
                  <SelectTrigger id="editProfessor">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {professors.map((prof) => (
                      <SelectItem key={prof.id} value={prof.id.toString()}>
                        {prof.firstName} {prof.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditOpen(false)
                    setSelectedCourse(null)
                    resetForm()
                  }}
                >
                  Otkaži
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Sačuvaj promjene
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}