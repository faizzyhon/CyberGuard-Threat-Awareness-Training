"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Lock, Smartphone, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background to-background/80">
        <div className="text-center">
          <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#071421]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-white/60 backdrop-blur-sm dark:bg-[#06121a]/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-md px-2 py-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <span className="text-lg font-semibold tracking-tight">CyberGuard</span>
            </div>
            <nav className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
              <Link href="#features" className="hover:text-primary">Features</Link>
              <Link href="#how" className="hover:text-primary">How it works</Link>
              <Link href="/pricing" className="hover:text-primary">Pricing</Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Sign up</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-24">
        <div className="mx-auto max-w-6xl grid items-center gap-12 md:grid-cols-2">
          <div className="space-y-6">
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              Master cybersecurity through interactive, hands-on learning
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl">
              Learn to identify and defend against real-world cyber threats with scenario-based labs,
              short video lessons, and progress tracking that adapts to your skill level.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/signup">
                <Button size="lg" className="flex items-center gap-2 shadow-md">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <Link href="/login">
                <Button size="lg" variant="outline" className="ml-0 sm:ml-2">
                  Log in
                </Button>
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-3 py-1">
                <span className="text-xs font-medium text-primary">Beginner → Pro</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-muted/5 px-3 py-1">
                <span className="text-xs text-muted-foreground">Hands-on labs</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-muted/5 px-3 py-1">
                <span className="text-xs text-muted-foreground">Certifications</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-gradient-to-b from-white to-muted/5 p-6 shadow-lg dark:from-[#0b1a20] dark:to-[#07121b]">
            <div className="flex flex-col gap-4">
              <div className="rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 p-4">
                <h3 className="font-semibold">Quick intro</h3>
                <p className="text-sm text-muted-foreground">
                  Follow a structured path: pre-test → interactive lessons → post-test → certificate.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-lg border p-3">
                  <div className="rounded-md bg-primary/10 p-2">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Phishing labs</p>
                    <p className="text-xs text-muted-foreground">Simulated emails & website recognition</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border p-3">
                  <div className="rounded-md bg-primary/10 p-2">
                    <Lock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Password hygiene</p>
                    <p className="text-xs text-muted-foreground">Password managers & MFA best practices</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border p-3">
                  <div className="rounded-md bg-primary/10 p-2">
                    <Smartphone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Mobile security</p>
                    <p className="text-xs text-muted-foreground">Identify malicious apps & permissions</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border p-3">
                  <div className="rounded-md bg-primary/10 p-2">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Progress tracking</p>
                    <p className="text-xs text-muted-foreground">See improvements after each module</p>
                  </div>
                </div>
              </div>

              <div className="mt-2 text-xs text-muted-foreground">Trusted by learners worldwide</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features / Threat Types */}
      <section id="features" className="container mx-auto px-4 py-16">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold">Learn About Critical Threats</h2>
          <p className="text-muted-foreground">Interactive modules covering the most common cyber threats</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="transform transition-all hover:-translate-y-1 hover:shadow-2xl">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Phishing Attacks</CardTitle>
              <CardDescription>
                Spot fraudulent emails and fake sites designed to steal credentials.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Recognize suspicious emails</li>
                <li>Identify fake websites</li>
                <li>Protect your credentials</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="transform transition-all hover:-translate-y-1 hover:shadow-2xl">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Credential Reuse</CardTitle>
              <CardDescription>Understand the danger of reusing passwords and how to prevent account takeover.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Password security best practices</li>
                <li>Multi-factor authentication</li>
                <li>Password manager usage</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="transform transition-all hover:-translate-y-1 hover:shadow-2xl">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Smartphone className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Malicious Apps</CardTitle>
              <CardDescription>Identify fake mobile apps that request excessive permissions or steal data.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>App permission analysis</li>
                <li>Identify fake apps</li>
                <li>Safe download practices</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how" className="border-t border-border bg-gradient-to-b from-white to-muted/5 py-16 dark:from-[#06121a]">
        <div className="container mx-auto px-4">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold">How it works</h2>
            <p className="text-muted-foreground">A short, structured approach to build and measure cybersecurity awareness</p>
          </div>

          <div className="mx-auto max-w-4xl">
            <div className="grid gap-8 md:grid-cols-4">
              <div className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                    1
                  </div>
                </div>
                <h3 className="mb-2 font-semibold">Pre-Test</h3>
                <p className="text-sm text-muted-foreground">Assess your current knowledge level</p>
              </div>

              <div className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                    2
                  </div>
                </div>
                <h3 className="mb-2 font-semibold">Learn</h3>
                <p className="text-sm text-muted-foreground">Interactive scenarios and short videos</p>
              </div>

              <div className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                    3
                  </div>
                </div>
                <h3 className="mb-2 font-semibold">Post-Test</h3>
                <p className="text-sm text-muted-foreground">Measure what you've learned</p>
              </div>

              <div className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                    4
                  </div>
                </div>
                <h3 className="mb-2 font-semibold">Track Progress</h3>
                <p className="text-sm text-muted-foreground">View scores and earn achievements</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <div className="mb-3 flex flex-col items-center gap-2 md:flex-row md:justify-between">
            <div className="text-sm">© 2025 CyberGuard</div>
            <div className="text-sm text-muted-foreground">Cybersecurity Awareness Training Platform</div>
          </div>
          <div className="mt-4 flex justify-center gap-4 text-xs text-muted-foreground">
            <a href="/privacy" className="hover:text-primary">Privacy</a>
            <a href="/terms" className="hover:text-primary">Terms</a>
            <a href="/contact" className="hover:text-primary">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
