import { useState } from 'react'

interface Props {
  generatedHandle: string
  onConfirm: (handle: string) => void
}

export default function NamePromptModal({ generatedHandle, onConfirm }: Props) {
  const [value, setValue] = useState('')

  function lockIn() {
    const v = value.trim()
    onConfirm(v.length > 0 ? v : generatedHandle)
  }

  function useGenerated() {
    onConfirm(generatedHandle)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm animate-fade-up">
      <div className="w-full max-w-md mx-auto moba-panel rounded-t-3xl sm:rounded-3xl p-6 pb-8 safe-bottom relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 moba-toprule" />

        <div className="text-center mb-5">
          <div className="text-3xl mb-2">🎮</div>
          <h2 className="text-xl font-black text-white mb-1">Claim your handle</h2>
          <p className="text-pg-secondary text-sm leading-snug">
            This is the name on the leaderboard. Saved on this device — change it any time in settings.
          </p>
        </div>

        <label className="text-[10px] font-bold text-pg-secondary uppercase tracking-wider">
          Summoner Handle
        </label>
        <input
          type="text"
          autoFocus
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={generatedHandle}
          maxLength={30}
          onKeyDown={e => { if (e.key === 'Enter') lockIn() }}
          className="w-full mt-2 mb-5 bg-transparent text-white text-base font-semibold outline-none border-b border-pg-border pb-2 placeholder:text-pg-muted focus:border-pg-gold transition-colors"
        />

        <button
          onClick={lockIn}
          className="w-full py-3.5 rounded-2xl font-bold text-base active:scale-95 transition-transform moba-cta mb-3"
        >
          Lock it in
        </button>

        <button
          onClick={useGenerated}
          className="w-full text-xs text-pg-secondary active:opacity-60 py-2"
        >
          Or roll with auto-name → <span className="text-pg-gold font-semibold">{generatedHandle}</span>
        </button>
      </div>
    </div>
  )
}
