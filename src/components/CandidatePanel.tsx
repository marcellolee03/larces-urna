import { data } from '../data/data'
import { useKeypadStore } from '../store/useKeypadStore'

export function CandidatePanel() {
  const value = useKeypadStore((state) => state.value)
  const categoryIndex = useKeypadStore((state) => state.votes.length)

  const category = data[categoryIndex]
  const selectedNumber = Number(value)

  return (
    <section className="flex max-h-[48dvh] min-h-0 flex-col gap-6 border-b border-neutral-200 p-4 max-lg:[@media(max-height:640px)]:max-h-[40dvh] lg:max-h-none lg:gap-9 lg:border-r lg:border-b-0 lg:p-8">
      <h2 className="text-base font-semibold tracking-wide lg:text-lg">COLA ELEITORAL</h2>

      {category && (
        <ol aria-label="Candidatos" className="min-h-0 space-y-1 overflow-y-auto">
          {category.candidatos.map((name, index) => {
            const number = index + 1
            const isSelected = number === selectedNumber

            return (
              <li
                key={index}
                aria-current={isSelected ? 'true' : undefined}
                className={`flex items-center gap-3 rounded-lg border px-3 leading-tight transition-[background-color,border-color,color,padding,font-size] duration-200 ease-out motion-reduce:transition-none ${
                  isSelected
                    ? 'border-emerald-300 bg-emerald-100 py-2.5 text-xl font-semibold text-emerald-950 lg:py-4 lg:text-2xl'
                    : 'border-transparent bg-neutral-50 py-1 text-base text-neutral-800 lg:py-2 lg:text-lg'
                }`}
              >
                <span className={`grid min-h-8 min-w-8 shrink-0 place-items-center rounded-md px-1.5 font-semibold tabular-nums transition-colors duration-200 motion-reduce:transition-none lg:min-h-10 lg:min-w-10 ${
                  isSelected ? 'bg-emerald-300' : 'bg-neutral-200'
                }`}>
                  {number}
                </span>
                <span className="min-w-0 wrap-break-word">{name}</span>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
