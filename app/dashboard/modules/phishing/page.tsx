"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Shield, CheckCircle2, XCircle, ArrowRight, ArrowLeft, BookOpen, Trophy } from "lucide-react"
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
    question: "What is the primary goal of a phishing attack?",
    options: [
      "To install antivirus software",
      "To steal personal information or credentials",
      "To improve email security",
      "To send promotional content",
    ],
    correctAnswer: 1,
    explanation:
      "Phishing attacks aim to trick users into revealing sensitive information like passwords, credit card numbers, or personal data.",
  },
  {
    id: "pre-2",
    question: "Which of these is a common sign of a phishing email?",
    options: [
      "Professional company logo",
      "Urgent language demanding immediate action",
      "Personalized greeting with your name",
      "Clear contact information",
    ],
    correctAnswer: 1,
    explanation:
      "Phishing emails often create a sense of urgency to pressure victims into acting without thinking carefully.",
  },
  {
    id: "pre-3",
    question: "What should you do if you receive a suspicious email asking for your password?",
    options: [
      "Reply with your password immediately",
      "Click the link to verify your account",
      "Delete the email and report it as phishing",
      "Forward it to all your contacts",
    ],
    correctAnswer: 2,
    explanation:
      "Never provide passwords via email. Delete suspicious emails and report them to your IT department or email provider.",
  },
]

const postTestQuestions: Question[] = [
  {
    id: "post-1",
    question: "Which URL is most likely to be legitimate for a bank website?",
    options: [
      "http://bank-security-update.com",
      "https://www.yourbank.com",
      "https://yourbank-verify.net",
      "http://secure-yourbank.co",
    ],
    correctAnswer: 1,
    explanation:
      "Legitimate bank websites use HTTPS and their official domain name. Be wary of similar-looking domains with extra words or different extensions.",
  },
  {
    id: "post-2",
    question: "An email claims your account will be closed unless you click a link immediately. What should you do?",
    options: [
      "Click the link to save your account",
      "Reply asking for more information",
      "Go directly to the company's official website to check your account",
      "Forward the email to friends for advice",
    ],
    correctAnswer: 2,
    explanation:
      "Never click links in suspicious emails. Instead, navigate directly to the official website by typing the URL yourself or using a trusted bookmark.",
  },
  {
    id: "post-3",
    question: "What is 'spear phishing'?",
    options: [
      "Phishing attacks that target fish",
      "Targeted phishing attacks aimed at specific individuals or organizations",
      "Phishing emails with attachments",
      "Phishing attacks that use phone calls",
    ],
    correctAnswer: 1,
    explanation:
      "Spear phishing is a targeted attack where attackers research their victims and craft personalized messages to increase success rates.",
  },
  {
    id: "post-4",
    question: "Which of these is the BEST way to verify if an email is legitimate?",
    options: [
      "Check if it has a professional design",
      "See if it addresses you by name",
      "Contact the company directly using official contact information",
      "Click the link to see if it looks real",
    ],
    correctAnswer: 2,
    explanation:
      "The most reliable way to verify an email is to contact the company directly using contact information from their official website, not from the email.",
  },
  {
    id: "post-5",
    question: "What should you check before entering sensitive information on a website?",
    options: [
      "The website has colorful graphics",
      "The URL starts with HTTPS and shows a padlock icon",
      "The website loads quickly",
      "The website has a search bar",
    ],
    correctAnswer: 1,
    explanation:
      "Always verify that a website uses HTTPS (indicated by a padlock icon in the address bar) before entering sensitive information. This ensures the connection is encrypted.",
  },
]

export default function PhishingModulePage() {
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
          setIsCompleted(userData.completedModules?.includes("phishing") || false)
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
      // Calculate score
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

          if (!completedModules.includes("phishing")) {
            const newModuleScores = { ...moduleScores, phishing: score }
            const newTotalScore = Object.values(newModuleScores).reduce((sum: number, s) => sum + (s as number), 0)

            await updateDoc(userRef, {
              completedModules: [...completedModules, "phishing"],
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
            <h1 className="text-3xl font-bold text-balance">Phishing Attacks Module</h1>
            <p className="text-muted-foreground">Learn to identify and protect against phishing threats</p>
          </div>

          <Card>
            <CardHeader>
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Welcome to Phishing Awareness Training</CardTitle>
              <CardDescription>This module will teach you how to recognize and avoid phishing attacks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-2 font-semibold">What you'll learn:</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>How to identify phishing emails and websites</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Common tactics used by attackers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Best practices for protecting your information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>What to do if you encounter a phishing attempt</span>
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
            <p className="text-muted-foreground">Understanding phishing attacks</p>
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
              <CardTitle>What is Phishing?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                Phishing is a type of cyber attack where attackers impersonate legitimate organizations to trick victims
                into revealing sensitive information such as passwords, credit card numbers, or personal data.
              </p>
              <p>
                These attacks typically come through email, text messages, or fake websites that look nearly identical
                to legitimate ones.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Common Phishing Tactics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">1. Urgency and Fear</h4>
                <p className="text-sm text-muted-foreground">
                  Phishing emails often create a sense of urgency, claiming your account will be closed or you'll face
                  consequences if you don't act immediately.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">2. Spoofed Sender Addresses</h4>
                <p className="text-sm text-muted-foreground">
                  Attackers use email addresses that look similar to legitimate ones, often with slight misspellings or
                  different domains (e.g., "support@bankk.com" instead of "support@bank.com").
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">3. Fake Links and Websites</h4>
                <p className="text-sm text-muted-foreground">
                  Links in phishing emails lead to fake websites designed to look like the real thing. Always hover over
                  links to see the actual URL before clicking.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">4. Requests for Personal Information</h4>
                <p className="text-sm text-muted-foreground">
                  Legitimate companies will never ask for passwords, credit card numbers, or Social Security numbers via
                  email.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>How to Protect Yourself</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Verify the Sender</h4>
                  <p className="text-sm text-muted-foreground">
                    Check the email address carefully. Look for misspellings or unusual domains.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Don't Click Suspicious Links</h4>
                  <p className="text-sm text-muted-foreground">
                    Hover over links to see the actual URL. If it looks suspicious, don't click it.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Use Two-Factor Authentication</h4>
                  <p className="text-sm text-muted-foreground">
                    Enable 2FA on all important accounts to add an extra layer of security.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Contact Companies Directly</h4>
                  <p className="text-sm text-muted-foreground">
                    If you receive a suspicious email, contact the company directly using official contact information
                    from their website.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-medium">Keep Software Updated</h4>
                  <p className="text-sm text-muted-foreground">
                    Regular updates include security patches that protect against known vulnerabilities.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Red Flags to Watch For</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Generic greetings like "Dear Customer" instead of your name</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Poor grammar and spelling mistakes</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Mismatched or suspicious URLs</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Requests for sensitive information</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Threats or urgent language</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                  <span>Unexpected attachments</span>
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
            <p className="text-muted-foreground">Great job completing the phishing awareness module</p>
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
                    You've demonstrated strong understanding of phishing threats.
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
