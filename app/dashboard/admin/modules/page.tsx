"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Video, ImageIcon, FileText, CheckCircle2 } from "lucide-react"
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { toast } from "sonner"
import type { Module, Lesson, Question } from "@/lib/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function AdminModulesPage() {
  const { isAdmin } = useAuth()
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingModule, setEditingModule] = useState<Module | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [initializing, setInitializing] = useState(false)

  useEffect(() => {
    if (isAdmin) {
      fetchModules()
    }
  }, [isAdmin])

  const fetchModules = async () => {
    try {
      console.log("[v0] Fetching modules from Firestore...")
      const modulesRef = collection(db, "modules")
      const snapshot = await getDocs(modulesRef)
      console.log("[v0] Modules snapshot size:", snapshot.size)

      const modulesData = snapshot.docs.map((doc) => {
        console.log("[v0] Module doc:", doc.id, doc.data())
        return {
          id: doc.id,
          ...doc.data(),
        }
      }) as Module[]

      setModules(modulesData.sort((a, b) => a.order - b.order))
      setError(null)
      console.log("[v0] Modules loaded successfully:", modulesData.length)
    } catch (error: any) {
      console.error("[v0] Error fetching modules:", error)
      console.error("[v0] Error code:", error.code)
      console.error("[v0] Error message:", error.message)
      setError(error.message || "Failed to load modules")
      toast.error("Failed to load modules: " + (error.message || "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm("Are you sure you want to delete this module?")) return

    try {
      await deleteDoc(doc(db, "modules", moduleId))
      toast.success("Module deleted successfully")
      fetchModules()
    } catch (error) {
      console.error("Error deleting module:", error)
      toast.error("Failed to delete module")
    }
  }

  const handleInitializeModules = async () => {
    setInitializing(true)
    try {
      const response = await fetch("/api/admin/initialize-modules", {
        method: "POST",
      })
      const data = await response.json()

      if (response.ok) {
        toast.success(data.message)
        fetchModules()
      } else {
        toast.error(data.error || "Failed to initialize modules")
      }
    } catch (error) {
      console.error("[v0] Error initializing modules:", error)
      toast.error("Failed to initialize modules")
    } finally {
      setInitializing(false)
    }
  }

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Access denied. Admin privileges required.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading modules...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Module Management</h1>
            <p className="text-muted-foreground">Create, edit, and manage training modules</p>
          </div>
        </div>
        <Card className="border-destructive">
          <CardContent className="py-12 text-center space-y-4">
            <p className="text-destructive font-semibold">Error loading modules</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <p className="text-sm text-muted-foreground">
              This might be due to Firebase permissions. Check the console for details.
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={fetchModules} variant="outline">
                Retry
              </Button>
              <Button onClick={handleInitializeModules} disabled={initializing}>
                {initializing ? "Initializing..." : "Initialize Default Modules"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Module Management</h1>
          <p className="text-muted-foreground">Create, edit, and manage training modules</p>
        </div>
        <div className="flex gap-2">
          {modules.length === 0 && (
            <Button variant="outline" onClick={handleInitializeModules} disabled={initializing}>
              {initializing ? "Initializing..." : "Initialize Modules"}
            </Button>
          )}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={() => setEditingModule(null)}>
                <Plus className="h-4 w-4" />
                Add Module
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingModule ? "Edit Module" : "Create New Module"}</DialogTitle>
                <DialogDescription>
                  {editingModule ? "Update module details and lessons" : "Add a new training module with lessons"}
                </DialogDescription>
              </DialogHeader>
              <ModuleForm
                module={editingModule}
                onSave={() => {
                  setIsDialogOpen(false)
                  fetchModules()
                }}
                onCancel={() => setIsDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <Card key={module.id}>
            <CardHeader>
              <CardTitle>{module.title}</CardTitle>
              <CardDescription>{module.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground">
                <p>Lessons: {module.lessons?.length || 0}</p>
                <p>Pre-test questions: {module.preTestQuestions?.length || 0}</p>
                <p>Post-test questions: {module.postTestQuestions?.length || 0}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => {
                    setEditingModule(module)
                    setIsDialogOpen(true)
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteModule(module.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {modules.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <p className="text-muted-foreground">No modules yet. Create your first module to get started.</p>
            <Button onClick={handleInitializeModules} disabled={initializing}>
              {initializing ? "Initializing..." : "Initialize Default Modules"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ModuleForm({
  module,
  onSave,
  onCancel,
}: {
  module: Module | null
  onSave: () => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    title: module?.title || "",
    description: module?.description || "",
    icon: module?.icon || "Shield",
    order: module?.order || 0,
  })
  const [lessons, setLessons] = useState<Lesson[]>(module?.lessons || [])
  const [preTestQuestions, setPreTestQuestions] = useState<Question[]>(module?.preTestQuestions || [])
  const [postTestQuestions, setPostTestQuestions] = useState<Question[]>(module?.postTestQuestions || [])
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const moduleData = {
        ...formData,
        lessons,
        preTestQuestions,
        postTestQuestions,
        updatedAt: new Date().toISOString(),
        ...(module ? {} : { createdAt: new Date().toISOString() }),
      }

      if (module) {
        await updateDoc(doc(db, "modules", module.id), moduleData)
        toast.success("Module updated successfully")
      } else {
        await addDoc(collection(db, "modules"), moduleData)
        toast.success("Module created successfully")
      }

      onSave()
    } catch (error) {
      console.error("Error saving module:", error)
      toast.error("Failed to save module")
    } finally {
      setSaving(false)
    }
  }

  const addLesson = () => {
    const newLesson: Lesson = {
      id: `lesson-${Date.now()}`,
      title: "",
      type: "video",
      content: "",
      description: "",
      order: lessons.length,
    }
    setLessons([...lessons, newLesson])
  }

  const updateLesson = (index: number, field: keyof Lesson, value: any) => {
    const updated = [...lessons]
    updated[index] = { ...updated[index], [field]: value }
    setLessons(updated)
  }

  const removeLesson = (index: number) => {
    setLessons(lessons.filter((_, i) => i !== index))
  }

  const addPreTestQuestion = () => {
    const newQuestion: Question = {
      id: `question-${Date.now()}`,
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      explanation: "",
    }
    setPreTestQuestions([...preTestQuestions, newQuestion])
  }

  const updatePreTestQuestion = (index: number, field: keyof Question, value: any) => {
    const updated = [...preTestQuestions]
    updated[index] = { ...updated[index], [field]: value }
    setPreTestQuestions(updated)
  }

  const updatePreTestOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...preTestQuestions]
    const options = [...updated[questionIndex].options]
    options[optionIndex] = value
    updated[questionIndex] = { ...updated[questionIndex], options }
    setPreTestQuestions(updated)
  }

  const removePreTestQuestion = (index: number) => {
    setPreTestQuestions(preTestQuestions.filter((_, i) => i !== index))
  }

  const addPostTestQuestion = () => {
    const newQuestion: Question = {
      id: `question-${Date.now()}`,
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      explanation: "",
    }
    setPostTestQuestions([...postTestQuestions, newQuestion])
  }

  const updatePostTestQuestion = (index: number, field: keyof Question, value: any) => {
    const updated = [...postTestQuestions]
    updated[index] = { ...updated[index], [field]: value }
    setPostTestQuestions(updated)
  }

  const updatePostTestOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...postTestQuestions]
    const options = [...updated[questionIndex].options]
    options[optionIndex] = value
    updated[questionIndex] = { ...updated[questionIndex], options }
    setPostTestQuestions(updated)
  }

  const removePostTestQuestion = (index: number) => {
    setPostTestQuestions(postTestQuestions.filter((_, i) => i !== index))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label htmlFor="title">Module Title</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="icon">Icon Name</Label>
            <Input
              id="icon"
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              placeholder="Shield, Lock, Smartphone"
            />
          </div>
          <div>
            <Label htmlFor="order">Order</Label>
            <Input
              id="order"
              type="number"
              value={formData.order}
              onChange={(e) => setFormData({ ...formData, order: Number.parseInt(e.target.value) })}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Lessons</h3>
          <Button type="button" variant="outline" size="sm" onClick={addLesson}>
            <Plus className="mr-2 h-4 w-4" />
            Add Lesson
          </Button>
        </div>

        {lessons.map((lesson, index) => (
          <Card key={lesson.id}>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Lesson {index + 1}</h4>
                <Button type="button" variant="ghost" size="sm" onClick={() => removeLesson(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={lesson.title}
                    onChange={(e) => updateLesson(index, "title", e.target.value)}
                    placeholder="Lesson title"
                  />
                </div>
                <div>
                  <Label>Type</Label>
                  <Select value={lesson.type} onValueChange={(value) => updateLesson(index, "type", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4" />
                          Video
                        </div>
                      </SelectItem>
                      <SelectItem value="image">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="h-4 w-4" />
                          Image
                        </div>
                      </SelectItem>
                      <SelectItem value="text">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Text
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>
                  Content (
                  {lesson.type === "video" ? "YouTube URL" : lesson.type === "image" ? "Image URL" : "Text content"})
                </Label>
                {lesson.type === "text" ? (
                  <Textarea
                    value={lesson.content}
                    onChange={(e) => updateLesson(index, "content", e.target.value)}
                    placeholder="Enter text content"
                    rows={4}
                  />
                ) : (
                  <Input
                    value={lesson.content}
                    onChange={(e) => updateLesson(index, "content", e.target.value)}
                    placeholder={lesson.type === "video" ? "https://youtube.com/watch?v=..." : "https://..."}
                  />
                )}
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={lesson.description}
                  onChange={(e) => updateLesson(index, "description", e.target.value)}
                  placeholder="Brief description of the lesson"
                  rows={2}
                />
              </div>

              {lesson.type === "video" && (
                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    value={lesson.duration || ""}
                    onChange={(e) => updateLesson(index, "duration", Number.parseInt(e.target.value) || undefined)}
                    placeholder="5"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Pre-Test Questions</h3>
          <Button type="button" variant="outline" size="sm" onClick={addPreTestQuestion}>
            <Plus className="mr-2 h-4 w-4" />
            Add Question
          </Button>
        </div>

        {preTestQuestions.map((question, qIndex) => (
          <Card key={question.id} className="border-blue-500/20">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Question {qIndex + 1}</h4>
                <Button type="button" variant="ghost" size="sm" onClick={() => removePreTestQuestion(qIndex)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div>
                <Label>Question Text</Label>
                <Textarea
                  value={question.question}
                  onChange={(e) => updatePreTestQuestion(qIndex, "question", e.target.value)}
                  placeholder="Enter the question"
                  rows={2}
                />
              </div>

              <div className="space-y-3">
                <Label>Answer Options (select the correct one)</Label>
                <RadioGroup
                  value={question.correctAnswer.toString()}
                  onValueChange={(value) => updatePreTestQuestion(qIndex, "correctAnswer", Number.parseInt(value))}
                >
                  {question.options.map((option, oIndex) => (
                    <div key={oIndex} className="flex items-center gap-2">
                      <RadioGroupItem value={oIndex.toString()} id={`pre-${qIndex}-${oIndex}`} />
                      <Input
                        value={option}
                        onChange={(e) => updatePreTestOption(qIndex, oIndex, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                        className="flex-1"
                      />
                      {question.correctAnswer === oIndex && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Explanation (shown after answering)</Label>
                <Textarea
                  value={question.explanation}
                  onChange={(e) => updatePreTestQuestion(qIndex, "explanation", e.target.value)}
                  placeholder="Explain why this is the correct answer"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Post-Test Questions</h3>
          <Button type="button" variant="outline" size="sm" onClick={addPostTestQuestion}>
            <Plus className="mr-2 h-4 w-4" />
            Add Question
          </Button>
        </div>

        {postTestQuestions.map((question, qIndex) => (
          <Card key={question.id} className="border-green-500/20">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Question {qIndex + 1}</h4>
                <Button type="button" variant="ghost" size="sm" onClick={() => removePostTestQuestion(qIndex)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div>
                <Label>Question Text</Label>
                <Textarea
                  value={question.question}
                  onChange={(e) => updatePostTestQuestion(qIndex, "question", e.target.value)}
                  placeholder="Enter the question"
                  rows={2}
                />
              </div>

              <div className="space-y-3">
                <Label>Answer Options (select the correct one)</Label>
                <RadioGroup
                  value={question.correctAnswer.toString()}
                  onValueChange={(value) => updatePostTestQuestion(qIndex, "correctAnswer", Number.parseInt(value))}
                >
                  {question.options.map((option, oIndex) => (
                    <div key={oIndex} className="flex items-center gap-2">
                      <RadioGroupItem value={oIndex.toString()} id={`post-${qIndex}-${oIndex}`} />
                      <Input
                        value={option}
                        onChange={(e) => updatePostTestOption(qIndex, oIndex, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                        className="flex-1"
                      />
                      {question.correctAnswer === oIndex && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Explanation (shown after answering)</Label>
                <Textarea
                  value={question.explanation}
                  onChange={(e) => updatePostTestQuestion(qIndex, "explanation", e.target.value)}
                  placeholder="Explain why this is the correct answer"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
          Cancel
        </Button>
        <Button type="submit" disabled={saving} className="flex-1">
          {saving ? "Saving..." : module ? "Update Module" : "Create Module"}
        </Button>
      </div>
    </form>
  )
}
