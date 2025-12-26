import React from "react"
import { ProtectedRoute } from "@/components/protected-route"

export default function ChangePasswordLayout({ children }: { children: React.ReactNode }) {
    return (
        <ProtectedRoute>
            <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
                <div className="w-full max-w-md">
                    {children}
                </div>
            </div>
        </ProtectedRoute>
    )
}
