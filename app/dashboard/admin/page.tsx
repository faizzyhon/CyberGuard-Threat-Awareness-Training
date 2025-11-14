"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Users, TrendingUp, Award, Activity, BookOpen, Video } from "lucide-react"
import { collection, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Progress } from "@/components/ui/progress"
import type { UserData, Module } from "@/lib/types"

export default function AdminDashboardPage() {
  const { user, isAdmin, loading } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<(UserData & { id: string })[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push("/dashboard")
    }
  }, [isAdmin, loading, router])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const modulesCollection = collection(db, "modules")
        const modulesSnapshot = await getDocs(modulesCollection)
        const modulesData = modulesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Module[]
        modulesData.sort((a, b) => a.order - b.order)
        setModules(modulesData)

        const usersCollection = collection(db, "users")
        const usersSnapshot = await getDocs(usersCollection)
        const usersData = usersSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as (UserData & { id: string })[]

        // Sort by total score descending
        usersData.sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0))
        setUsers(usersData)
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoadingData(false)
      }
    }

    if (isAdmin) {
      fetchData()
    }
  }, [isAdmin])

  if (loading || loadingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  const totalUsers = users.length
  const totalModules = modules.length
  const totalModulesCompleted = users.reduce((sum, user) => sum + (user.completedModules?.length || 0), 0)

  const usersWithScores = users.filter((u) => u.moduleScores && Object.keys(u.moduleScores).length > 0)
  const averageScore =
    usersWithScores.length > 0
      ? Math.round(
          usersWithScores.reduce((sum, user) => {
            const userModuleScores = Object.values(user.moduleScores || {})
            const userAvg =
              userModuleScores.length > 0
                ? userModuleScores.reduce((s, score) => s + score, 0) / userModuleScores.length
                : 0
            return sum + userAvg
          }, 0) / usersWithScores.length,
        )
      : 0

  const usersCompletedAll = users.filter((user) => user.completedModules?.length === totalModules).length

  const moduleStats = modules.reduce(
    (acc, module) => {
      acc[module.id] = users.filter((user) => user.completedModules?.includes(module.id)).length
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">Admin Dashboard</h1>
        <p className="text-muted-foreground">Monitor user progress and training analytics</p>
      </div>

      {/* Statistics Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Registered accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modules Completed</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalModulesCompleted}</div>
            <p className="text-xs text-muted-foreground">Total completions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageScore}%</div>
            <p className="text-xs text-muted-foreground">Across all users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed All</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usersCompletedAll}</div>
            <p className="text-xs text-muted-foreground">Finished all modules</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Module Completion Rates</CardTitle>
          <CardDescription>How many users have completed each module</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {modules.length === 0 ? (
            <p className="text-center text-muted-foreground">No modules found</p>
          ) : (
            modules.map((module) => {
              const count = moduleStats[module.id] || 0
              const percentage = totalUsers > 0 ? Math.round((count / totalUsers) * 100) : 0

              return (
                <div key={module.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{module.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {count} of {totalUsers} users
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{percentage}%</p>
                    </div>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>Detailed view of user progress and scores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Modules</TableHead>
                  <TableHead>Scores</TableHead>
                  <TableHead>Lessons</TableHead>
                  <TableHead>Videos</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((userData) => {
                    const completedCount = userData.completedModules?.length || 0
                    const progressPercentage = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0

                    const lessonProgress = userData.lessonProgress || {}
                    const totalLessonsCompleted = Object.values(lessonProgress).reduce(
                      (sum, progress) => sum + (progress.completedLessons?.length || 0),
                      0,
                    )
                    const totalVideosWatched = Object.values(lessonProgress).reduce(
                      (sum, progress) => sum + (progress.videosWatched?.length || 0),
                      0,
                    )

                    return (
                      <TableRow key={userData.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <div className="max-w-[200px] truncate">{userData.email}</div>
                            {userData.isAdmin && (
                              <Badge variant="secondary" className="text-xs">
                                Admin
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="font-semibold">
                              {completedCount}/{totalModules}
                            </span>
                            {userData.completedModules && userData.completedModules.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {userData.completedModules.map((moduleId) => {
                                  const module = modules.find((m) => m.id === moduleId)
                                  return (
                                    <Badge key={moduleId} variant="secondary" className="text-xs">
                                      {module?.title.substring(0, 10) || moduleId.substring(0, 10)}
                                    </Badge>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {userData.moduleResults && Object.keys(userData.moduleResults).length > 0 ? (
                              Object.entries(userData.moduleResults).map(([moduleId, result]) => {
                                const module = modules.find((m) => m.id === moduleId)
                                return (
                                  <div key={moduleId} className="text-xs">
                                    <span className="font-medium">{module?.title.substring(0, 15) || moduleId}:</span>
                                    <span className="text-muted-foreground ml-1">
                                      {result.preTestScore}% → {result.postTestScore}%
                                    </span>
                                    <span
                                      className={`ml-1 ${result.improvement >= 0 ? "text-green-500" : "text-red-500"}`}
                                    >
                                      ({result.improvement >= 0 ? "+" : ""}
                                      {result.improvement}%)
                                    </span>
                                  </div>
                                )
                              })
                            ) : (
                              <span className="text-sm text-muted-foreground">No scores yet</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">{totalLessonsCompleted}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Video className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">{totalVideosWatched}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={progressPercentage} className="h-2 w-20" />
                            <span className="text-sm text-muted-foreground">{progressPercentage}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {completedCount === totalModules && totalModules > 0 ? (
                            <Badge className="bg-green-500">Complete</Badge>
                          ) : completedCount > 0 ? (
                            <Badge variant="secondary">In Progress</Badge>
                          ) : (
                            <Badge variant="outline">Not Started</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* User Insights */}
      <Card>
        <CardHeader>
          <CardTitle>User Insights</CardTitle>
          <CardDescription>Key metrics and observations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-4">
            <p className="font-medium">Completion Rate</p>
            <p className="mt-1 text-2xl font-bold">
              {totalUsers > 0 ? Math.round((usersCompletedAll / totalUsers) * 100) : 0}%
            </p>
            <p className="text-sm text-muted-foreground">of users have completed all training modules</p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="font-medium">Average Modules per User</p>
            <p className="mt-1 text-2xl font-bold">
              {totalUsers > 0 ? (totalModulesCompleted / totalUsers).toFixed(1) : 0}
            </p>
            <p className="text-sm text-muted-foreground">out of {totalModules} total modules</p>
          </div>

          {modules.length > 0 && (
            <div className="rounded-lg border border-primary/20 bg-primary/10 p-4">
              <p className="font-medium">Most Popular Module</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {(() => {
                  const sortedModules = modules
                    .map((m) => ({ module: m, count: moduleStats[m.id] || 0 }))
                    .sort((a, b) => b.count - a.count)
                  const topModule = sortedModules[0]
                  return topModule.count > 0
                    ? `${topModule.module.title} is the most completed module with ${topModule.count} completions`
                    : "No modules completed yet"
                })()}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
