export interface Lesson {
  id: string
  title: string
  type: "video" | "image" | "text"
  content: string // YouTube URL for video, image URL for image, or text content
  description: string
  order: number
  duration?: number // Duration in minutes (for videos)
}

export interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export interface Module {
  id: string
  title: string
  description: string
  icon: string
  order: number
  lessons: Lesson[]
  preTestQuestions: Question[]
  postTestQuestions: Question[]
  createdAt: string
  updatedAt: string
}

export interface LessonProgress {
  [moduleId: string]: {
    completedLessons: string[] // Array of lesson IDs
    currentLesson: string // Current lesson ID
    lastAccessed: string // ISO timestamp
    videosWatched: string[] // Video lesson IDs watched
  }
}

export interface ModuleResult {
  preTestScore: number
  postTestScore: number
  improvement: number
  completedAt: string
}

export interface UserData {
  email: string
  createdAt: string
  isAdmin: boolean
  totalScore: number
  completedModules: string[]
  moduleScores: Record<string, number>
  lessonProgress: LessonProgress
  moduleResults?: Record<string, ModuleResult>
}
