"use client"

import React, { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Loader2 } from "lucide-react"

interface ProtectedRouteProps {
    children: React.ReactNode
    allowedRoles?: string[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { user, loading } = useAuth()
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push("/")
            } else if (user.mustChangePassword && pathname !== '/change-password') {
                router.push("/change-password")
            } else if (allowedRoles && !allowedRoles.includes(user.role)) {
                // Redirect to their own dashboard if they are on a route they aren't allowed on
                if (user.role === "ADMINISTRATOR" || user.role === "DEVELOPER") {
                    router.push("/admin/dashboard")
                } else if (user.role === "PROFESSOR") {
                    router.push("/professor/dashboard")
                } else if (user.role === "STUDENT") {
                    router.push("/student/dashboard")
                } else {
                    router.push("/")
                }
            }
        }
    }, [user, loading, router, allowedRoles])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        )
    }

    if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
        return null
    }

    return <>{children}</>
}
