import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'

export interface ProgressState {
  completedLessons: string[]
  bookmarkedLessons: string[]
  lessonNotes: Record<string, string>
  mcqAnswers: Record<string, { selected: string; correct: boolean; timestamp: string }>
  completedMilestones: string[]
  completedTickets: string[]
  visitedStudios: string[]
  lastVisitedLesson?: string
}

const DEFAULT_STATE: ProgressState = {
  completedLessons: [],
  bookmarkedLessons: [],
  lessonNotes: {},
  mcqAnswers: {},
  completedMilestones: [],
  completedTickets: [],
  visitedStudios: [],
}

interface ProgressContextType {
  state: ProgressState
  toggleLessonComplete: (id: string) => void
  toggleBookmark: (id: string) => void
  saveNote: (id: string, note: string) => void
  recordMcqAnswer: (qid: string, selected: string, correct: boolean) => void
  toggleMilestone: (key: string) => void
  toggleTicket: (id: string) => void
  markStudioVisited: (studioId: string) => void
  setLastVisitedLesson: (id: string) => void
  exportProgress: () => string
  importProgress: (raw: string) => boolean
  resetProgress: () => void
}

const STORAGE_KEY = 'dau_learner_progress_v1'
/** Per-user storage slices — progress never bleeds across accounts, and
 *  signing out clears the in-memory learner state immediately (the on-device
 *  slice for that user is kept so the same account resumes on next sign-in;
 *  "Reset progress" erases it explicitly). */
const storageKeyFor = (userId: string) => `${STORAGE_KEY}:${userId}`

const ProgressContext = createContext<ProgressContextType | undefined>(undefined)

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth()
  const [state, setState] = useState<ProgressState>(DEFAULT_STATE)
  const userIdRef = useRef<string | null>(user?.id ?? null)

  // Follow the auth session: load the signed-in user's slice, or clear all
  // cached learner state the moment they sign out.
  useEffect(() => {
    const uid = user?.id ?? null
    userIdRef.current = uid
    if (!uid) {
      setState(DEFAULT_STATE)
      return
    }
    let next: ProgressState | undefined
    try {
      const saved = localStorage.getItem(storageKeyFor(uid))
      if (saved) {
        next = { ...DEFAULT_STATE, ...JSON.parse(saved) }
      } else {
        // One-time migration of the legacy device-global progress blob.
        const legacy = localStorage.getItem(STORAGE_KEY)
        if (legacy) next = { ...DEFAULT_STATE, ...JSON.parse(legacy) }
      }
    } catch {
      // ignore corrupted storage
    }
    setState(next ?? DEFAULT_STATE)
  }, [user?.id])

  // Persist only while signed in — never overwrite a slice with cleared state.
  useEffect(() => {
    const uid = userIdRef.current
    if (!uid) return
    localStorage.setItem(storageKeyFor(uid), JSON.stringify(state))
  }, [state])

  const toggleLessonComplete = (id: string) => {
    setState((s) => ({
      ...s,
      completedLessons: s.completedLessons.includes(id)
        ? s.completedLessons.filter((x) => x !== id)
        : [...s.completedLessons, id],
    }))
  }

  const toggleBookmark = (id: string) => {
    setState((s) => ({
      ...s,
      bookmarkedLessons: s.bookmarkedLessons.includes(id)
        ? s.bookmarkedLessons.filter((x) => x !== id)
        : [...s.bookmarkedLessons, id],
    }))
  }

  const saveNote = (id: string, note: string) => {
    setState((s) => ({ ...s, lessonNotes: { ...s.lessonNotes, [id]: note } }))
  }

  const recordMcqAnswer = (qid: string, selected: string, correct: boolean) => {
    setState((s) => ({
      ...s,
      mcqAnswers: {
        ...s.mcqAnswers,
        [qid]: { selected, correct, timestamp: new Date().toISOString() },
      },
    }))
  }

  const toggleMilestone = (key: string) => {
    setState((s) => ({
      ...s,
      completedMilestones: s.completedMilestones.includes(key)
        ? s.completedMilestones.filter((x) => x !== key)
        : [...s.completedMilestones, key],
    }))
  }

  const toggleTicket = (id: string) => {
    setState((s) => ({
      ...s,
      completedTickets: s.completedTickets.includes(id)
        ? s.completedTickets.filter((x) => x !== id)
        : [...s.completedTickets, id],
    }))
  }

  const markStudioVisited = useCallback((studioId: string) => {
    setState((s) =>
      s.visitedStudios.includes(studioId)
        ? s
        : { ...s, visitedStudios: [...s.visitedStudios, studioId] }
    )
  }, [])

  const setLastVisitedLesson = useCallback((id: string) => {
    setState((s) => (s.lastVisitedLesson === id ? s : { ...s, lastVisitedLesson: id }))
  }, [])

  const exportProgress = () => JSON.stringify(state, null, 2)

  const importProgress = (raw: string) => {
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed !== 'object' || !parsed) return false
      setState({ ...DEFAULT_STATE, ...parsed })
      return true
    } catch {
      return false
    }
  }

  const resetProgress = () => {
    setState(DEFAULT_STATE)
    const uid = userIdRef.current
    if (uid) {
      try {
        localStorage.removeItem(storageKeyFor(uid))
      } catch {
        // ignore storage failures
      }
    }
  }

  return (
    <ProgressContext.Provider
      value={{
        state,
        toggleLessonComplete,
        toggleBookmark,
        saveNote,
        recordMcqAnswer,
        toggleMilestone,
        toggleTicket,
        markStudioVisited,
        setLastVisitedLesson,
        exportProgress,
        importProgress,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  )
}

export const useProgress = () => {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
