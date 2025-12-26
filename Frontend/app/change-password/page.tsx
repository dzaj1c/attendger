"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { authAPI } from "@/lib/api"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function ChangePasswordPage() {
	const router = useRouter()
	const { refreshUser } = useAuth()
	const [currentPassword, setCurrentPassword] = useState("")
	const [newPassword, setNewPassword] = useState("")
	const [error, setError] = useState("")
	const [success, setSuccess] = useState("")
	const { toast } = useToast()
	const [loading, setLoading] = useState(false)

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setError("")
		setSuccess("")
		setLoading(true)

		try {
			await authAPI.changePassword({ currentPassword, newPassword })
			toast({ title: 'Uspjeh', description: 'Lozinka uspješno promijenjena' })
			await refreshUser()
			router.push('/')
		} catch (err) {
			const errorMsg = err instanceof Error ? err.message : 'Greška'
			setError(errorMsg)
			toast({
				title: "Greška",
				description: errorMsg,
				variant: "destructive",
			})
		} finally {
			setLoading(false)
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Promjena lozinke</CardTitle>
				<CardDescription>Unesite trenutnu i novu lozinku</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label>Trenutna lozinka</Label>
						<Input
							id="currentPassword"
							type="password"
							value={currentPassword}
							onChange={(e) => setCurrentPassword(e.target.value)}
							required
							disabled={loading}
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="newPassword">Nova lozinka</Label>
						<Input
							id="newPassword"
							type="password"
							value={newPassword}
							onChange={(e) => setNewPassword(e.target.value)}
							required
							disabled={loading}
						/>
					</div>

					<p className="text-xs text-muted-foreground mt-1">
						Lozinka mora sadržavati najmanje 8 znakova, jedno veliko i jedno malo slovo, cifru i specijalni znak.
					</p>

					<div className="flex gap-4">
						<Button
							type="button"
							variant="outline"
							className="flex-1"
							onClick={() => router.back()}
							disabled={loading}
						>
							Nazad
						</Button>
						<Button type="submit" className="flex-1" disabled={loading}>
							{loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Promijeni lozinku"}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	)
}
