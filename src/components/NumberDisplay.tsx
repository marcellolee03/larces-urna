import { useKeypadStore } from '../store/useKeypadStore'

export function NumberDisplay() {
  const value = useKeypadStore((state) => state.value)
  const status = useKeypadStore((state) => state.status)
  const confirmedValue = useKeypadStore((state) => state.confirmedValue)
  const soundEnabled = useKeypadStore((state) => state.soundEnabled)
  const toggleSound = useKeypadStore((state) => state.toggleSound)

  const isConfirmed = status === 'confirmed' && confirmedValue !== null
  const isBranco = status === 'branco'

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-col items-center px-6 pt-8 sm:pt-11">
      {/* Top-right discreet sound toggle */}
      <div className="pointer-events-auto fixed top-5 right-5">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          className="rounded-full border border-neutral-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-600 shadow-sm backdrop-blur-md transition hover:border-neutral-300 hover:text-neutral-900"
        >
          Sound: {soundEnabled ? 'On' : 'Off'}
        </button>
      </div>

      {/* Inputted numbers label */}
      <div className="pointer-events-auto flex w-full max-w-xl flex-col items-center gap-3">
        <span className="text-xs font-medium tracking-[0.2em] text-neutral-400 uppercase">
          {isConfirmed ? 'Confirmado' : isBranco ? 'Voto em Branco' : 'Input'}
        </span>

        <div
          role="status"
          aria-live="polite"
          aria-label="Inputted numbers"
          className={`flex min-h-[4.5rem] w-full items-center justify-center rounded-2xl border px-6 py-4 shadow-lg shadow-neutral-900/5 backdrop-blur-md transition-colors ${
            isConfirmed
              ? 'border-emerald-500/50 bg-emerald-50/90'
              : isBranco
                ? 'border-neutral-300 bg-neutral-100/90'
                : 'border-neutral-200 bg-neutral-50/85'
          }`}
        >
          {isConfirmed ? (
            <div className="flex items-center gap-3">
              <span className="font-mono text-3xl font-semibold tracking-[0.18em] text-emerald-700 break-all sm:text-4xl">
                {confirmedValue}
              </span>
              <span className="rounded-full bg-emerald-600/15 px-2.5 py-1 text-xs font-semibold tracking-wider text-emerald-700 uppercase">
                FIM
              </span>
            </div>
          ) : isBranco ? (
            <span className="font-mono text-2xl font-semibold tracking-[0.2em] text-neutral-800 sm:text-3xl">
              BRANCO
            </span>
          ) : value ? (
            <span className="font-mono text-3xl font-semibold tracking-[0.18em] text-neutral-900 break-all sm:text-4xl">
              {value}
            </span>
          ) : (
            <span className="text-base font-normal text-neutral-400 sm:text-lg">
              Click a key or type numbers on your keyboard
            </span>
          )}
        </div>

        <div className="flex h-6 items-center gap-4 text-xs text-neutral-400">
          <span>0–9 to type · B Branco · Backspace/Esc Corrige · Enter Confirma</span>
        </div>
      </div>
    </header>
  )
}
