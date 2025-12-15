"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Search } from "lucide-react"

interface Course {
  id: number
  name: string
  code: string
}

interface AttendanceReportsProps {
  courses: Course[]
}

export function AttendanceReports({ courses }: AttendanceReportsProps) {
  const [selectedCourse, setSelectedCourse] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  // Mock data
  const reports = [
    { id: 1, student: "Emir Kapić", total: 12, present: 10, percentage: 83 },
    { id: 2, student: "Nedim Džajić", total: 12, present: 11, percentage: 92 },
    { id: 3, student: "Muaz Sikirić", total: 12, present: 9, percentage: 75 },
    { id: 4, student: "Emin Šadinlija", total: 12, present: 12, percentage: 100 },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Izvještaji o prisustvu</CardTitle>
          <CardDescription>Pretražite i analizirajte prisustvo studenata</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Kurs</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Odaberite kurs" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id.toString()}>
                      {course.code} - {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Pretraga studenta</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Unesite ime studenta..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>

          <Button variant="outline" className="w-full md:w-auto bg-transparent">
            <Download className="w-4 h-4 mr-2" />
            Preuzmi izvještaj (CSV)
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Statistika prisustva</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-semibold">{report.student}</h4>
                  <p className="text-sm text-muted-foreground">
                    {report.present}/{report.total} prisustva
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold">{report.percentage}%</div>
                  </div>
                  <Badge
                    variant={report.percentage >= 80 ? "default" : "destructive"}
                    className={report.percentage >= 80 ? "bg-green-500/10 text-green-700 border-green-500/20" : ""}
                  >
                    {report.percentage >= 80 ? "Zadovoljava" : "Ispod minimuma"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
