"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Calendar, Clock, Loader2, Inbox } from "lucide-react"
import { studentAPI} from "@/lib/api"
import { type EnrolledCourses, type Attendance, type Course } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface AttendanceHistoryProps {
  courses: EnrolledCourses[] // Removed optional flag as Dashboard now provides it
}

export function AttendanceHistory({ courses }: AttendanceHistoryProps) {
  const { toast } = useToast()
  // Default to the first course ID if available, otherwise "all"
  const [selectedCourse, setSelectedCourse] = useState<string>("all")
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedCourse && selectedCourse !== "all") {
      fetchAttendanceForCourse(parseInt(selectedCourse))
    } else {
      // Logic for "all" courses if backend supports it, 
      // or clear the list if we only fetch per-course
      setAttendance([])
    }
  }, [selectedCourse])

  const fetchAttendanceForCourse = async (courseId: number) => {
    try {
      setLoading(true)
      const data = await studentAPI.getMyAttendanceForCourse(courseId)
      // Sort by date descending (newest first)
      const sortedData = data.sort((a, b) => 
        new Date(b.courseSession.sessionStartTime).getTime() - new Date(a.courseSession.sessionStartTime).getTime()
      )
      setAttendance(sortedData)
    } catch (err) {
      console.error("Error fetching attendance:", err)
      toast({
        title: "Greška",
        description: err instanceof Error ? err.message : "Nije moguće učitati historiju prisustva",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString("hr-BA"),
      time: date.toLocaleTimeString("hr-BA", { hour: "2-digit", minute: "2-digit" })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historija prisustva</CardTitle>
        <CardDescription>Pregled vaših evidencija prisustva po predmetima</CardDescription>
        
        <div className="space-y-2 pt-4">
          <Label htmlFor="course-filter">Odaberite kurs za prikaz historije</Label>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger id="course-filter">
              <SelectValue placeholder="Odaberite kurs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Odaberite kurs...</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id.toString()}>
                  {course.code} - {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Učitavanje historije...</p>
          </div>
        ) : selectedCourse === "all" ? (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <Inbox className="mx-auto h-10 w-10 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">Odaberite kurs iznad kako biste vidjeli detaljnu historiju dolazaka.</p>
          </div>
        ) : attendance.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nema pronađenih evidencija za ovaj kurs.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {attendance.map((record) => {
              const dateTime = formatDateTime(record.courseSession.sessionStartTime)
              return (
                <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold">{record.courseSession.course.name}</h4>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {dateTime.date}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dateTime.time}
                      </div>
                    </div>
                  </div>
                  <Badge 
                    variant="outline"
                    className={
                      record.present 
                        ? "bg-green-500/10 text-green-700 border-green-500/20" 
                        : "bg-red-500/10 text-red-700 border-red-500/20"
                    }
                  >
                    {record.present ? "Prisutan" : "Odsutan"}
                  </Badge>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}