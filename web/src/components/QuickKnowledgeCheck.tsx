import React from 'react'
import { CheckCircle2, Sparkles, XCircle } from 'lucide-react'
import mcqRaw from '../data/master_mcq_bank.json'
import expanded from '../data/expanded_content.json'
import { useProgress } from '../context/ProgressContext'

interface McqItem {
  question_id: string
  lesson_id: string
  prompt: string
  options: Record<string, string>
  correct_answer: string
  option_rationales: Record<string, string>
}

const ALL_MCQS: McqItem[] = [
  ...(Array.isArray(mcqRaw) ? mcqRaw : (mcqRaw as { questions: McqItem[] }).questions || []),
  ...(expanded.extra_mcqs as McqItem[]),
]

export const QuickKnowledgeCheck: React.FC<{ lessonId: string; moduleId: string }> = ({ lessonId }) => {
  const { state, recordMcqAnswer } = useProgress()
  const shortL = lessonId.split('-').pop() || lessonId

  // Match ONLY this lesson (canonical full id or its short form). Never fall
  // back to other lessons' questions — a module-level fallback used to leak the
  // previous lesson's quiz (and its answered state) onto lessons without their
  // own questions. No match → render nothing.
  const matched = ALL_MCQS.filter((q) => q.lesson_id === lessonId || q.lesson_id === shortL)
  if (matched.length === 0) return null

  return (
    <section className="rounded-2xl border-2 border-[var(--accent)]/30 bg-[var(--bg-elevated)] p-5 sm:p-7 space-y-5">
      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
        <Sparkles className="w-4 h-4" /> Quick Knowledge Check
      </div>
      {matched.slice(0, 2).map((q) => {
        const saved = state.mcqAnswers[q.question_id]
        return (
          <div key={q.question_id} className="space-y-3">
            <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">{q.prompt}</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {Object.entries(q.options).map(([k, label]) => {
                const isSelected = saved?.selected === k
                const isCorrectOpt = k === q.correct_answer
                let cls = 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--accent)]'
                if (saved) {
                  if (isCorrectOpt) cls = 'border-emerald-500 bg-emerald-500/10'
                  else if (isSelected) cls = 'border-rose-500 bg-rose-500/10'
                }
                return (
                  <button
                    key={k}
                    onClick={() => recordMcqAnswer(q.question_id, k, k === q.correct_answer)}
                    className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-start gap-2 ${cls}`}
                  >
                    <span className="font-mono-code font-bold text-[var(--accent)]">{k}.</span>
                    <span className="text-[var(--text-primary)]">{label}</span>
                  </button>
                )
              })}
            </div>
            {saved && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  saved.correct
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                }`}
              >
                {saved.correct ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <div>
                  <strong>{saved.correct ? 'Spot on!' : `Correct answer: ${q.correct_answer}`}</strong>{' '}
                  {q.option_rationales[q.correct_answer]}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
