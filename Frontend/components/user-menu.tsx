"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { User, LogOut, Lock, KeyRound } from "lucide-react"
import { useRouter } from "next/navigation"
import { User as UserType } from "@/lib/types"

interface UserMenuProps {
  user: UserType | null
  onLogout: () => void
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  const router = useRouter()

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'PROFESSOR': return 'Profesor'
      case 'STUDENT': return 'Student'
      case 'ADMINISTRATOR':
      case 'DEVELOPER': return 'Administrator'
      default: return 'Korisnik'
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-auto py-2 px-3 flex items-center gap-3 hover:bg-accent rounded-lg">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left hidden md:block">
            <h2 className="font-semibold text-sm leading-none mb-1">{user?.firstName} {user?.lastName}</h2>
            <p className="text-xs text-muted-foreground">{getRoleLabel(user?.role)}</p>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Moj račun</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push('/change-password')} className="cursor-pointer">
          <Lock className="mr-2 h-4 w-4" />
          <span>Promijeni lozinku</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/password-reset/request')} className="cursor-pointer">
          <KeyRound className="mr-2 h-4 w-4" />
          <span>Resetuj lozinku</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive cursor-pointer">
          <LogOut className="mr-2 h-4 w-4 text-destructive" />
          <span>Odjava</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
