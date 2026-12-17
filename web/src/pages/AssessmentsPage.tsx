import './editorial-apps.css'
import React, { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock, XCircle } from 'lucide-react'
import mcqRaw from '../data/master_mcq_bank.json'
import expanded from '../data/expanded_content.json'
import refDocs from '../data/reference_docs.json'
import { RichMarkdown } from '../components/RichMarkdown'
import { useProgress } from '../context/ProgressContext'

interface McqItem {
  question_id: string
  lesson_id: string
  difficulty: string
  learning_objective: string
  prompt: string
  options: Record<string, string>
  correct_answer: string
  option_rationales: Record<string, string>
}

const baseMcqs: McqItem[] = Array.isArray(mcqRaw) ? mcqRaw : (mcqRaw as { questions: McqItem[] }).questions || []
const mcqs: McqItem[] = [...baseMcqs, ...(expanded.extra_mcqs as McqItem[])]
const flashcards = expanded.flashcards
const docs = refDocs as Record<string, string>

export const AssessmentsPage: React.FC = () => {
  const { state, recordMcqAnswer } = useProgress()
  const [tab, setTab] = useState<'mcq' | 'exam' | 'flashcards' | 'diagnostic' | 'interviews' | 'practical'>('mcq')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [diffFilter, setDiffFilter] = useState('All')
  const [weakOnly, setWeakOnly] = useState(false)
  const [cardIdx, setCardIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [examQuestions, setExamQuestions] = useState<McqItem[]>([])
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({})
  const [examSecondsLeft, setExamSecondsLeft] = useState(900)
  const [examSubmitted, setExamSubmitted] = useState(false)

  useEffect(() => {
    if (tab !== 'exam' || examQuestions.length === 0 || examSubmitted) return
    const timer = window.setInterval(() => {
      setExamSecondsLeft((s) => {
        if (s <= 1) {
          setExamSubmitted(true)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [tab, examQuestions.length, examSubmitted])

  const startMockExam = () => {
    const shuffled = [...mcqs].sort(() => Math.random() - 0.5).slice(0, 10)
    setExamQuestions(shuffled)
    setExamAnswers({})
    setExamSecondsLeft(900)
    setExamSubmitted(false)
    setTab('exam')
  }

  const filtered = useMemo(
    () =>
      mcqs.filter((q) => {
        if (diffFilter !== 'All' && q.difficulty !== diffFilter) return false
        if (weakOnly) {
          const ans = state.mcqAnswers[q.question_id]
          if (ans && ans.correct) return false
        }
        return true
      }),
    [diffFilter, weakOnly, state.mcqAnswers]
  )

  const answeredCount = Object.keys(state.mcqAnswers).length
  const correctCount = Object.values(state.mcqAnswers).filter((a) => a.correct).length

  return (
    <div className="editorial-app challenge max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
            Assessment & Interview Centre
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            The challenge desk
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono-code text-[var(--text-muted)]">
            <span>Bank: <strong className="text-[var(--text-primary)]">{mcqs.length} MCQs</strong></span>
            <span>·</span>
            <span>Answered: <strong className="text-[var(--text-primary)]">{answeredCount}</strong></span>
            <span>·</span>
            <span>
              Accuracy:{' '}
              <strong className="text-[var(--emerald)]">
                {answeredCount > 0 ? `${Math.round((correctCount / answeredCount) * 100)}%` : '—'}
              </strong>
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
            Every MCQ includes 4 per-option rationales explaining both why the right answer works and why each distractor fails.
          </p>
        </div>


      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'mcq', label: `Interactive MCQ Bank (${mcqs.length})` },
          { id: 'exam', label: 'Timed Mock Exam (15m)' },
          { id: 'flashcards', label: `Revision Flashcards (${flashcards.length})` },
          { id: 'diagnostic', label: 'Diagnostic Assessment (12 Qs)' },
          { id: 'interviews', label: 'Case & SQL Interviews' },
          { id: 'practical', label: 'Solved Practical Exercises' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'mcq' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Beginner', 'Intermediate', 'Advanced'].map((d) => (
              <button
                key={d}
                onClick={() => { setDiffFilter(d); setQuestionIndex(0) }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  diffFilter === d
                    ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                {d}
              </button>
            ))}
            <button
              onClick={() => { setWeakOnly(w => !w); setQuestionIndex(0) }}
              className={`ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                weakOnly ? 'bg-amber-500 text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              {weakOnly ? 'Showing Weak / Unanswered Only' : 'Filter: Weak & Unanswered'}
            </button>
          </div>

          <div className="space-y-5">
            <div className="challenge-controls"><button type="button" disabled={questionIndex<=0} onClick={()=>setQuestionIndex(i=>i-1)}>← Previous</button><span role="status">{filtered.length ? `${Math.min(questionIndex+1,filtered.length)} / ${filtered.length}` : 'No matching questions'}</span><button type="button" disabled={questionIndex>=filtered.length-1} onClick={()=>setQuestionIndex(i=>i+1)}>Next →</button></div>
            {filtered.slice(Math.min(questionIndex,Math.max(0,filtered.length-1)),Math.min(questionIndex,Math.max(0,filtered.length-1))+1).map((q) => {
              const saved = state.mcqAnswers[q.question_id]
              return (
                <div
                  key={q.question_id}
                  className="challenge-question space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono-code font-semibold text-[var(--accent)]">
                      {q.question_id} · {q.lesson_id}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-muted)]">
                      {q.difficulty}
                    </span>
                  </div>
                  <h3 className="challenge-prompt">{q.prompt}</h3>

                  <div className="challenge-options">
                    {Object.entries(q.options).map(([key, label]) => {
                      const isSelected = saved?.selected === key
                      const isCorrectOpt = key === q.correct_answer
                      let style = 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--accent)]'
                      if (saved) {
                        if (isCorrectOpt) style = 'border-emerald-500 bg-emerald-500/10'
                        else if (isSelected && !isCorrectOpt) style = 'border-rose-500 bg-rose-500/10'
                      }
                      return (
                        <button
                          key={key}
                          onClick={() => recordMcqAnswer(q.question_id, key, key === q.correct_answer)}
                          className={`p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-start gap-2.5 ${style}`}
                        >
                          <span className="font-mono-code font-bold text-[var(--accent)] shrink-0">{key}.</span>
                          <span className="text-[var(--text-primary)]">{label}</span>
                        </button>
                      )
                    })}
                  </div>

                  {saved && (
                    <div role="status" className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                      <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${saved.correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {saved.correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {saved.correct ? 'Correct!' : `Incorrect — Correct answer is ${q.correct_answer}`}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                        {Object.entries(q.option_rationales).map(([k, rat]) => (
                          <div key={k} className="p-2.5 rounded-lg bg-[var(--bg-secondary)]">
                            <strong className="font-mono-code text-[var(--text-primary)]">{k}:</strong> {rat}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'exam' && (
        <div className="space-y-6">
          {examQuestions.length === 0 ? (
            <div className="p-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-center space-y-4">
              <Clock className="w-8 h-8 text-[var(--accent)] mx-auto" />
              <h2 className="font-editorial text-2xl text-[var(--text-primary)]">15-Minute Timed Mock Exam</h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                10 randomized questions across Statistics, SQL, Excel, Python, BI, and Governance. Instant score breakdown on submission.
              </p>
              <button
                onClick={startMockExam}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer"
              >
                Start Timed Exam
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <div className="inline-flex items-center gap-2 font-mono-code text-sm font-bold text-[var(--accent)]">
                  <Clock className="w-4 h-4" />
                  {Math.floor(examSecondsLeft / 60)}:{String(examSecondsLeft % 60).padStart(2, '0')} remaining
                </div>
                {!examSubmitted ? (
                  <button
                    onClick={() => setExamSubmitted(true)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit Exam ({Object.keys(examAnswers).length}/{examQuestions.length} answered)
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      Score: {examQuestions.filter((q) => examAnswers[q.question_id] === q.correct_answer).length} / {examQuestions.length}
                    </span>
                    <button
                      onClick={startMockExam}
                      className="px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
                    >
                      New Random Exam
                    </button>
                  </div>
                )}
              </div>

              {examQuestions.map((q, idx) => (
                <div key={q.question_id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-3">
                  <div className="text-xs font-mono-code text-[var(--text-muted)]">
                    Q{idx + 1} · {q.lesson_id} · {q.difficulty}
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{q.prompt}</div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {Object.entries(q.options).map(([k, label]) => {
                      const picked = examAnswers[q.question_id] === k
                      let cls = 'border-[var(--border-subtle)] bg-[var(--bg-primary)]'
                      if (examSubmitted) {
                        if (k === q.correct_answer) cls = 'border-emerald-500 bg-emerald-500/10'
                        else if (picked) cls = 'border-rose-500 bg-rose-500/10'
                      } else if (picked) {
                        cls = 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      }
                      return (
                        <button
                          key={k}
                          disabled={examSubmitted}
                          onClick={() => setExamAnswers((a) => ({ ...a, [q.question_id]: k }))}
                          className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${cls}`}
                        >
                          <strong className="font-mono-code mr-1.5">{k}.</strong> {label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'flashcards' && (() => {
        const card = flashcards[cardIdx]
        return (
          <div className="max-w-2xl mx-auto space-y-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="font-mono-code font-semibold text-[var(--accent)]">
                {card.id} · Module {card.module}
              </span>
              <span>Card {cardIdx + 1} of {flashcards.length}</span>
            </div>
            <button
              onClick={() => setFlipped((f) => !f)}
              className="w-full min-h-[240px] p-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] transition-all text-left flex flex-col justify-between cursor-pointer"
            >
              <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
                {flipped ? 'Answer / Explanation (click to flip back)' : 'Concept Prompt (click to reveal answer)'}
              </div>
              <div className={flipped ? 'text-base text-[var(--text-primary)] leading-relaxed' : 'font-editorial text-3xl text-[var(--text-primary)]'}>
                {flipped ? card.back : card.front}
              </div>
              <div className="text-xs text-[var(--accent)] font-medium">
                {flipped ? 'Tap card to hide' : 'Tap card to reveal →'}
              </div>
            </button>
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setFlipped(false)
                  setCardIdx((i) => (i - 1 + flashcards.length) % flashcards.length)
                }}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold cursor-pointer"
              >
                ← Previous Card
              </button>
              <button
                onClick={() => {
                  setFlipped(false)
                  setCardIdx((i) => (i + 1) % flashcards.length)
                }}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
              >
                Next Card →
              </button>
            </div>
          </div>
        )
      })()}

      {tab === 'diagnostic' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
          <RichMarkdown content={docs['diagnostic_assessment.md'] || ''} />
        </div>
      )}

      {tab === 'interviews' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
          <RichMarkdown content={docs['case_and_sql_interviews.md'] || ''} />
        </div>
      )}

      {tab === 'practical' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
          <RichMarkdown content={docs['practical_exercises.md'] || ''} />
        </div>
      )}
    </div>
  )
}
