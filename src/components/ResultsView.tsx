import { useState } from 'react'
import type { GameState, UserPrefs } from '../types'
import { totalScore, MAX_TOTAL_SCORE } from '../engine'
import { generateShareImage } from '../shareImage'

interface Props {
  game: GameState
  prefs: UserPrefs
  onHome: () => void
  onLeaderboard: () => void
}

type ShareState = 'idle' | 'generating' | 'done' | 'error'

export default function ResultsView({ game, prefs, onHome, onLeaderboard }: Props) {
  const [shareState, setShareState] = useState<ShareState>('idle')

  const score = totalScore(game.answers)
  const correct = game.answers.filter(a => a.isCorrect).length
  const total = game.rounds.length
  const handle = prefs.handle.trim() || prefs.generatedHandle
  const pct = correct / total
  const medal = pct === 1 ? '🏆' : pct >= 0.6 ? '⚔️' : pct >= 0.4 ? '🛡️' : '💀'

  async function handleShare() {
    setShareState('generating')
    try {
      const blob = await generateShareImage(game, prefs)
      const file = new File([blob], 'prompt-guess-lol.png', { type: 'image/png' })

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Prompt Guess · LoL Edition' })
      } else {
        // fallback: download the image
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'prompt-guess-lol.png'
        a.click()
        URL.revokeObjectURL(url)
      }
      setShareState('done')
      setTimeout(() => setShareState('idle'), 2000)
    } catch {
      setShareState('error')
      setTimeout(() => setShareState('idle'), 2000)
    }
  }

  function shareLabel() {
    switch (shareState) {
      case 'generating': return '⏳ Generating image…'
      case 'done':       return '✓ Shared!'
      case 'error':      return '✗ Try again'
      default:           return '↑ Share results'
    }
  }

  return (
    <div className="flex flex-col min-h-full px-5 pb-8 safe-top">
      {/* header */}
      <div className="pt-5 pb-5 text-center">
        <div className="text-5xl mb-2">{medal}</div>
        <h1 className="text-2xl font-black text-white">Today's Results</h1>
        <p className="text-pg-secondary text-sm mt-1">{handle}</p>
      </div>

      {/* score card */}
      <div className="moba-panel rounded-2xl p-6 text-center mb-4 animate-pop-in relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 moba-toprule" />
        <div
          className="text-6xl font-black mb-1 tabular-nums"
          style={{
            background: 'linear-gradient(90deg,#C4973C,#f0d080)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {score}
        </div>
        <div className="text-pg-secondary text-xs mb-5">
          out of {MAX_TOTAL_SCORE} possible · faster answers score more
        </div>

        <div className="flex justify-center gap-8 text-sm">
          <div className="text-center">
            <div className="font-black text-white text-2xl">{correct}</div>
            <div className="text-pg-secondary text-xs mt-0.5">correct</div>
          </div>
          <div className="w-px bg-pg-border" />
          <div className="text-center">
            <div className="font-black text-white text-2xl">{total - correct}</div>
            <div className="text-pg-secondary text-xs mt-0.5">missed</div>
          </div>
          <div className="w-px bg-pg-border" />
          <div className="text-center">
            <div className="font-black text-white text-2xl">🔥{prefs.bestStreak}</div>
            <div className="text-pg-secondary text-xs mt-0.5">best streak</div>
          </div>
        </div>
      </div>

      {/* per-round breakdown — only the player sees this, not the shared image */}
      <div className="flex flex-col gap-2 mb-5 animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <p className="text-xs font-bold text-pg-secondary uppercase tracking-wider px-1 mb-1">
          Your answers
        </p>
        {game.answers.map((a, i) => {
          const round = game.rounds[i]
          return (
            <div
              key={round.id}
              className={`flex items-start gap-3 p-3 rounded-xl border text-sm moba-subpanel ${
                a.isCorrect
                  ? 'border-green-500/25 bg-green-500/5'
                  : 'border-red-500/25 bg-red-500/5'
              }`}
            >
              <span className="shrink-0 mt-0.5">
                {a.isCorrect ? (a.usedFiftyFifty ? '🟨' : '🟩') : '🟥'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-white leading-snug line-clamp-2">
                  {round.options[round.correctIndex]}
                </p>
                {!a.isCorrect && (
                  <p className="text-pg-secondary text-xs mt-1 line-clamp-1">
                    You picked: {round.options[a.chosenIndex]}
                  </p>
                )}
              </div>
              <span className={`text-xs font-bold shrink-0 pt-0.5 ${a.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                {a.isCorrect ? `+${a.points}` : '−'}
              </span>
            </div>
          )
        })}
        <p className="text-xs text-pg-secondary/50 text-center pt-1">
          ↑ Only visible to you · shared image hides answers
        </p>
      </div>

      {/* actions */}
      <div className="flex flex-col gap-3 safe-bottom mt-auto">
        <button
          onClick={handleShare}
          disabled={shareState === 'generating'}
          className="w-full py-4 rounded-2xl font-bold text-base active:scale-95 transition-transform disabled:opacity-60 moba-cta"
        >
          {shareLabel()}
        </button>
        <div className="flex gap-3">
          <button
            onClick={onLeaderboard}
            className="flex-1 py-3 rounded-2xl font-semibold text-sm text-pg-secondary moba-subpanel active:opacity-60"
          >
            🏆 Leaderboard
          </button>
          <button
            onClick={onHome}
            className="flex-1 py-3 rounded-2xl font-semibold text-sm text-pg-secondary moba-subpanel active:opacity-60"
          >
            ← Home
          </button>
        </div>
      </div>
    </div>
  )
}
