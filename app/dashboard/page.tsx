"use client"

import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Shield, ArrowRight, CheckCircle2, Circle } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { doc, getDoc, collection, getDocs, query, orderBy } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Module } from "@/lib/types"

interface UserData {
  email: string
  createdAt: string
  isAdmin: boolean
  totalScore: number
  completedModules: string[]
  moduleScores?: Record<string, number>
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        const [userDoc, modulesSnapshot] = await Promise.all([
          getDoc(doc(db, "users", user.uid)),
          getDocs(query(collection(db, "modules"), orderBy("order", "asc"))),
        ])

        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData)
        }

        const modulesData = modulesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Module[]

        console.log("[v0] Loaded modules for dashboard:", modulesData.length)
        setModules(modulesData)
      }
      setLoading(false)
    }

    fetchData()
  }, [user])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const completedCount = userData?.completedModules?.length || 0
  const totalModules = modules.length
  const progressPercentage = totalModules > 0 ? (completedCount / totalModules) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-balance">Welcome back!</h1>
        <p className="text-muted-foreground">Continue your cybersecurity awareness training</p>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Your Progress</CardTitle>
          <CardDescription>
            {completedCount} of {totalModules} modules completed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progressPercentage} className="h-2" />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">{Math.round(progressPercentage)}%</span>
          </div>
          {userData?.totalScore !== undefined && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Score</span>
              <span className="font-medium">{userData.totalScore} points</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modules Grid */}
      <div>
        <h2 className="mb-4 text-2xl font-bold">Training Modules</h2>
        {modules.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">No modules available yet. Check back soon!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((module) => {
              const isCompleted = userData?.completedModules?.includes(module.id)
              const moduleScore = userData?.moduleScores?.[module.id]

              return (
                <Card key={module.id} className="relative overflow-hidden">
                  {isCompleted && (
                    <div className="absolute top-4 right-4">
                      <CheckCircle2 className="h-6 w-6 text-green-500" />
                    </div>
                  )}
                  <CardHeader>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Shield className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      {module.title}
                      {!isCompleted && <Circle className="h-4 w-4 text-muted-foreground" />}
                    </CardTitle>
                    <CardDescription>{module.description}</CardDescription>
                    {isCompleted && moduleScore !== undefined && (
                      <p className="text-sm font-medium text-primary">Score: {moduleScore}%</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <Link href={`/dashboard/modules/${module.id}`}>
                      <Button className="w-full gap-2">
                        {isCompleted ? "Review Module" : "Start Module"}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Security Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
              <span>Always verify sender email addresses before clicking links</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
              <span>Use unique passwords for each account</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
              <span>Enable two-factor authentication whenever possible</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
              <span>Check app permissions before installing</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
