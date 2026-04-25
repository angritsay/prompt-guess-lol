import type { GameState, UserPrefs } from './types'
import { totalScore, MAX_TOTAL_SCORE } from './engine'

const SHARE_URL =
  import.meta.env.VITE_SHARE_URL || 'https://mobatrainer.com/prompt.game'

interface Verdict {
  color: string
  glow: string
  headline: string
  tagline: string
}

function verdict(score: number): Verdict {
  const pct = score / MAX_TOTAL_SCORE
  if (pct >= 0.9) return {
    color: '#f5d76e', glow: 'rgba(245,215,110,0.55)',
    headline: 'Read every mind.',
    tagline: 'Elite read on the prompt feed.',
  }
  if (pct >= 0.7) return {
    color: '#7ee7a8', glow: 'rgba(126,231,168,0.45)',
    headline: 'Sharp instincts.',
    tagline: 'You see what others miss.',
  }
  if (pct >= 0.45) return {
    color: '#7cc4ff', glow: 'rgba(124,196,255,0.4)',
    headline: 'Solid run.',
    tagline: 'Played the percentages.',
  }
  if (pct >= 0.2) return {
    color: '#ffb877', glow: 'rgba(255,184,119,0.4)',
    headline: 'Closer than yesterday.',
    tagline: 'The rift gives nothing free.',
  }
  return {
    color: '#ff8a8a', glow: 'rgba(255,138,138,0.4)',
    headline: 'Tough lobby.',
    tagline: 'Tomorrow flips.',
  }
}

/**
 * 1080×1350 portrait share card.
 * Hero: today's SCORE in huge gold type. One headline, one tagline. CTA bar.
 */
export async function generateShareImage(
  game: GameState,
  prefs: UserPrefs,
): Promise<Blob> {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  await Promise.all([
    document.fonts.load('900 360px Inter'),
    document.fonts.load('900 80px Inter'),
    document.fonts.load('700 32px Inter'),
    document.fonts.load('600 26px Inter'),
  ])

  // ── Background ────────────────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#070b14')
  bg.addColorStop(0.55, '#0a111d')
  bg.addColorStop(1, '#0b1119')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Diagonal gold accent
  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.rotate(-Math.PI / 14)
  const accent = ctx.createLinearGradient(-W, 0, W, 0)
  accent.addColorStop(0, 'transparent')
  accent.addColorStop(0.5, 'rgba(196,151,60,0.05)')
  accent.addColorStop(1, 'transparent')
  ctx.fillStyle = accent
  ctx.fillRect(-W, -120, W * 2, 240)
  ctx.restore()

  const score = totalScore(game.answers)
  const correct = game.answers.filter(a => a.isCorrect).length
  const total = game.rounds.length
  const v = verdict(score)

  // Big halo behind score
  for (let i = 4; i >= 0; i--) {
    radialGlow(ctx, W / 2, 600, 540 - i * 30, fade(v.glow, 0.35 + i * 0.05))
  }

  // ── Top bar ───────────────────────────────────────────────────────────
  ctx.font = '800 28px Inter, system-ui, sans-serif'
  ctx.fillStyle = '#c4973c'
  ctx.fillText('PROMPT GUESS', 76, 100)

  ctx.font = '600 24px Inter, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  ctx.textAlign = 'right'
  const dateStr = new Date().toLocaleDateString('en-US', {
    month: 'long', day: 'numeric',
  })
  ctx.fillText(dateStr, W - 76, 100)
  ctx.textAlign = 'left'

  // Hairline rule
  ctx.fillStyle = 'rgba(196,151,60,0.25)'
  ctx.fillRect(76, 130, W - 152, 1)

  // ── "TODAY'S SCORE" label ────────────────────────────────────────────
  ctx.font = '700 26px Inter, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.textAlign = 'center'
  ctx.fillText("TODAY'S SCORE", W / 2, 280)

  // ── HERO score number ────────────────────────────────────────────────
  ctx.save()
  ctx.shadowBlur = 60
  ctx.shadowColor = v.glow
  ctx.font = '900 360px Inter, system-ui, sans-serif'
  const heroGrad = ctx.createLinearGradient(0, 320, 0, 660)
  heroGrad.addColorStop(0, '#fff7df')
  heroGrad.addColorStop(0.5, v.color)
  heroGrad.addColorStop(1, fade(v.color, 0.65))
  ctx.fillStyle = heroGrad
  ctx.textBaseline = 'middle'
  ctx.fillText(score.toString(), W / 2, 540)
  ctx.restore()
  ctx.textBaseline = 'alphabetic'

  // out of max — small, subtle
  ctx.font = '600 26px Inter, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.textAlign = 'center'
  ctx.fillText(`/ ${MAX_TOTAL_SCORE}`, W / 2, 760)

  // ── Verdict ──────────────────────────────────────────────────────────
  ctx.font = '900 76px Inter, system-ui, sans-serif'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(v.headline, W / 2, 870)

  ctx.font = '500 30px Inter, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.fillText(v.tagline, W / 2, 920)

  // ── Tiny accomplishment line + handle ────────────────────────────────
  ctx.font = '700 26px Inter, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(196,151,60,0.85)'
  ctx.fillText(`${correct} of ${total} prompts cracked`, W / 2, 1010)

  const handle = (prefs.handle.trim() || prefs.generatedHandle).toUpperCase()
  const safeHandle = handle.length > 28 ? `${handle.slice(0, 28)}…` : handle
  ctx.font = '700 22px Inter, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.4)'
  ctx.fillText(`— ${safeHandle} —`, W / 2, 1060)
  ctx.textAlign = 'left'

  // ── Bottom CTA ────────────────────────────────────────────────────────
  const ctaY = 1140
  const ctaH = 150
  radialGlow(ctx, W / 2, ctaY + ctaH / 2, 480, 'rgba(196,151,60,0.28)')
  roundedBox(ctx, 76, ctaY, W - 152, ctaH, 28, 'rgba(11,15,23,0.85)', 'rgba(196,151,60,0.55)')

  ctx.font = '700 22px Inter, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.textAlign = 'center'
  ctx.fillText('BEAT MY SCORE', W / 2, ctaY + 48)

  ctx.font = '900 44px Inter, system-ui, sans-serif'
  const urlGrad = ctx.createLinearGradient(0, ctaY + 60, 0, ctaY + 120)
  urlGrad.addColorStop(0, '#f5e6b6')
  urlGrad.addColorStop(1, '#c4973c')
  ctx.fillStyle = urlGrad
  ctx.fillText(SHARE_URL.replace(/^https?:\/\//, ''), W / 2, ctaY + 110)
  ctx.textAlign = 'left'

  return new Promise<Blob>((res, rej) =>
    canvas.toBlob(b => b ? res(b) : rej(new Error('canvas toBlob failed')), 'image/png'),
  )
}

// ── helpers ───────────────────────────────────────────────────────────────

function fade(rgba: string, mult: number): string {
  return rgba.replace(/rgba\((\d+),(\d+),(\d+),([0-9.]+)\)/, (_, r, g, b, a) => {
    const newA = Math.min(1, Math.max(0, parseFloat(a) * mult))
    return `rgba(${r},${g},${b},${newA})`
  })
}

function radialGlow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function roundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke: string,
) {
  roundRect(ctx, x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = 2
  ctx.stroke()
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}
