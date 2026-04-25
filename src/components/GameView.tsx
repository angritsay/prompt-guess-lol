import { useState, useEffect, useRef } from 'react'
import type { GameState } from '../types'
import {
  applyAnswer, applyFiftyFifty, fiftyFiftyEliminate, totalScore,
  computeLiveScore, READ_TIME_MS, ANSWER_TIME_MS, MAX_POINTS, FIFTY_FIFTY_MULT,
} from '../engine'

interface Props {
  game: GameState
  onUpdate: (next: GameState) => void
  onBack: () => void
}

type Phase = 'reading' | 'answering' | 'revealed'

export default function GameView({ game, onUpdate, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('reading')
  const [chosen, setChosen] = useState<number | null>(null)
  const [shake, setShake] = useState(false)
  const [pointsPop, setPointsPop] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  const readStartRef = useRef(Date.now())
  const answerStartRef = useRef(0)

  const roundIdx = game.answers.length
  const round = game.rounds[roundIdx]
  const score = totalScore(game.answers)
  const usedFiftyFifty = round ? game.fiftyFiftyUsedIds.includes(round.id) : false
  const eliminated = usedFiftyFifty && round ? fiftyFiftyEliminate(round) : []

  // ── per-round reset ──────────────────────────────────────────────────
  useEffect(() => {
    setPhase('reading')
    setChosen(null)
    setShake(false)
    setPointsPop(null)
    readStartRef.current = Date.now()
    answerStartRef.current = 0
    setNow(Date.now())

    const switchToAnswering = setTimeout(() => {
      answerStartRef.current = Date.now()
      setPhase('answering')
    }, READ_TIME_MS)

    return () => clearTimeout(switchToAnswering)
  }, [roundIdx])

  // ── ticker (drives countdown / live score re-renders) ────────────────
  useEffect(() => {
    if (phase === 'revealed') return
    const t = setInterval(() => setNow(Date.now()), 80)
    return () => clearInterval(t)
  }, [phase])

  if (!round) return null

  // ── derived live values ──────────────────────────────────────────────
  const readMsLeft =
    phase === 'reading'
      ? Math.max(0, READ_TIME_MS - (now - readStartRef.current))
      : 0

  const answerElapsedMs =
    phase === 'answering' ? Math.max(0, now - answerStartRef.current) : 0

  const livePts = computeLiveScore(answerElapsedMs, usedFiftyFifty)
  const decayPct =
    phase === 'answering'
      ? Math.max(0, 100 - (answerElapsedMs / ANSWER_TIME_MS) * 100)
      : 100

  const canFiftyFifty = !usedFiftyFifty && phase !== 'revealed'

  function handleFiftyFifty() {
    if (!canFiftyFifty) return
    onUpdate(applyFiftyFifty(game, round.id))
  }

  function handleChoose(idx: number) {
    if (phase !== 'answering') return
    if (eliminated.includes(idx)) return

    const isCorrect = idx === round.correctIndex
    const earnedPts = isCorrect ? livePts : 0

    setChosen(idx)
    setPhase('revealed')

    if (!isCorrect) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
    } else {
      setPointsPop(earnedPts)
      setTimeout(() => setPointsPop(null), 1200)
    }

    setTimeout(() => {
      const next = applyAnswer(game, roundIdx, idx, earnedPts)
      onUpdate(next)
    }, 1400)
  }

  function optionStyle(idx: number): string {
    const base =
      'w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium leading-snug transition-all duration-200 '
    if (eliminated.includes(idx)) {
      return base + 'opacity-35 pointer-events-none border-pg-border bg-[#131a27] text-pg-secondary line-through'
    }
    if (phase === 'reading') {
      return base + 'opacity-50 pointer-events-none border-pg-border bg-[#121a27] text-pg-secondary'
    }
    if (phase === 'revealed') {
      if (idx === round.correctIndex) {
        return base + 'border-pg-correct bg-pg-correct/15 text-pg-correct'
      }
      if (idx === chosen) {
        return base + 'border-pg-wrong bg-pg-wrong/15 text-pg-wrong'
      }
      return base + 'border-pg-border bg-[#121a27] text-pg-secondary'
    }
    return base + 'border-[rgba(196,151,60,0.24)] bg-[#111926] text-white active:scale-[0.98] active:brightness-110 cursor-pointer'
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-pg-border/50">
        <button
          onClick={onBack}
          className="text-pg-secondary text-sm font-medium active:opacity-60"
        >
          ← Home
        </button>
        <div className="text-sm font-semibold tabular-nums moba-gold-text">
          {score} pts
        </div>
      </div>

      {/* progress bar */}
      <div className="px-5 mb-4">
        <div className="flex gap-1.5 mb-1">
          {game.rounds.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i < game.answers.length
                  ? game.answers[i].isCorrect ? 'bg-pg-correct' : 'bg-pg-wrong'
                  : i === roundIdx ? 'bg-pg-gold' : 'bg-pg-border'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs text-pg-secondary">
            Round {roundIdx + 1} of {game.rounds.length}
          </span>
        </div>
      </div>

      {/* AI answer card */}
      <div className="mx-5 mb-4 moba-panel rounded-2xl p-4">
        <div className="text-xs font-bold tracking-wider moba-gold-text uppercase mb-2">
          Prompt Feed
        </div>
        <p className="text-sm text-white leading-relaxed whitespace-pre-line">
          {round.aiAnswer}
        </p>
      </div>

      {/* live score / read window */}
      <div className="px-5 mb-3">
        {phase === 'reading' && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-pg-gold/35 bg-pg-gold/8">
            <div className="flex-1">
              <div className="text-[10px] font-bold uppercase tracking-wider moba-gold-text mb-0.5">
                Read carefully
              </div>
              <div className="text-xs text-pg-secondary">
                Answers unlock when the timer hits 0
              </div>
            </div>
            <div className="text-3xl font-black tabular-nums moba-gold-text">
              {Math.ceil(readMsLeft / 1000)}
              <span className="text-sm font-bold text-pg-gold/70 ml-0.5">s</span>
            </div>
          </div>
        )}

        {phase === 'answering' && (
          <div className="px-4 py-3 rounded-xl border border-pg-border bg-[#0f1623]">
            <div className="flex items-end justify-between mb-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-pg-secondary mb-0.5">
                  If correct {usedFiftyFifty && '(½)'}
                </div>
                <div className="text-xs text-pg-secondary">
                  {usedFiftyFifty ? '50/50 active — points halved' : 'Be quick — value drops'}
                </div>
              </div>
              <div
                className={`text-4xl font-black tabular-nums leading-none transition-colors ${
                  livePts >= MAX_POINTS * 0.7
                    ? 'moba-gold-text'
                    : livePts >= MAX_POINTS * 0.35
                    ? 'text-white'
                    : 'text-pg-secondary'
                }`}
              >
                +{livePts}
              </div>
            </div>
            <div className="h-1 bg-pg-border rounded-full overflow-hidden">
              <div
                className={`h-full ${usedFiftyFifty ? 'bg-pg-gold/70' : 'bg-pg-gold'} transition-[width] duration-100 ease-linear`}
                style={{ width: `${decayPct}%` }}
              />
            </div>
          </div>
        )}

        {phase === 'revealed' && (
          <div className="px-4 py-3 rounded-xl border border-pg-border bg-[#0f1623] flex items-center justify-between">
            <div className="text-xs text-pg-secondary uppercase tracking-wider font-bold">
              {chosen === round.correctIndex ? 'Correct' : 'Missed'}
            </div>
            <div
              className={`text-3xl font-black tabular-nums ${
                chosen === round.correctIndex ? 'moba-gold-text' : 'text-pg-secondary'
              }`}
            >
              {chosen === round.correctIndex && pointsPop !== null
                ? `+${pointsPop}`
                : '+0'}
            </div>
          </div>
        )}
      </div>

      {/* options */}
      <div className={`px-5 flex flex-col gap-2.5 flex-1 ${shake ? 'animate-shake' : ''}`}>
        {round.options.map((opt, i) => (
          <button key={i} className={optionStyle(i)} onClick={() => handleChoose(i)}>
            <span className="text-pg-muted font-mono text-xs mr-2">
              {String.fromCharCode(65 + i)}.
            </span>
            {opt}
          </button>
        ))}
      </div>

      {/* bottom bar — 50/50 only */}
      <div className="px-5 pt-4 pb-6 safe-bottom flex items-center justify-between border-t border-pg-border/40 mt-4">
        <button
          onClick={handleFiftyFifty}
          disabled={!canFiftyFifty}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
            usedFiftyFifty
              ? 'opacity-50 border-pg-border text-pg-secondary cursor-default'
              : canFiftyFifty
              ? 'border-pg-gold text-pg-gold active:opacity-60 cursor-pointer'
              : 'opacity-40 border-pg-border text-pg-secondary cursor-default'
          }`}
        >
          <span>½</span>
          <span>
            {usedFiftyFifty ? 'Used — score halved' : `50/50 · ×${FIFTY_FIFTY_MULT} score`}
          </span>
        </button>

        <div className="text-right">
          <div className="text-[10px] text-pg-secondary uppercase tracking-wider font-bold">
            Total
          </div>
          <div className="text-base font-black moba-gold-text tabular-nums">
            {score}
          </div>
        </div>
      </div>
    </div>
  )
}
