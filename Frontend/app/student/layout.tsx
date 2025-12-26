import React from "react"
import { ProtectedRoute } from "@/components/protected-route"

export default function StudentLayout({ children }: { children: React.ReactNode }) {
    return (
        <ProtectedRoute allowedRoles={["STUDENT", "DEVELOPER"]}>
            {children}
        </ProtectedRoute>
    )
}
