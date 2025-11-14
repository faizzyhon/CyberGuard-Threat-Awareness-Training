"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, ArrowRight, ArrowLeft, BookOpen, ClipboardCheck, AlertCircle } from "lucide-react"
import { doc, getDoc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { toast } from "sonner"
import type { Module, UserData } from "@/lib/types"
import { useParams } from "next/navigation"

type Stage = "intro" | "pre-test" | "learning" | "post-test" | "results"

export default function DynamicModulePage() {
  const params = useParams()
  const moduleId = params.moduleId as string
  const { user } = useAuth()
  const [moduleData, setModuleData] = useState<Module | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [stage, setStage] = useState<Stage>("intro")
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [preTestAnswers, setPreTestAnswers] = useState<number[]>([])
  const [postTestAnswers, setPostTestAnswers] = useState<number[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return

      try {
        // Fetch module data
        const moduleRef = doc(db, "modules", moduleId)
        const moduleDoc = await getDoc(moduleRef)

        if (moduleDoc.exists()) {
          const data = { id: moduleDoc.id, ...moduleDoc.data() } as Module
          console.log("[v0] Module data loaded:", {
            id: data.id,
            title: data.title,
            hasPreTest: !!data.preTestQuestions,
            preTestCount: data.preTestQuestions?.length || 0,
            hasPostTest: !!data.postTestQuestions,
            postTestCount: data.postTestQuestions?.length || 0,
            lessonsCount: data.lessons?.length || 0,
          })
          setModuleData(data)
        } else {
          console.log("[v0] Module not found:", moduleId)
        }

        // Fetch user data
        const userRef = doc(db, "users", user.uid)
        const userDoc = await getDoc(userRef)
        if (userDoc.exists()) {
          const data = userDoc.data() as UserData
          setUserData(data)

          // Check if module is already completed
          if (data.completedModules?.includes(moduleId)) {
            setStage("results")
          } else {
            // Resume from last lesson if in progress
            const lessonProgress = data.lessonProgress?.[moduleId]
            if (lessonProgress?.currentLesson) {
              setStage("learning")
              const lessonIndex = data.lessonProgress?.[moduleId]?.completedLessons?.length || 0
              setCurrentLessonIndex(lessonIndex)
            }
          }
        }
      } catch (error) {
        console.error("[v0] Error fetching data:", error)
        toast.error("Failed to load module")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user, moduleId])

  const handleStartPreTest = () => {
    if (!moduleData?.preTestQuestions || moduleData.preTestQuestions.length === 0) {
      toast.error("This module doesn't have a pre-test. Starting lessons...")
      setStage("learning")
      setCurrentLessonIndex(0)
      return
    }
    setStage("pre-test")
    setCurrentQuestionIndex(0)
    setPreTestAnswers([])
  }

  const handlePreTestAnswer = (answerIndex: number) => {
    const newAnswers = [...preTestAnswers]
    newAnswers[currentQuestionIndex] = answerIndex
    setPreTestAnswers(newAnswers)
  }

  const handleNextPreTestQuestion = () => {
    if (!moduleData) return
    if (!moduleData.preTestQuestions || moduleData.preTestQuestions.length === 0) {
      setStage("learning")
      return
    }
    if (currentQuestionIndex < moduleData.preTestQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      // Pre-test completed, move to learning
      setStage("learning")
      setCurrentLessonIndex(0)
      setCurrentQuestionIndex(0)
    }
  }

  const handlePostTestAnswer = (answerIndex: number) => {
    const newAnswers = [...postTestAnswers]
    newAnswers[currentQuestionIndex] = answerIndex
    setPostTestAnswers(newAnswers)
  }

  const handleNextPostTestQuestion = async () => {
    if (!moduleData) return
    if (!moduleData.postTestQuestions || moduleData.postTestQuestions.length === 0) {
      await completeModule()
      return
    }
    if (currentQuestionIndex < moduleData.postTestQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      // Post-test completed, calculate scores and save
      await completeModule()
    }
  }

  const completeModule = async () => {
    if (!user || !userData || !moduleData) return

    try {
      const preTestScore =
        moduleData.preTestQuestions?.length > 0 ? calculateScore(preTestAnswers, moduleData.preTestQuestions) : 0
      const postTestScore =
        moduleData.postTestQuestions?.length > 0 ? calculateScore(postTestAnswers, moduleData.postTestQuestions) : 100

      const userRef = doc(db, "users", user.uid)
      const moduleScores = userData.moduleScores || {}
      const completedModules = userData.completedModules || []
      const moduleResults = userData.moduleResults || {}

      await updateDoc(userRef, {
        completedModules: [...new Set([...completedModules, moduleId])],
        moduleScores: {
          ...moduleScores,
          [moduleId]: postTestScore,
        },
        moduleResults: {
          ...moduleResults,
          [moduleId]: {
            preTestScore,
            postTestScore,
            improvement: postTestScore - preTestScore,
            completedAt: new Date().toISOString(),
          },
        },
        totalScore: Object.values({ ...moduleScores, [moduleId]: postTestScore }).reduce((a, b) => a + b, 0),
      })

      setUserData({
        ...userData,
        completedModules: [...new Set([...completedModules, moduleId])],
        moduleScores: { ...moduleScores, [moduleId]: postTestScore },
        moduleResults: {
          ...moduleResults,
          [moduleId]: {
            preTestScore,
            postTestScore,
            improvement: postTestScore - preTestScore,
            completedAt: new Date().toISOString(),
          },
        },
      })

      setStage("results")
      toast.success("Module completed!")
    } catch (error) {
      console.error("[v0] Error completing module:", error)
      toast.error("Failed to save results")
    }
  }

  const calculateScore = (answers: number[], questions: any[]) => {
    if (!questions || questions.length === 0) return 0

    let correct = 0
    answers.forEach((answer, index) => {
      if (answer === questions[index]?.correctAnswer) {
        correct++
      }
    })
    return Math.round((correct / questions.length) * 100)
  }

  const markLessonComplete = async (lessonId: string) => {
    if (!user || !userData || !moduleData) return

    try {
      const userRef = doc(db, "users", user.uid)
      const lessonProgress = userData.lessonProgress || {}
      const moduleProgress = lessonProgress[moduleId] || {
        completedLessons: [],
        currentLesson: "",
        lastAccessed: "",
        videosWatched: [],
      }

      const updatedProgress = {
        ...lessonProgress,
        [moduleId]: {
          ...moduleProgress,
          completedLessons: [...new Set([...moduleProgress.completedLessons, lessonId])],
          currentLesson: moduleData.lessons[currentLessonIndex + 1]?.id || lessonId,
          lastAccessed: new Date().toISOString(),
          videosWatched:
            moduleData.lessons[currentLessonIndex].type === "video"
              ? [...new Set([...moduleProgress.videosWatched, lessonId])]
              : moduleProgress.videosWatched,
        },
      }

      await updateDoc(userRef, {
        lessonProgress: updatedProgress,
      })

      setUserData({ ...userData, lessonProgress: updatedProgress })
      toast.success("Progress saved!")
    } catch (error) {
      console.error("Error saving progress:", error)
      toast.error("Failed to save progress")
    }
  }

  const handleNextLesson = async () => {
    if (!moduleData) return

    const currentLesson = moduleData.lessons[currentLessonIndex]
    await markLessonComplete(currentLesson.id)

    if (currentLessonIndex < moduleData.lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1)
    } else {
      if (moduleData.postTestQuestions && moduleData.postTestQuestions.length > 0) {
        setStage("post-test")
        setCurrentQuestionIndex(0)
        setPostTestAnswers([])
      } else {
        // No post-test, complete module directly
        await completeModule()
      }
    }
  }

  const handlePreviousLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1)
    }
  }

  const getYouTubeEmbedUrl = (url: string) => {
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/)?.[1]
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading module...</p>
        </div>
      </div>
    )
  }

  if (!moduleData) {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="max-w-md">
          <CardContent className="flex flex-col items-center gap-4 pt-6">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <p className="text-center text-muted-foreground">Module not found</p>
            <Button onClick={() => (window.location.href = "/dashboard")}>Back to Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Intro Stage
  if (stage === "intro") {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">{moduleData.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">{moduleData.description}</p>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">What you'll learn:</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {moduleData.preTestQuestions && moduleData.preTestQuestions.length > 0 && (
                  <Card className="border-blue-500/20 bg-blue-500/5">
                    <CardContent className="flex items-start gap-3 pt-6">
                      <ClipboardCheck className="h-6 w-6 text-blue-500" />
                      <div>
                        <h4 className="font-semibold">Pre-Test</h4>
                        <p className="text-sm text-muted-foreground">
                          {moduleData.preTestQuestions.length} questions to assess your current knowledge
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card className="border-green-500/20 bg-green-500/5">
                  <CardContent className="flex items-start gap-3 pt-6">
                    <BookOpen className="h-6 w-6 text-green-500" />
                    <div>
                      <h4 className="font-semibold">Learning Content</h4>
                      <p className="text-sm text-muted-foreground">
                        {moduleData.lessons?.length || 0} lessons with videos, images, and text
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {moduleData.postTestQuestions && moduleData.postTestQuestions.length > 0 && (
                  <Card className="border-purple-500/20 bg-purple-500/5">
                    <CardContent className="flex items-start gap-3 pt-6">
                      <ClipboardCheck className="h-6 w-6 text-purple-500" />
                      <div>
                        <h4 className="font-semibold">Post-Test</h4>
                        <p className="text-sm text-muted-foreground">
                          {moduleData.postTestQuestions.length} questions to measure your improvement
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card className="border-orange-500/20 bg-orange-500/5">
                  <CardContent className="flex items-start gap-3 pt-6">
                    <CheckCircle2 className="h-6 w-6 text-orange-500" />
                    <div>
                      <h4 className="font-semibold">Results</h4>
                      <p className="text-sm text-muted-foreground">See your progress and earn points</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Button onClick={handleStartPreTest} size="lg" className="w-full gap-2">
              {moduleData.preTestQuestions && moduleData.preTestQuestions.length > 0 ? (
                <>
                  Start Pre-Test <ArrowRight className="h-5 w-5" />
                </>
              ) : (
                <>
                  Start Learning <BookOpen className="h-5 w-5" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Pre-Test Stage
  if (stage === "pre-test") {
    if (!moduleData.preTestQuestions || moduleData.preTestQuestions.length === 0) {
      return (
        <div className="flex items-center justify-center py-12">
          <Card className="max-w-md">
            <CardContent className="flex flex-col items-center gap-4 pt-6">
              <AlertCircle className="h-12 w-12 text-yellow-500" />
              <p className="text-center text-muted-foreground">This module doesn't have a pre-test</p>
              <Button onClick={() => setStage("learning")}>Start Learning</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    const currentQuestion = moduleData.preTestQuestions[currentQuestionIndex]
    if (!currentQuestion) {
      console.error("[v0] Current question is undefined at index:", currentQuestionIndex)
      return (
        <div className="flex items-center justify-center py-12">
          <Card className="max-w-md">
            <CardContent className="flex flex-col items-center gap-4 pt-6">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <p className="text-center text-muted-foreground">Error loading question</p>
              <Button onClick={() => setStage("intro")}>Back to Intro</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    const selectedAnswer = preTestAnswers[currentQuestionIndex]

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className="border-blue-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Pre-Test</CardTitle>
              <span className="text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {moduleData.preTestQuestions.length}
              </span>
            </div>
            <Progress value={((currentQuestionIndex + 1) / moduleData.preTestQuestions.length) * 100} className="h-2" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="mb-4 text-xl font-semibold">{currentQuestion.question}</h3>
              <div className="space-y-3">
                {currentQuestion.options?.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handlePreTestAnswer(index)}
                    className={`w-full rounded-lg border-2 p-4 text-left transition-all ${
                      selectedAnswer === index
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-border hover:border-blue-500/50 hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                          selectedAnswer === index ? "border-blue-500 bg-blue-500" : "border-border"
                        }`}
                      >
                        {selectedAnswer === index && <CheckCircle2 className="h-4 w-4 text-white" />}
                      </div>
                      <span>{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleNextPreTestQuestion}
              disabled={selectedAnswer === undefined}
              className="w-full gap-2"
            >
              {currentQuestionIndex < moduleData.preTestQuestions.length - 1 ? (
                <>
                  Next Question <ArrowRight className="h-5 w-5" />
                </>
              ) : (
                <>
                  Start Learning <BookOpen className="h-5 w-5" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Learning Stage
  if (stage === "learning") {
    const currentLesson = moduleData.lessons[currentLessonIndex]
    const isLessonCompleted = userData?.lessonProgress?.[moduleId]?.completedLessons.includes(currentLesson?.id)
    const progressPercentage = ((currentLessonIndex + 1) / moduleData.lessons.length) * 100

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className="border-green-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                Lesson {currentLessonIndex + 1} of {moduleData.lessons.length}
              </CardTitle>
              <span className="text-sm text-muted-foreground">{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </CardHeader>
          <CardContent className="space-y-6">
            {currentLesson && (
              <>
                <div>
                  <h3 className="mb-2 text-xl font-semibold">{currentLesson.title}</h3>
                  <p className="text-sm text-muted-foreground">{currentLesson.description}</p>
                </div>

                {currentLesson.type === "video" && (
                  <div className="aspect-video w-full overflow-hidden rounded-lg border">
                    <iframe
                      src={getYouTubeEmbedUrl(currentLesson.content)}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}

                {currentLesson.type === "image" && (
                  <div className="w-full overflow-hidden rounded-lg border">
                    <img
                      src={currentLesson.content || "/placeholder.svg"}
                      alt={currentLesson.title}
                      className="w-full"
                    />
                  </div>
                )}

                {currentLesson.type === "text" && (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="prose prose-sm max-w-none dark:prose-invert">
                        <p className="whitespace-pre-wrap">{currentLesson.content}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {isLessonCompleted && (
                  <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                    <div className="flex items-center gap-2 text-green-500">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="font-medium">Lesson completed!</span>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {currentLessonIndex > 0 && (
                    <Button variant="outline" onClick={handlePreviousLesson} className="gap-2 bg-transparent">
                      <ArrowLeft className="h-4 w-4" /> Previous
                    </Button>
                  )}
                  <Button onClick={handleNextLesson} className="flex-1 gap-2">
                    {currentLessonIndex < moduleData.lessons.length - 1 ? (
                      <>
                        Mark Complete & Continue <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Start Post-Test <ClipboardCheck className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Lesson List */}
        <Card>
          <CardHeader>
            <CardTitle>All Lessons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {moduleData.lessons.map((lesson, index) => {
                const completed = userData?.lessonProgress?.[moduleId]?.completedLessons.includes(lesson.id)
                return (
                  <button
                    key={lesson.id}
                    onClick={() => setCurrentLessonIndex(index)}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                      index === currentLessonIndex ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium">{lesson.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {lesson.type === "video" && `Video • ${lesson.duration || "?"} min`}
                        {lesson.type === "image" && "Image"}
                        {lesson.type === "text" && "Reading"}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Post-Test Stage
  if (stage === "post-test") {
    if (!moduleData.postTestQuestions || moduleData.postTestQuestions.length === 0) {
      // No post-test, complete module directly
      completeModule()
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-muted-foreground">Completing module...</p>
          </div>
        </div>
      )
    }

    const currentQuestion = moduleData.postTestQuestions[currentQuestionIndex]
    if (!currentQuestion) {
      console.error("[v0] Current post-test question is undefined at index:", currentQuestionIndex)
      return (
        <div className="flex items-center justify-center py-12">
          <Card className="max-w-md">
            <CardContent className="flex flex-col items-center gap-4 pt-6">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <p className="text-center text-muted-foreground">Error loading question</p>
              <Button onClick={() => setStage("learning")}>Back to Lessons</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    const selectedAnswer = postTestAnswers[currentQuestionIndex]

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className="border-purple-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Post-Test</CardTitle>
              <span className="text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {moduleData.postTestQuestions.length}
              </span>
            </div>
            <Progress
              value={((currentQuestionIndex + 1) / moduleData.postTestQuestions.length) * 100}
              className="h-2"
            />
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="mb-4 text-xl font-semibold">{currentQuestion.question}</h3>
              <div className="space-y-3">
                {currentQuestion.options?.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handlePostTestAnswer(index)}
                    className={`w-full rounded-lg border-2 p-4 text-left transition-all ${
                      selectedAnswer === index
                        ? "border-purple-500 bg-purple-500/10"
                        : "border-border hover:border-purple-500/50 hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                          selectedAnswer === index ? "border-purple-500 bg-purple-500" : "border-border"
                        }`}
                      >
                        {selectedAnswer === index && <CheckCircle2 className="h-4 w-4 text-white" />}
                      </div>
                      <span>{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleNextPostTestQuestion}
              disabled={selectedAnswer === undefined}
              className="w-full gap-2"
            >
              {currentQuestionIndex < moduleData.postTestQuestions.length - 1 ? (
                <>
                  Next Question <ArrowRight className="h-5 w-5" />
                </>
              ) : (
                <>
                  Complete Module <CheckCircle2 className="h-5 w-5" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Results Stage
  if (stage === "results") {
    const moduleResult = userData?.moduleResults?.[moduleId]
    const preTestScore = moduleResult?.preTestScore || 0
    const postTestScore = moduleResult?.postTestScore || userData?.moduleScores?.[moduleId] || 0
    const improvement = moduleResult?.improvement || 0

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className="border-orange-500/20">
          <CardHeader>
            <CardTitle className="text-3xl">Module Completed! 🎉</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-blue-500/20 bg-blue-500/5">
                <CardContent className="pt-6 text-center">
                  <p className="text-sm text-muted-foreground">Pre-Test Score</p>
                  <p className="text-4xl font-bold text-blue-500">{preTestScore}%</p>
                </CardContent>
              </Card>

              <Card className="border-purple-500/20 bg-purple-500/5">
                <CardContent className="pt-6 text-center">
                  <p className="text-sm text-muted-foreground">Post-Test Score</p>
                  <p className="text-4xl font-bold text-purple-500">{postTestScore}%</p>
                </CardContent>
              </Card>

              <Card className="border-green-500/20 bg-green-500/5">
                <CardContent className="pt-6 text-center">
                  <p className="text-sm text-muted-foreground">Improvement</p>
                  <p className="text-4xl font-bold text-green-500">
                    {improvement >= 0 ? "+" : ""}
                    {improvement}%
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Your Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Lessons Completed</span>
                  <span className="font-semibold">
                    {userData?.lessonProgress?.[moduleId]?.completedLessons?.length || 0} /{" "}
                    {moduleData.lessons?.length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Videos Watched</span>
                  <span className="font-semibold">
                    {userData?.lessonProgress?.[moduleId]?.videosWatched?.length || 0}
                  </span>
                </div>
                {moduleResult?.completedAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Completed On</span>
                    <span className="font-semibold">{new Date(moduleResult.completedAt).toLocaleDateString()}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-green-500" />
              <h3 className="mb-2 text-2xl font-bold">Great Job!</h3>
              <p className="text-muted-foreground">
                You've successfully completed the {moduleData.title} module
                {improvement > 0 && ` and improved your score by ${improvement}%`}.
              </p>
            </div>

            <Button onClick={() => (window.location.href = "/dashboard")} className="w-full" size="lg">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}
