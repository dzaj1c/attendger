"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock } from "lucide-react"

export function AttendanceHistory() {
  // Mock data
  const history = [
    { id: 1, course: "Tehnologije sigurnosti", code: "TS", date: "2025-01-15", time: "10:15", status: "present" },
    { id: 2, course: "Web programiranje", code: "WP", date: "2025-01-14", time: "12:30", status: "present" },
    { id: 3, course: "Mobilne aplikacije", code: "MA", date: "2025-01-13", time: "14:00", status: "present" },
    { id: 4, course: "Tehnologije sigurnosti", code: "TS", date: "2025-01-10", time: "10:10", status: "present" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historija prisustva</CardTitle>
        <CardDescription>Pregled vaših evidencija prisustva</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.map((record) => (
            <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary">{record.code}</Badge>
                  <h4 className="font-semibold">{record.course}</h4>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {record.date}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {record.time}
                  </div>
                </div>
              </div>
              <Badge className="bg-green-500/10 text-green-700 border-green-500/20">Prisutan</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
