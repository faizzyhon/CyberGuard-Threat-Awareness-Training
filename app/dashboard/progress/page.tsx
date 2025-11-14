"use client"

import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Shield, Lock, Smartphone, Trophy, Target, TrendingUp } from "lucide-react"
import { useEffect, useState } from "react"
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"

interface UserData {
  email: string
  createdAt: string
  isAdmin: boolean
  totalScore: number
  completedModules: string[]
  moduleScores?: Record<string, number>
}

const modules = [
  {
    id: "phishing",
    title: "Phishing Attacks",
    icon: Shield,
    maxScore: 100,
  },
  {
    id: "credential-reuse",
    title: "Credential Reuse",
    icon: Lock,
    maxScore: 100,
  },
  {
    id: "fake-apps",
    title: "Fake Apps",
    icon: Smartphone,
    maxScore: 100,
  },
]

export default function ProgressPage() {
  const { user } = useAuth()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        const userRef = doc(db, "users", user.uid)
        const userDoc = await getDoc(userRef)
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData)
        }
      }
      setLoading(false)
    }

    fetchUserData()
  }, [user])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading progress...</p>
        </div>
      </div>
    )
  }

  const completedCount = userData?.completedModules?.length || 0
  const totalModules = modules.length
  const progressPercentage = (completedCount / totalModules) * 100
  const maxTotalScore = modules.reduce((sum, module) => sum + module.maxScore, 0)

  const averageScore =
    completedCount > 0 && userData?.moduleScores
      ? Math.round(Object.values(userData.moduleScores).reduce((sum, score) => sum + score, 0) / completedCount)
      : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">Your Progress</h1>
        <p className="text-muted-foreground">Track your cybersecurity awareness journey</p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Score</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userData?.totalScore || 0}</div>
            <p className="text-xs text-muted-foreground">out of {maxTotalScore} points</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modules Completed</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedCount}/{totalModules}
            </div>
            <p className="text-xs text-muted-foreground">{Math.round(progressPercentage)}% complete</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageScore}%</div>
            <p className="text-xs text-muted-foreground">across completed modules</p>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Progress</CardTitle>
          <CardDescription>Your completion status across all modules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progressPercentage} className="h-3" />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Course Completion</span>
            <span className="font-medium">{Math.round(progressPercentage)}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Module Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Module Progress</CardTitle>
          <CardDescription>Detailed breakdown of each training module</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {modules.map((module) => {
            const Icon = module.icon
            const isCompleted = userData?.completedModules?.includes(module.id)
            const moduleScore = userData?.moduleScores?.[module.id] || 0

            return (
              <div key={module.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{module.title}</p>
                      <p className="text-sm text-muted-foreground">{isCompleted ? "Completed" : "Not started"}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{moduleScore}</p>
                    <p className="text-sm text-muted-foreground">/ {module.maxScore} points</p>
                  </div>
                </div>
                <Progress value={isCompleted ? moduleScore : 0} className="h-2" />
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
          <CardDescription>Milestones you've reached</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {completedCount >= 1 && (
              <div className="flex items-center gap-3 rounded-lg border p-4">
                <Trophy className="h-8 w-8 text-yellow-500" />
                <div>
                  <p className="font-medium">First Steps</p>
                  <p className="text-sm text-muted-foreground">Completed your first module</p>
                </div>
              </div>
            )}
            {completedCount >= totalModules && (
              <div className="flex items-center gap-3 rounded-lg border p-4">
                <Trophy className="h-8 w-8 text-yellow-500" />
                <div>
                  <p className="font-medium">Security Expert</p>
                  <p className="text-sm text-muted-foreground">Completed all training modules</p>
                </div>
              </div>
            )}
            {completedCount === 0 && (
              <p className="text-center text-sm text-muted-foreground py-4">Complete modules to unlock achievements</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
