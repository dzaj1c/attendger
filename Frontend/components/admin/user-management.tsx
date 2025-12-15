"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, Edit, Trash2 } from "lucide-react"

export function UserManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [open, setOpen] = useState(false)

  // Mock data
  const users = [
    { id: 1, name: "Emir Kapić", email: "emir.kapic@etf.unsa.ba", role: "student" },
    { id: 2, name: "Prof. Dr. Mehmed Kantardzic", email: "mehmed.kantardzic@etf.unsa.ba", role: "professor" },
    { id: 3, name: "Nedim Džajić", email: "nedim.dzajic@etf.unsa.ba", role: "student" },
    { id: 4, name: "Doc. Dr. Amila Akagic", email: "amila.akagic@etf.unsa.ba", role: "professor" },
  ]

  const getRoleBadge = (role: string) => {
    const styles = {
      admin: "bg-red-500/10 text-red-700 border-red-500/20",
      professor: "bg-blue-500/10 text-blue-700 border-blue-500/20",
      student: "bg-green-500/10 text-green-700 border-green-500/20",
    }
    return styles[role as keyof typeof styles] || styles.student
  }

  const getRoleLabel = (role: string) => {
    const labels = {
      admin: "Administrator",
      professor: "Profesor",
      student: "Student",
    }
    return labels[role as keyof typeof labels] || role
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Korisnici sistema</CardTitle>
              <CardDescription>Upravljajte korisničkim nalozima</CardDescription>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Novi korisnik
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Kreiraj novog korisnika</DialogTitle>
                  <DialogDescription>Unesite podatke za novog korisnika sistema</DialogDescription>
                </DialogHeader>
                <form className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Ime i prezime</Label>
                    <Input id="name" placeholder="Unesite ime i prezime" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="ime.prezime@etf.unsa.ba" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Uloga</Label>
                    <Select>
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Odaberite ulogu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="professor">Profesor</SelectItem>
                        <SelectItem value="admin">Administrator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Privremena lozinka</Label>
                    <Input id="password" type="password" />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                      Otkaži
                    </Button>
                    <Button type="submit">Kreiraj korisnika</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Pretražite korisnike..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="space-y-3">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-semibold">{user.name}</h4>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={getRoleBadge(user.role)}>
                    {getRoleLabel(user.role)}
                  </Badge>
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
