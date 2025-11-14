"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Lock, CheckCircle2, XCircle, ArrowRight, ArrowLeft, BookOpen, Trophy, Key, Shield } from "lucide-react"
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
    question: "What is the main risk of using the same password across multiple accounts?",
    options: [
      "It's easier to remember",
      "If one account is breached, all accounts are at risk",
      "It makes logging in faster",
      "It's recommended by security experts",
    ],
    correctAnswer: 1,
    explanation:
      "When you reuse passwords, a breach of one account compromises all accounts using that password, creating a domino effect of security failures.",
  },
  {
    id: "pre-2",
    question: "What is a strong password?",
    options: [
      "Your birthday and name",
      "A common word with numbers",
      "A long, random combination of letters, numbers, and symbols",
      "The same password you use everywhere",
    ],
    correctAnswer: 2,
    explanation:
      "Strong passwords are long (12+ characters), random, and include a mix of uppercase, lowercase, numbers, and special characters.",
  },
  {
    id: "pre-3",
    question: "What is two-factor authentication (2FA)?",
    options: [
      "Using two different passwords",
      "An additional security layer requiring a second form of verification",
      "Logging in twice",
      "Having two email accounts",
    ],
    correctAnswer: 1,
    explanation:
      "2FA adds an extra layer of security by requiring something you know (password) and something you have (phone, security key, or authenticator app).",
  },
]

const postTestQuestions: Question[] = [
  {
    id: "post-1",
    question: "Which of these is the BEST password practice?",
    options: [
      "Use the same strong password everywhere",
      "Use unique passwords for each account with a password manager",
      "Write all passwords in a notebook",
      "Use simple passwords that are easy to remember",
    ],
    correctAnswer: 1,
    explanation:
      "Using unique passwords for each account, managed by a reputable password manager, is the gold standard for password security.",
  },
  {
    id: "post-2",
    question: "How often should you change your passwords?",
    options: [
      "Every week",
      "Never, if they're strong and unique",
      "Only when there's evidence of a breach or compromise",
      "Every day",
    ],
    correctAnswer: 2,
    explanation:
      "Modern security guidance suggests changing passwords only when necessary (after a breach), as frequent changes often lead to weaker, predictable passwords.",
  },
  {
    id: "post-3",
    question: "What should you do if you discover one of your accounts was involved in a data breach?",
    options: [
      "Ignore it if you haven't noticed any problems",
      "Change the password only for that account",
      "Change passwords for that account AND any other accounts using the same password",
      "Delete all your accounts",
    ],
    correctAnswer: 2,
    explanation:
      "If you've reused a password, you must change it everywhere it was used. This is why unique passwords are so important.",
  },
  {
    id: "post-4",
    question: "Which type of two-factor authentication is MOST secure?",
    options: ["SMS text messages", "Email codes", "Hardware security keys or authenticator apps", "Security questions"],
    correctAnswer: 2,
    explanation:
      "Hardware security keys and authenticator apps are more secure than SMS because they can't be intercepted or redirected by attackers.",
  },
  {
    id: "post-5",
    question: "What is a password manager?",
    options: [
      "A person who remembers your passwords",
      "A secure application that stores and generates strong passwords",
      "A notebook for writing passwords",
      "A browser's save password feature",
    ],
    correctAnswer: 1,
    explanation:
      "Password managers securely store encrypted passwords, generate strong random passwords, and auto-fill credentials, making it easy to use unique passwords everywhere.",
  },
]

