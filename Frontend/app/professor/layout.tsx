import React from "react"
import { ProtectedRoute } from "@/components/protected-route"

export default function ProfessorLayout({ children }: { children: React.ReactNode }) {
    return (
        <ProtectedRoute allowedRoles={["PROFESSOR", "DEVELOPER"]}>
            {children}
        </ProtectedRoute>
    )
}
