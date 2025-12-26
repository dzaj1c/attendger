import React from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { GraduationCap } from "lucide-react"

export default function ChangePasswordLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-muted/20">
        <div className="w-full max-w-md px-6">
          <div className="text-center mb-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
          </div>
          {children}
          <p className="text-center text-sm text-muted-foreground mt-6">
            Univerzitet u Sarajevu - Elektrotehnički fakultet
          </p>
        </div>
      </div>
    </ProtectedRoute>
  )
}
