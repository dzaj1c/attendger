"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { User } from "@/lib/types"
import { authAPI } from "@/lib/api"

interface AuthContextType {
    user: User | null
    loading: boolean
    login: (user: User) => void
    logout: () => Promise<void>
    refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    const refreshUser = async () => {
        try {
            setLoading(true)
            const userData = await authAPI.getMe()
            setUser(userData)
        } catch (error) {
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        refreshUser()
    }, [])

    const login = (userData: User) => {
        setUser(userData)
        localStorage.setItem("firstName", userData.firstName)
        localStorage.setItem("lastName", userData.lastName)
    }

    const logout = async () => {
        try {
            await authAPI.logout()
        } catch (error) {
            console.error("Logout failed", error)
        } finally {
            setUser(null)
            localStorage.removeItem("firstName")
            localStorage.removeItem("lastName")
            router.push("/")
        }
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return context
}
