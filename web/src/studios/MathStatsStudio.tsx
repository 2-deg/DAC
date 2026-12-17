import React, { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989423 * Math.exp((-z * z) / 2)
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  return z > 0 ? 1 - p : p
}

export const MathStatsStudio: React.FC = () => {
  const [lab, setLab] = useState<'clt' | 'bayes' | 'ab' | 'regression' | 'simpson' | 'ci' | 'ts'>('clt')
  const [simpsonStratified, setSimpsonStratified] = useState(false)
  const [ciSeed, setCiSeed] = useState(1)
  const [tsWindow, setTsWindow] = useState(3)
  const [tsSeasonAmp, setTsSeasonAmp] = useState(25)

  // CLT state
  const [popType, setPopType] = useState<'exponential' | 'uniform' | 'bimodal'>('exponential')
  const [sampleSize, setSampleSize] = useState(15)
  const [numDraws, setNumDraws] = useState(400)

  // Bayes state
  const [prevalence, setPrevalence] = useState(2) // %
  const [sensitivity, setSensitivity] = useState(95) // %
  const [falsePos, setFalsePos] = useState(5) // %

  // A/B state
  const [nArm, setNArm] = useState(1000)
  const [crControl, setCrControl] = useState(10.0)
  const [crTreat, setCrTreat] = useState(12.2)

  // Regression state
  const [trueSlope, setTrueSlope] = useState(2.2)
  const [noise, setNoise] = useState(3.5)
  const [addOutlier, setAddOutlier] = useState(false)

  // CLT histogram calculation (deterministic pseudo-random seed for smoothness)
  const cltData = useMemo(() => {
    let seed = 42 + sampleSize * 13 + numDraws + (popType === 'exponential' ? 1 : popType === 'uniform' ? 2 : 3)
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }
    const drawOne = () => {
      const u = Math.max(0.0001, rand())
      if (popType === 'exponential') return -Math.log(u) * 10
      if (popType === 'uniform') return u * 20
      return rand() < 0.5 ? 4 + rand() * 3 : 14 + rand() * 3
    }
    const means: number[] = []
    for (let i = 0; i < numDraws; i++) {
      let s = 0
      for (let j = 0; j < sampleSize; j++) s += drawOne()
      means.push(s / sampleSize)
    }
    const min = Math.min(...means)
    const max = Math.max(...means)
    const bins = 18
    const step = (max - min) / bins || 1
    const counts = Array.from({ length: bins }, (_, idx) => ({
      bin: (min + (idx + 0.5) * step).toFixed(1),
      count: 0,
    }))
    means.forEach((m) => {
      const b = Math.min(bins - 1, Math.floor((m - min) / step))
      counts[b].count++
    })
    const grandMean = means.reduce((a, b) => a + b, 0) / means.length
    const se = Math.sqrt(means.reduce((a, b) => a + (b - grandMean) ** 2, 0) / means.length)
    return { counts, grandMean, se }
  }, [popType, sampleSize, numDraws])

  // Bayes calculation
  const bayes = useMemo(() => {
    const pD = prevalence / 100
    const pPosGivenD = sensitivity / 100
    const pPosGivenNoD = falsePos / 100
    const tp = pD * pPosGivenD
    const fp = (1 - pD) * pPosGivenNoD
    const posterior = tp / (tp + fp || 1)
    return { posterior: posterior * 100, tpPer10k: Math.round(tp * 10000), fpPer10k: Math.round(fp * 10000) }
  }, [prevalence, sensitivity, falsePos])

  // A/B calculation
  const ab = useMemo(() => {
    const p1 = crControl / 100
    const p2 = crTreat / 100
    const pPool = (p1 + p2) / 2
    const se = Math.sqrt(pPool * (1 - pPool) * (2 / nArm)) || 0.0001
    const z = (p2 - p1) / se
    const pVal = 2 * (1 - normalCdf(Math.abs(z)))
    const relLift = p1 > 0 ? ((p2 - p1) / p1) * 100 : 0
    return { z, pVal, relLift, significant: pVal < 0.05 }
  }, [nArm, crControl, crTreat])

  // Regression calculation
  const reg = useMemo(() => {
    let seed = 101
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296 - 0.5
    }
    const pts = Array.from({ length: 18 }, (_, i) => {
      const x = i + 1
      const y = Number((5 + trueSlope * x + rand() * noise * 4).toFixed(2))
      return { x, y }
    })
    if (addOutlier) pts.push({ x: 19, y: 2 })
    const n = pts.length
    const mx = pts.reduce((a, p) => a + p.x, 0) / n
    const my = pts.reduce((a, p) => a + p.y, 0) / n
    const num = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0)
    const den = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0) || 1
    const b1 = num / den
    const b0 = my - b1 * mx
    const ssTot = pts.reduce((a, p) => a + (p.y - my) ** 2, 0) || 1
    const ssRes = pts.reduce((a, p) => a + (p.y - (b0 + b1 * p.x)) ** 2, 0)
    const r2 = Math.max(0, 1 - ssRes / ssTot)
    const chartData = pts.map((p) => ({ ...p, fit: Number((b0 + b1 * p.x).toFixed(2)) }))
    return { b0, b1, r2, chartData }
  }, [trueSlope, noise, addOutlier])

  const LAB_META: Record<typeof lab, { num: string; label: string; formula: string; takeaway: string }> = {
    clt: { num: '01', label: 'Central Limit Theorem', formula: 'SE = σ / √n', takeaway: 'Sample means converge to Normal as n grows, regardless of population skew.' },
    bayes: { num: '02', label: 'Bayes Base-Rate Lab', formula: 'P(D|+) = P(+|D)P(D) / P(+)', takeaway: 'Rare events produce high false-positive rates even with 95% test sensitivity.' },
    ab: { num: '03', label: 'A/B Test & p-Value', formula: 'z = (p̂₂ − p̂₁) / SE_pooled', takeaway: 'Statistical significance depends on both effect size and per-arm sample size.' },
    regression: { num: '04', label: 'OLS Regression', formula: 'ŷ = β₀ + β₁x + ε', takeaway: 'A single high-leverage outlier can violently tilt an ordinary least squares slope.' },
    simpson: { num: '05', label: "Simpson's Paradox", formula: 'E[Y|X] ≠ Σ E[Y|X,Z]P(Z)', takeaway: 'Aggregated conversion trends can reverse completely once stratified by confounder Z.' },
    ci: { num: '06', label: '95% CI Coverage', formula: 'CI = x̄ ± 1.96 · (s / √n)', takeaway: '95% of repeated intervals capture the true mean μ — not a 95% probability on μ.' },
    ts: { num: '07', label: 'Time-Series & Rolling Avg', formula: 'SMA_k(t) = (1/k) Σ y_{t−i}', takeaway: 'Moving averages smooth short-term noise to expose underlying trend and seasonality.' },
  }
  const activeMeta = LAB_META[lab]

  return (
    <div className="space-y-5">
      {/* Numbered Scientific Experiment Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {(Object.keys(LAB_META) as Array<typeof lab>).map((id) => {
          const item = LAB_META[id]
          const active = lab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setLab(id)}
              className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 hover:border-[var(--border-strong)]'
              }`}
            >
              <div className={`text-[10px] font-mono-code font-semibold ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
                LAB {item.num}
              </div>
              <div className="text-xs font-semibold text-[var(--text-primary)] line-clamp-1 mt-0.5">
                {item.label}
              </div>
            </button>
          )
        })}
      </div>

      {/* Live Governing Formula & Takeaway Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono-code text-xs font-semibold px-2.5 py-1 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
            {activeMeta.formula}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">{activeMeta.takeaway}</span>
        </div>
      </div>

      {lab === 'clt' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <h3 className="font-semibold text-[var(--text-primary)]">Sampling Controls</h3>
            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-muted)]">Population Shape</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['exponential', 'uniform', 'bimodal'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPopType(p)}
                    className={`py-1.5 rounded-lg text-xs capitalize font-medium cursor-pointer ${
                      popType === p ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Sample Size (n)</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{sampleSize}</span>
              </label>
              <input type="range" min={1} max={60} value={sampleSize} onChange={(e) => setSampleSize(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Repeated Samples</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{numDraws}</span>
              </label>
              <input type="range" min={100} max={1000} step={50} value={numDraws} onChange={(e) => setNumDraws(Number(e.target.value))} className="w-full" />
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                <div className="text-[11px] text-[var(--text-muted)]">Mean of Means</div>
                <div className="font-mono-code font-bold text-lg text-[var(--accent)]">{cltData.grandMean.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                <div className="text-[11px] text-[var(--text-muted)]">Std Error (SE)</div>
                <div className="font-mono-code font-bold text-lg text-[var(--emerald)]">{cltData.se.toFixed(2)}</div>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Notice how even a heavily skewed <strong>Exponential</strong> or <strong>Bimodal</strong> population produces a bell-shaped sampling distribution of means as <em>n</em> grows, while SE shrinks by 1/√n.
            </p>
          </div>
          <div className="lg:col-span-8 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cltData.counts}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="bin" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
                <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {lab === 'bayes' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <h3 className="font-semibold text-[var(--text-primary)]">Fraud / Disease Alert Parameters</h3>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Base Rate / Prevalence P(Fraud)</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{prevalence}%</span>
              </label>
              <input type="range" min={0.5} max={30} step={0.5} value={prevalence} onChange={(e) => setPrevalence(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Sensitivity / Recall P(Alert | Fraud)</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{sensitivity}%</span>
              </label>
              <input type="range" min={50} max={99.5} step={0.5} value={sensitivity} onChange={(e) => setSensitivity(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>False Positive Rate P(Alert | Legit)</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{falsePos}%</span>
              </label>
              <input type="range" min={0.5} max={25} step={0.5} value={falsePos} onChange={(e) => setFalsePos(Number(e.target.value))} className="w-full" />
            </div>
          </div>
          <div className="lg:col-span-7 p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-5">
            <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
              Posterior Probability P(Fraud | Alert)
            </div>
            <div className="font-editorial text-6xl text-[var(--text-primary)]">
              {bayes.posterior.toFixed(1)}%
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Out of <strong>10,000</strong> transactions: <strong className="text-emerald-600 dark:text-emerald-400">{bayes.tpPer10k}</strong> are True Positives and{' '}
              <strong className="text-rose-600 dark:text-rose-400">{bayes.fpPer10k}</strong> are False Alarms.
            </p>
            <div className="h-5 rounded-full overflow-hidden flex bg-[var(--bg-secondary)]">
              <div className="bg-emerald-500 transition-all" style={{ width: `${bayes.posterior}%` }} />
              <div className="bg-rose-500/70 flex-1" />
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Base-Rate Fallacy: Even with 95% sensitivity, when fraud is rare (2%), most alerts are false positives unless the false-positive rate is kept very low!
            </p>
          </div>
        </div>
      )}

      {lab === 'ab' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <h3 className="font-semibold text-[var(--text-primary)]">Two-Proportion Z-Test Controls</h3>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Sample Size per Arm (n)</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{nArm.toLocaleString()}</span>
              </label>
              <input type="range" min={100} max={10000} step={100} value={nArm} onChange={(e) => setNArm(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Control Conversion Rate</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{crControl.toFixed(1)}%</span>
              </label>
              <input type="range" min={2} max={30} step={0.2} value={crControl} onChange={(e) => setCrControl(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Treatment Conversion Rate</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{crTreat.toFixed(1)}%</span>
              </label>
              <input type="range" min={2} max={30} step={0.2} value={crTreat} onChange={(e) => setCrTreat(Number(e.target.value))} className="w-full" />
            </div>
          </div>
          <div className="lg:col-span-7 p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[var(--bg-secondary)]">
                <div className="text-xs text-[var(--text-muted)]">Relative Lift</div>
                <div className="font-mono-code text-2xl font-bold text-[var(--text-primary)]">
                  {ab.relLift >= 0 ? '+' : ''}
                  {ab.relLift.toFixed(1)}%
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-secondary)]">
                <div className="text-xs text-[var(--text-muted)]">Z-Statistic</div>
                <div className="font-mono-code text-2xl font-bold text-[var(--accent)]">{ab.z.toFixed(2)}</div>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-secondary)]">
                <div className="text-xs text-[var(--text-muted)]">Two-Sided p-value</div>
                <div className={`font-mono-code text-2xl font-bold ${ab.significant ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {ab.pVal < 0.0001 ? '<0.0001' : ab.pVal.toFixed(4)}
                </div>
              </div>
            </div>
            <div
              className={`p-4 rounded-xl border text-sm ${
                ab.significant
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              }`}
            >
              {ab.significant
                ? 'Statistically Significant at α = 0.05 — Reject H₀. Always verify Sample Ratio Mismatch (SRM) and practical business impact before shipping.'
                : 'Not Statistically Significant at α = 0.05 — Fail to Reject H₀. Increase sample size n or check Minimum Detectable Effect (MDE).'}
            </div>
          </div>
        </div>
      )}

      {lab === 'regression' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <h3 className="font-semibold text-[var(--text-primary)]">OLS Regression Controls</h3>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>True Slope (β₁)</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{trueSlope.toFixed(1)}</span>
              </label>
              <input type="range" min={-3} max={5} step={0.2} value={trueSlope} onChange={(e) => setTrueSlope(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>Residual Noise (σ)</span>
                <span className="font-mono-code font-semibold text-[var(--text-primary)]">{noise.toFixed(1)}</span>
              </label>
              <input type="range" min={0.5} max={10} step={0.5} value={noise} onChange={(e) => setNoise(Number(e.target.value))} className="w-full" />
            </div>
            <button
              onClick={() => setAddOutlier((v) => !v)}
              className={`w-full py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                addOutlier ? 'bg-rose-500 text-white' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {addOutlier ? 'Remove High-Leverage Outlier (19, 2)' : '+ Inject High-Leverage Outlier (19, 2)'}
            </button>
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-1 font-mono-code text-xs">
              <div>Fitted: ŷ = {reg.b0.toFixed(2)} + {reg.b1.toFixed(2)}x</div>
              <div className="text-[var(--accent)] font-semibold">R² = {(reg.r2 * 100).toFixed(1)}%</div>
            </div>
          </div>
          <div className="lg:col-span-8 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={reg.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="x" type="number" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
                <Scatter dataKey="y" fill="#0284c7" name="Observed y" />
                <Line dataKey="fit" stroke="#e11d48" strokeWidth={2.5} dot={false} name="OLS Fit ŷ" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {lab === 'simpson' && (
        <div className="space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Simpson's Paradox: Device Mix Confounding</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Watch Checkout B beat Checkout A in <strong>both</strong> Mobile and Desktop, yet lose when combined!
              </p>
            </div>
            <button
              onClick={() => setSimpsonStratified((s) => !s)}
              className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
            >
              {simpsonStratified ? 'Show Aggregated (Misleading) View' : 'Stratify by Device (Reveal Truth)'}
            </button>
          </div>
          {!simpsonStratified ? (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-emerald-500/40">
                <div className="text-xs text-[var(--text-muted)]">Checkout A (Combined)</div>
                <div className="font-editorial text-4xl text-emerald-600 dark:text-emerald-400">21.5%</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">215 / 1,000 conversions (mostly high-converting Desktop)</div>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--text-muted)]">Checkout B (Combined)</div>
                <div className="font-editorial text-4xl text-[var(--text-primary)]">18.5%</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">185 / 1,000 conversions (mostly lower-converting Mobile)</div>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                <div className="text-xs font-semibold text-[var(--accent)]">Desktop Subgroup</div>
                <div className="text-sm">Checkout A: <strong>25.0%</strong> (200 / 800)</div>
                <div className="text-sm text-emerald-600 dark:text-emerald-400">Checkout B: <strong>30.0%</strong> (60 / 200) — Winner!</div>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                <div className="text-xs font-semibold text-[var(--accent)]">Mobile Subgroup</div>
                <div className="text-sm">Checkout A: <strong>7.5%</strong> (15 / 200)</div>
                <div className="text-sm text-emerald-600 dark:text-emerald-400">Checkout B: <strong>15.6%</strong> (125 / 800) — Winner!</div>
              </div>
            </div>
          )}
        </div>
      )}

      {lab === 'ci' && (() => {
        const trueMean = 530
        const intervals = Array.from({ length: 20 }, (_, i) => {
          const s = Math.sin((i + 1) * 12.9898 + ciSeed * 78.233) * 43758.5453
          const u = s - Math.floor(s) - 0.5
          const est = trueMean + u * 52
          const half = 22
          const lo = est - half
          const hi = est + half
          return { id: i + 1, lo, hi, hit: lo <= trueMean && hi >= trueMean }
        })
        const hits = intervals.filter((x) => x.hit).length
        return (
          <div className="space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-[var(--text-primary)]">Frequentist 95% Confidence Interval Coverage</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  True population mean μ = ₹530. Captured in <strong>{hits} / 20 ({Math.round((hits / 20) * 100)}%)</strong> repeated samples.
                </p>
              </div>
              <button
                onClick={() => setCiSeed((s) => s + 1)}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
              >
                Draw 20 Fresh Samples
              </button>
            </div>
            <div className="space-y-1.5 bg-[var(--bg-elevated)] p-4 rounded-xl border border-[var(--border-subtle)]">
              {intervals.map((iv) => {
                const leftPct = Math.max(0, Math.min(95, ((iv.lo - 470) / 120) * 100))
                const widthPct = Math.max(4, ((iv.hi - iv.lo) / 120) * 100)
                return (
                  <div key={iv.id} className="relative h-3 flex items-center">
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[var(--accent)]/60" />
                    <div
                      className={`absolute h-2 rounded-full ${iv.hit ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        )
      })()}

      {lab === 'ts' && (() => {
        const series = Array.from({ length: 24 }, (_, m) => {
          const trend = 100 + m * 4.5
          const seasonal = Math.sin((m / 6) * Math.PI) * tsSeasonAmp
          const raw = Math.round(trend + seasonal + ((m % 3) - 1) * 6)
          return { month: `M${m + 1}`, raw }
        })
        const withMa = series.map((pt, idx) => {
          const start = Math.max(0, idx - tsWindow + 1)
          const slice = series.slice(start, idx + 1)
          const ma = Math.round(slice.reduce((a, b) => a + b.raw, 0) / slice.length)
          return { ...pt, ma }
        })
        return (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <h3 className="font-semibold text-[var(--text-primary)]">Time-Series Smoothing Controls</h3>
              <div>
                <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                  <span>Rolling Window (k months)</span>
                  <span className="font-mono-code font-semibold">{tsWindow}</span>
                </label>
                <input type="range" min={1} max={12} value={tsWindow} onChange={(e) => setTsWindow(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                  <span>Seasonal Amplitude</span>
                  <span className="font-mono-code font-semibold">{tsSeasonAmp}</span>
                </label>
                <input type="range" min={0} max={60} step={5} value={tsSeasonAmp} onChange={(e) => setTsSeasonAmp(Number(e.target.value))} className="w-full" />
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Larger rolling windows smooth out seasonal peaks to reveal the underlying growth trend, at the cost of lag.
              </p>
            </div>
            <div className="lg:col-span-8 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={withMa}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
                  <Line dataKey="raw" stroke="#94a3b8" strokeWidth={1.5} dot={{ r: 2 }} name="Observed Demand" />
                  <Line dataKey="ma" stroke="#0284c7" strokeWidth={2.5} dot={false} name={`${tsWindow}-Month Moving Avg`} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