export default function CredentialReuseModulePage() {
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
          setIsCompleted(userData.completedModules?.includes("credential-reuse") || false)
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

          if (!completedModules.includes("credential-reuse")) {
            const newModuleScores = { ...moduleScores, "credential-reuse": score }
            const newTotalScore = Object.values(newModuleScores).reduce((sum: number, s) => sum + (s as number), 0)

            await updateDoc(userRef, {
              completedModules: [...completedModules, "credential-reuse"],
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
            <h1 className="text-3xl font-bold text-balance">Credential Reuse Module</h1>
            <p className="text-muted-foreground">Learn about password security and credential management</p>
          </div>

          <Card>
            <CardHeader>
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Welcome to Credential Security Training</CardTitle>
              <CardDescription>
                This module will teach you the importance of unique passwords and proper credential management
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-2 font-semibold">What you'll learn:</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Why password reuse is dangerous</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>How to create and manage strong passwords</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>The benefits of password managers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>How to use two-factor authentication effectively</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-2 font-semibold">Module Structure:</h3>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  <li>1. Pre-Test: Assess your current knowledge</li>
                  <li>2. Learning: Interactive content and best practices</li>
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
            <p className="text-muted-foreground">Understanding credential security</p>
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
              <CardTitle>The Danger of Password Reuse</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                Password reuse is one of the most common and dangerous security mistakes. When you use the same password
                across multiple accounts, a single data breach can compromise all of your accounts.
              </p>
              <p>
                Attackers use a technique called "credential stuffing" where they take leaked username/password
                combinations from one breach and try them on other popular websites. If you've reused passwords, this
                attack will succeed.
              </p>
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
                <p className="font-medium text-red-500">Real-World Impact:</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  In 2020, over 500,000 Zoom accounts were compromised due to credential stuffing attacks using
                  passwords from previous breaches. Users who reused passwords had multiple accounts compromised.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Creating Strong Passwords</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">Length Matters Most</h4>
                <p className="text-sm text-muted-foreground">
                  Aim for at least 12-16 characters. Longer passwords are exponentially harder to crack.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Use a Mix of Characters</h4>
                <p className="text-sm text-muted-foreground">
                  Combine uppercase letters, lowercase letters, numbers, and special symbols (!@#$%^&*).
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Avoid Personal Information</h4>
                <p className="text-sm text-muted-foreground">
                  Don't use birthdays, names, addresses, or other information that could be found on social media.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Don't Use Dictionary Words</h4>
                <p className="text-sm text-muted-foreground">
                  Attackers use dictionary attacks that try common words and phrases. Random combinations are much
                  stronger.
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <div className="flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Good Example:</span>
                </div>
                <code className="mt-2 block rounded bg-muted p-2 text-sm">T7$mK9#pL2@qR5&nW8</code>
              </div>

              <div className="rounded-lg border p-4">
                <div className="flex items-center gap-2 text-red-500">
                  <XCircle className="h-5 w-5" />
                  <span className="font-medium">Bad Example:</span>
                </div>
                <code className="mt-2 block rounded bg-muted p-2 text-sm">Password123!</code>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Key className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Password Managers: Your Best Friend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                Password managers are secure applications that store all your passwords in an encrypted vault. You only
                need to remember one strong master password.
              </p>

              <div>
                <h4 className="mb-2 font-medium">Benefits of Password Managers:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Generate strong, random passwords for each account</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Automatically fill in login credentials</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Sync passwords across all your devices</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Alert you to compromised passwords</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Store secure notes and other sensitive information</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border p-4">
                <p className="font-medium">Popular Password Managers:</p>
                <p className="mt-2 text-muted-foreground">
                  1Password, Bitwarden, LastPass, Dashlane, and built-in options like iCloud Keychain or Google Password
                  Manager.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Two-Factor Authentication (2FA)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                Two-factor authentication adds an extra layer of security by requiring two different forms of
                verification: something you know (password) and something you have (phone, security key).
              </p>

              <div>
                <h4 className="mb-2 font-medium">Types of 2FA (from most to least secure):</h4>
                <div className="space-y-3">
                  <div className="rounded-lg border p-3">
                    <p className="font-medium">1. Hardware Security Keys</p>
                    <p className="text-muted-foreground">
                      Physical devices like YubiKey that you plug into your computer or tap on your phone.
                    </p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="font-medium">2. Authenticator Apps</p>
                    <p className="text-muted-foreground">
                      Apps like Google Authenticator, Authy, or Microsoft Authenticator that generate time-based codes.
                    </p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="font-medium">3. SMS Text Messages</p>
                    <p className="text-muted-foreground">
                      Codes sent via text message. Less secure due to SIM swapping attacks, but better than nothing.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-primary/20 bg-primary/10 p-4">
                <p className="font-medium">Pro Tip:</p>
                <p className="mt-2 text-muted-foreground">
                  Enable 2FA on all important accounts: email, banking, social media, and work accounts. Even if your
                  password is compromised, 2FA prevents unauthorized access.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Best Practices Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <span>Use a unique password for every account</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <span>Make passwords at least 12-16 characters long</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <span>Use a password manager to generate and store passwords</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <span>Enable two-factor authentication on all important accounts</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <span>Change passwords immediately if you suspect a breach</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <span>Never share passwords via email or text message</span>
                </li>
              </ul>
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
            <p className="text-muted-foreground">Great job completing the credential security module</p>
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
                    You've demonstrated strong understanding of password security.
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
