"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Smartphone, CheckCircle2, XCircle, ArrowRight, ArrowLeft, BookOpen, Trophy, AlertTriangle } from "lucide-react"
import { doc, getDoc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { toast } from "sonner"

type Stage = "intro" | "pre-test" | "learning" | "post-test" | "results"

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

const preTestQuestions: Question[] = [
  {
    id: "pre-1",
    question: "What is a fake or malicious app?",
    options: [
      "An app that doesn't work properly",
      "An app designed to steal data or harm your device",
      "An app that costs money",
      "An app with bad reviews",
    ],
    correctAnswer: 1,
    explanation:
      "Fake or malicious apps are designed to steal personal information, install malware, or perform unauthorized actions on your device.",
  },
  {
    id: "pre-2",
    question: "Where is it safest to download mobile apps?",
    options: [
      "From any website",
      "From email attachments",
      "From official app stores (Google Play, Apple App Store)",
      "From social media links",
    ],
    correctAnswer: 2,
    explanation:
      "Official app stores have security measures and review processes to reduce the risk of malicious apps, though they're not 100% foolproof.",
  },
  {
    id: "pre-3",
    question: "What should you check before installing an app?",
    options: [
      "Only the app icon",
      "The app's permissions, reviews, and developer information",
      "Just the download count",
      "The app size",
    ],
    correctAnswer: 1,
    explanation:
      "Always review the permissions an app requests, read user reviews, check the developer's reputation, and look for red flags before installing.",
  },
]

const postTestQuestions: Question[] = [
  {
    id: "post-1",
    question: "A flashlight app requests access to your contacts, camera, and location. What should you do?",
    options: [
      "Install it anyway, all apps need these permissions",
      "Don't install it - these permissions are excessive for a flashlight",
      "Install it and grant all permissions",
      "Install it but disable the permissions later",
    ],
    correctAnswer: 1,
    explanation:
      "A flashlight app should only need camera access (for the flash). Requesting contacts and location is a major red flag indicating potential malicious intent.",
  },
  {
    id: "post-2",
    question: "Which of these is a warning sign of a fake app?",
    options: [
      "Millions of downloads",
      "Recent updates",
      "Poor grammar in the description and many negative reviews",
      "Available in multiple languages",
    ],
    correctAnswer: 2,
    explanation:
      "Poor grammar, spelling errors, and numerous negative reviews mentioning suspicious behavior are clear warning signs of a potentially malicious app.",
  },
  {
    id: "post-3",
    question: "What is 'app cloning' or 'app impersonation'?",
    options: [
      "Making a backup of an app",
      "Creating a fake app that looks like a legitimate popular app",
      "Running two instances of the same app",
      "Sharing an app with friends",
    ],
    correctAnswer: 1,
    explanation:
      "App cloning is when attackers create fake versions of popular apps with similar names and icons to trick users into downloading malware.",
  },
  {
    id: "post-4",
    question: "An app you installed is draining your battery and using data in the background. What should you do?",
    options: [
      "Ignore it, all apps do this",
      "Uninstall the app immediately and run a security scan",
      "Just disable background data",
      "Wait and see if it improves",
    ],
    correctAnswer: 1,
    explanation:
      "Excessive battery drain and background data usage can indicate malicious activity. Uninstall the app and scan your device for malware.",
  },
  {
    id: "post-5",
    question: "What is the BEST way to verify an app is legitimate?",
    options: [
      "Check if it has a professional-looking icon",
      "See if it has any downloads",
      "Verify the developer name matches the official company and check reviews",
      "Install it and see what happens",
    ],
    correctAnswer: 2,
    explanation:
      "Always verify the developer name matches the official company, check the number of downloads, read recent reviews, and look for the official website link.",
  },
]

export default function FakeAppsModulePage() {
  const { user } = useAuth()
  const [stage, setStage] = useState<Stage>("intro")
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [preTestScore, setPreTestScore] = useState(0)
  const [postTestScore, setPostTestScore] = useState(0)
  const [showExplanation, setShowExplanation] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  useEffect(() => {
    const checkCompletion = async () => {
      if (user) {
        const userRef = doc(db, "users", user.uid)
        const userDoc = await getDoc(userRef)
        if (userDoc.exists()) {
          const userData = userDoc.data()
          setIsCompleted(userData.completedModules?.includes("fake-apps") || false)
        }
      }
    }
    checkCompletion()
  }, [user])

  const getCurrentQuestions = () => {
    return stage === "pre-test" ? preTestQuestions : postTestQuestions
  }

  const currentQuestions = getCurrentQuestions()
  const currentQuestion = currentQuestions[currentQuestionIndex]

  const handleAnswer = (value: string) => {
    setAnswers({ ...answers, [currentQuestion.id]: Number.parseInt(value) })
    setShowExplanation(false)
  }

  const handleNext = () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setShowExplanation(false)
    } else {
      const score = currentQuestions.reduce((acc, q) => {
        return acc + (answers[q.id] === q.correctAnswer ? 1 : 0)
      }, 0)

      const percentage = Math.round((score / currentQuestions.length) * 100)

      if (stage === "pre-test") {
        setPreTestScore(percentage)
        setStage("learning")
        setCurrentQuestionIndex(0)
        setAnswers({})
      } else {
        setPostTestScore(percentage)
        saveResults(percentage)
        setStage("results")
      }
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setShowExplanation(false)
    }
  }

  const saveResults = async (score: number) => {
    if (user) {
      try {
        const userRef = doc(db, "users", user.uid)
        const userDoc = await getDoc(userRef)

        if (userDoc.exists()) {
          const userData = userDoc.data()
          const completedModules = userData.completedModules || []
          const moduleScores = userData.moduleScores || {}

          if (!completedModules.includes("fake-apps")) {
            const newModuleScores = { ...moduleScores, "fake-apps": score }
            const newTotalScore = Object.values(newModuleScores).reduce((sum: number, s) => sum + (s as number), 0)

            await updateDoc(userRef, {
              completedModules: [...completedModules, "fake-apps"],
              moduleScores: newModuleScores,
              totalScore: newTotalScore,
              lastUpdated: new Date().toISOString(),
            })
            toast.success("Module completed! Your progress has been saved.")
          } else {
            toast.info("You've already completed this module.")
          }
        }
      } catch (error) {
        console.error("Error saving results:", error)
        toast.error("Failed to save your progress.")
      }
    }
  }

  const isAnswered = answers[currentQuestion?.id] !== undefined

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Intro Stage */}
      {stage === "intro" && (
        <>
          <div>
            <h1 className="text-3xl font-bold text-balance">Fake Apps Module</h1>
            <p className="text-muted-foreground">Learn to identify and avoid malicious mobile applications</p>
          </div>

          <Card>
            <CardHeader>
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10">
                <Smartphone className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Welcome to Mobile App Security Training</CardTitle>
              <CardDescription>
                This module will teach you how to identify fake apps and protect your mobile devices
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-2 font-semibold">What you'll learn:</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>How to identify fake and malicious apps</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Understanding app permissions and why they matter</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Safe app download practices</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>What to do if you've installed a malicious app</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-2 font-semibold">Module Structure:</h3>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  <li>1. Pre-Test: Assess your current knowledge</li>
                  <li>2. Learning: Interactive content and examples</li>
                  <li>3. Post-Test: Measure your improvement</li>
                </ol>
              </div>

              {isCompleted && (
                <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                  <div className="flex items-center gap-2 text-green-500">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-medium">You've already completed this module</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">You can review the content or retake the tests</p>
                </div>
              )}

              <Button onClick={() => setStage("pre-test")} className="w-full gap-2">
                Start Module <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {/* Pre-Test and Post-Test Stages */}
      {(stage === "pre-test" || stage === "post-test") && (
        <>
          <div>
            <h1 className="text-3xl font-bold text-balance">{stage === "pre-test" ? "Pre-Test" : "Post-Test"}</h1>
            <p className="text-muted-foreground">
              {stage === "pre-test" ? "Let's assess your current knowledge" : "Test what you've learned"}
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  Question {currentQuestionIndex + 1} of {currentQuestions.length}
                </CardTitle>
                <span className="text-sm text-muted-foreground">
                  {Math.round(((currentQuestionIndex + 1) / currentQuestions.length) * 100)}%
                </span>
              </div>
              <Progress value={((currentQuestionIndex + 1) / currentQuestions.length) * 100} className="h-2" />
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-4 text-lg font-medium">{currentQuestion.question}</h3>
                <RadioGroup value={answers[currentQuestion.id]?.toString()} onValueChange={handleAnswer}>
                  {currentQuestion.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2 rounded-lg border p-4">
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                      <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {showExplanation && isAnswered && (
                <div
                  className={`rounded-lg border p-4 ${
                    answers[currentQuestion.id] === currentQuestion.correctAnswer
                      ? "border-green-500/20 bg-green-500/10"
                      : "border-red-500/20 bg-red-500/10"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {answers[currentQuestion.id] === currentQuestion.correctAnswer ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 text-red-500" />
                    )}
                    <div>
                      <p className="font-medium">
                        {answers[currentQuestion.id] === currentQuestion.correctAnswer ? "Correct!" : "Incorrect"}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">{currentQuestion.explanation}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {currentQuestionIndex > 0 && (
                  <Button variant="outline" onClick={handlePrevious} className="gap-2 bg-transparent">
                    <ArrowLeft className="h-4 w-4" /> Previous
                  </Button>
                )}
                {!showExplanation && isAnswered && (
                  <Button variant="outline" onClick={() => setShowExplanation(true)} className="flex-1">
                    Show Explanation
                  </Button>
                )}
                <Button onClick={handleNext} disabled={!isAnswered} className="flex-1 gap-2">
                  {currentQuestionIndex < currentQuestions.length - 1 ? (
                    <>
                      Next <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Finish <CheckCircle2 className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Learning Stage */}
      {stage === "learning" && (
        <>
          <div>
            <h1 className="text-3xl font-bold text-balance">Learning Content</h1>
            <p className="text-muted-foreground">Understanding mobile app security</p>
          </div>

          {preTestScore > 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <span className="text-2xl font-bold">{preTestScore}%</span>
                  </div>
                  <div>
                    <p className="font-medium">Pre-Test Score</p>
                    <p className="text-sm text-muted-foreground">Let's improve your knowledge!</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>What Are Fake and Malicious Apps?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                Fake or malicious apps are applications designed to look legitimate but actually steal your data,
                install malware, display unwanted ads, or perform unauthorized actions on your device.
              </p>
              <p>
                These apps often impersonate popular applications, use similar names and icons, and may even appear in
                official app stores before being detected and removed.
              </p>
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-5 w-5 text-red-500" />
                  <div>
                    <p className="font-medium text-red-500">Real-World Example:</p>
                    <p className="mt-2 text-muted-foreground">
                      In 2022, over 200 malicious apps were found on Google Play Store, disguised as legitimate
                      utilities and games. They had been downloaded millions of times before being removed.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Common Types of Malicious Apps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">1. App Clones</h4>
                <p className="text-sm text-muted-foreground">
                  Fake versions of popular apps with similar names like "WhatsApp" vs "WhatsAp" or "Instagram" vs
                  "Instgram". They look identical but steal your data.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">2. Trojan Apps</h4>
                <p className="text-sm text-muted-foreground">
                  Apps that appear to provide legitimate functionality but secretly install malware, spyware, or
                  ransomware on your device.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">3. Adware Apps</h4>
                <p className="text-sm text-muted-foreground">
                  Apps that bombard you with excessive advertisements, sometimes even when the app isn't running, and
                  may track your behavior.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">4. Fake Utility Apps</h4>
                <p className="text-sm text-muted-foreground">
                  Apps claiming to clean your phone, boost battery, or provide security but actually request excessive
                  permissions and steal data.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Understanding App Permissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                App permissions control what data and features an app can access on your device. Always review
                permissions before installing an app and ask yourself: "Does this app really need this permission?"
              </p>

              <div>
                <h4 className="mb-2 font-medium">Common Permissions and What They Mean:</h4>
                <div className="space-y-3">
                  <div className="rounded-lg border p-3">
                    <p className="font-medium">Camera & Microphone</p>
                    <p className="text-muted-foreground">
                      Needed for: Video calls, photo apps, voice recorders
                      <br />
                      <span className="text-red-500">
                        Red flag if requested by: Flashlight, calculator, wallpaper apps
                      </span>
                    </p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="font-medium">Location</p>
                    <p className="text-muted-foreground">
                      Needed for: Maps, weather, ride-sharing apps
                      <br />
                      <span className="text-red-500">
                        Red flag if requested by: Simple games, flashlight, calculator apps
                      </span>
                    </p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="font-medium">Contacts</p>
                    <p className="text-muted-foreground">
                      Needed for: Messaging apps, social media
                      <br />
                      <span className="text-red-500">Red flag if requested by: Games, utilities, wallpaper apps</span>
                    </p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="font-medium">SMS & Phone</p>
                    <p className="text-muted-foreground">
                      Needed for: Messaging apps, phone dialers
                      <br />
                      <span className="text-red-500">
                        Red flag if requested by: Most other apps - this can be used to send premium SMS
                      </span>
                    </p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="font-medium">Storage</p>
                    <p className="text-muted-foreground">
                      Needed for: Most apps to save data
                      <br />
                      Generally acceptable, but be cautious with apps that don't need to save anything
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Red Flags: How to Spot Fake Apps</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Misspelled app name or developer name</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Poor quality app icon or screenshots</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Very few downloads compared to the "official" version</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Excessive permissions that don't match the app's purpose</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Poor grammar and spelling in the description</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Many negative reviews mentioning malware or suspicious behavior</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Recently published with suspiciously high download numbers</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>No official website or contact information</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Safe App Download Practices</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Use Official App Stores</h4>
                  <p className="text-sm text-muted-foreground">
                    Download apps only from Google Play Store, Apple App Store, or other official sources. Avoid
                    third-party app stores.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Verify the Developer</h4>
                  <p className="text-sm text-muted-foreground">
                    Check that the developer name matches the official company. Look for verified badges or checkmarks.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Read Reviews Carefully</h4>
                  <p className="text-sm text-muted-foreground">
                    Read recent reviews, not just the rating. Look for mentions of suspicious behavior, excessive ads,
                    or data theft.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Check Permissions Before Installing</h4>
                  <p className="text-sm text-muted-foreground">
                    Review what permissions the app requests. If they seem excessive or unrelated to the app's function,
                    don't install it.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Keep Your Device Updated</h4>
                  <p className="text-sm text-muted-foreground">
                    Regular OS updates include security patches that protect against known vulnerabilities exploited by
                    malicious apps.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Use Mobile Security Software</h4>
                  <p className="text-sm text-muted-foreground">
                    Consider installing reputable mobile security apps that can scan for malware and warn about
                    suspicious apps.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What to Do If You've Installed a Malicious App</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold">
                    1
                  </span>
                  <div>
                    <p className="font-medium">Uninstall the app immediately</p>
                    <p className="text-muted-foreground">
                      Remove the suspicious app from your device as soon as possible.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold">
                    2
                  </span>
                  <div>
                    <p className="font-medium">Run a security scan</p>
                    <p className="text-muted-foreground">
                      Use mobile security software to scan for any remaining malware.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold">
                    3
                  </span>
                  <div>
                    <p className="font-medium">Change your passwords</p>
                    <p className="text-muted-foreground">
                      Change passwords for important accounts, especially if the app had access to them.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold">
                    4
                  </span>
                  <div>
                    <p className="font-medium">Monitor your accounts</p>
                    <p className="text-muted-foreground">
                      Watch for suspicious activity in your bank accounts, email, and social media.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold">
                    5
                  </span>
                  <div>
                    <p className="font-medium">Report the app</p>
                    <p className="text-muted-foreground">
                      Report the malicious app to the app store to help protect other users.
                    </p>
                  </div>
                </li>
              </ol>
            </CardContent>
          </Card>

          <Button onClick={() => setStage("post-test")} className="w-full gap-2">
            Continue to Post-Test <ArrowRight className="h-4 w-4" />
          </Button>
        </>
      )}

      {/* Results Stage */}
      {stage === "results" && (
        <>
          <div>
            <h1 className="text-3xl font-bold text-balance">Module Complete!</h1>
            <p className="text-muted-foreground">Great job completing the mobile app security module</p>
          </div>

          <Card>
            <CardHeader>
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Trophy className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Your Results</CardTitle>
              <CardDescription>See how much you've improved</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <p className="text-sm font-medium text-muted-foreground">Pre-Test Score</p>
                  <p className="mt-2 text-3xl font-bold">{preTestScore}%</p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm font-medium text-muted-foreground">Post-Test Score</p>
                  <p className="mt-2 text-3xl font-bold">{postTestScore}%</p>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <p className="text-sm font-medium text-muted-foreground">Improvement</p>
                <p className="mt-2 text-3xl font-bold">
                  {postTestScore - preTestScore > 0 ? "+" : ""}
                  {postTestScore - preTestScore}%
                </p>
              </div>

              {postTestScore >= 80 && (
                <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                  <div className="flex items-center gap-2 text-green-500">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-medium">Excellent work!</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    You've demonstrated strong understanding of mobile app security.
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => (window.location.href = "/dashboard")} className="flex-1">
                  Back to Dashboard
                </Button>
                <Button
                  onClick={() => {
                    setStage("intro")
                    setCurrentQuestionIndex(0)
                    setAnswers({})
                    setPreTestScore(0)
                    setPostTestScore(0)
                  }}
                  className="flex-1"
                >
                  Retake Module
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
