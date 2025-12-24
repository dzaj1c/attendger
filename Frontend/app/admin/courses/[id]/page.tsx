"use client"

import { useState, useEffect, useRef, use } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, UserPlus, X, Search, Loader2 } from "lucide-react"
import Link from "next/link"
import { courseAPI, userAPI, enrollmentAPI} from "@/lib/api"
import { type Course, type User} from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export default function CourseManagementPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params) 
  return <CourseManagementContent id={resolvedParams.id} />
}

function CourseManagementContent({ id }: { id: string }) {
  const { toast } = useToast()
  const hasLoadedRef = useRef(false)
  
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedProfessor, setSelectedProfessor] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStudent, setSelectedStudent] = useState("")
  
  const [course, setCourse] = useState<Course | null>(null)
  const [professors, setProfessors] = useState<User[]>([])
  const [allStudents, setAllStudents] = useState<User[]>([])
  const [enrolledStudents, setEnrolledStudents] = useState<User[]>([])

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true
      loadData()
    }
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const courseId = Number.parseInt(id)
      
      // Load all courses to find this one
      const courses = await courseAPI.getAll()
      const currentCourse = courses.find(c => c.id === courseId)
      if (!currentCourse) {
        throw new Error("Kurs nije pronađen")
      }
      setCourse(currentCourse)
      setSelectedProfessor(currentCourse.professor.id.toString())

      // Load all users to get professors and students
      const allUsers = await userAPI.getAll()
      const professorsData = allUsers.filter(u => u.role === "PROFESSOR")
      setProfessors(professorsData)
      
      const studentsData = allUsers.filter(u => u.role === "STUDENT")
      setAllStudents(studentsData)

      // Load enrolled students for this course
      const enrolled = await enrollmentAPI.getCourseEnrollments(courseId)
      setEnrolledStudents(enrolled)
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće učitati podatke",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const availableStudents = allStudents.filter(
    (student) => !enrolledStudents.some((enrolled) => enrolled.id === student.id),
  )

  const filteredStudents = availableStudents.filter(
    (student) =>
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.index?.includes(searchQuery) || false),
  )

  const handleAssignProfessor = async () => {
    if (!selectedProfessor || !course) return
    try {
      setSubmitting(true)
      await courseAPI.update(course.id, {
        name: course.name,
        code: course.code,
        professorId: Number.parseInt(selectedProfessor),
      })
      toast({
        title: "Uspjeh",
        description: "Profesor je uspješno dodijeljen",
      })
      await loadData()
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće dodijeliti profesora",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEnrollStudent = async () => {
    if (!selectedStudent || !course) return
    try {
      setSubmitting(true)
      const studentId = Number.parseInt(selectedStudent)
      await enrollmentAPI.enroll({
        studentId,
        courseId: course.id,
      })
      toast({
        title: "Uspjeh",
        description: "Student je uspješno upisan",
      })
      setSelectedStudent("")
      await loadData()
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće upisati studenta",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEnrollFromSearch = async (student: User) => {
    if (!course) return
    try {
      setSubmitting(true)
      await enrollmentAPI.enroll({
        studentId: student.id,
        courseId: course.id,
      })
      toast({
        title: "Uspjeh",
        description: "Student je uspješno upisan",
      })
      setSearchQuery("")
      await loadData()
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće upisati studenta",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleUnenroll = async (studentId: number) => {
    if (!course) return
    if (!confirm("Da li ste sigurni da želite ukloniti studenta sa kursa?")) return
    
    try {
      setSubmitting(true)
      await enrollmentAPI.unenroll({
        studentId,
        courseId: course.id,
      })
      toast({
        title: "Uspjeh",
        description: "Student je uspješno uklonjen",
      })
      await loadData()
    } catch (error) {
      toast({
        title: "Greška",
        description: error instanceof Error ? error.message : "Nije moguće ukloniti studenta",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-destructive">Kurs nije pronađen</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{course.name}</h1>
            <p className="text-muted-foreground">
              <Badge variant="secondary" className="mr-2">
                {course.code}
              </Badge>
              Upravljanje kursom
            </p>
          </div>
        </div>

        {/* Professor Assignment */}
        <Card>
          <CardHeader>
            <CardTitle>Dodijeli profesora</CardTitle>
            <CardDescription>Trenutni profesor: {course.professor.firstName} {course.professor.lastName}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="professor">Izaberi profesora</Label>
                <Select value={selectedProfessor} onValueChange={setSelectedProfessor}>
                  <SelectTrigger id="professor">
                    <SelectValue placeholder="Izaberi profesora" />
                  </SelectTrigger>
                  <SelectContent>
                    {professors.map((prof) => (
                      <SelectItem key={prof.id} value={prof.id.toString()}>
                        {prof.firstName} {prof.lastName} - {prof.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAssignProfessor} disabled={!selectedProfessor || submitting}>
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Dodijeli
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Student Enrollment */}
        <Card>
          <CardHeader>
            <CardTitle>Upis studenata</CardTitle>
            <CardDescription>Pretražite ili izaberite studente za upis na kurs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Search Students */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="search">Pretraži studente</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Pretraži po imenu, emailu ili indeksu..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {searchQuery && filteredStudents.length > 0 && (
                <div className="border rounded-lg divide-y max-h-60 overflow-y-auto">
                  {filteredStudents.map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-3 hover:bg-muted/50">
                      <div>
                        <p className="font-medium">{student.firstName} {student.lastName}</p>
                        <p className="text-sm text-muted-foreground">
                          {student.email} • {student.index}
                        </p>
                      </div>
                      <Button size="sm" onClick={() => handleEnrollFromSearch(student)} disabled={submitting}>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Upiši
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {searchQuery && filteredStudents.length === 0 && (
                <p className="text-center text-muted-foreground py-4">Nema rezultata pretrage</p>
              )}
            </div>

            {/* Dropdown Selection */}
            <div className="flex gap-4 items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="student">Ili izaberi studenta iz liste</Label>
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger id="student">
                    <SelectValue placeholder="Izaberi studenta" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableStudents.map((student) => (
                      <SelectItem key={student.id} value={student.id.toString()}>
                        {student.firstName} {student.lastName} - {student.index}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleEnrollStudent} disabled={!selectedStudent || submitting}>
                <UserPlus className="w-4 h-4 mr-2" />
                Upiši
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Enrolled Students */}
        <Card>
          <CardHeader>
            <CardTitle>Upisani studenti ({enrolledStudents.length})</CardTitle>
            <CardDescription>Lista studenata upisanih na ovaj kurs</CardDescription>
          </CardHeader>
          <CardContent>
            {enrolledStudents.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Nema upisanih studenata</p>
            ) : (
              <div className="space-y-2">
                {enrolledStudents.map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{student.firstName} {student.lastName}</p>
                      <p className="text-sm text-muted-foreground">
                        {student.email} • {student.index}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleUnenroll(student.id)} disabled={submitting}>
                      <X className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
