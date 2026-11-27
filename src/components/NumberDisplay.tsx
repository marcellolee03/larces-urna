import { data } from '../data/data'
import { useKeypadStore } from '../store/useKeypadStore'

const labelClassName = 'text-base font-medium text-neutral-600 lg:text-lg [@media(max-height:640px)]:text-sm'

export function NumberDisplay() {
  const value = useKeypadStore((state) => state.value)
  const status = useKeypadStore((state) => state.status)
  const categoryIndex = useKeypadStore((state) => state.votes.length)
  const submission = useKeypadStore((state) => state.submission)

  const category = data[categoryIndex]
  const isFinished = submission === 'saved'
  const candidate = category?.candidatos[Number(value) - 1]
  const title = category?.titulo ?? {
    voting: 'Nenhuma categoria disponível',
    saving: 'Salvando votos…',
    saved: 'FIM',
    error: 'Não foi possível salvar os votos',
  }[submission]

  const display = category && (
    <div
      role="status"
      aria-label="Visor da urna"
      className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 text-[clamp(1.5rem,10.5cqw,3.5rem)] leading-none font-semibold text-neutral-900"
    >
      <span className={labelClassName}>CANDIDATO</span>
      <span className={labelClassName}>NÚMERO</span>

      <div className="min-w-0 wrap-break-word">
        {status === 'branco' ? (
          <span className="text-lg">Voto em branco</span>
        ) : status === 'invalid' ? (
          <span className="text-sm text-red-700">Número inválido. Digite um número da cola eleitoral.</span>
        ) : candidate}
      </div>

      <span
        aria-hidden={!value}
        className="grid min-h-20 min-w-16 place-items-center rounded-xl bg-neutral-100 px-3 tabular-nums lg:min-h-28 lg:min-w-24 [@media(max-height:640px)]:min-h-14"
      >
        {value || '–'}
      </span>
    </div>
  )

  return (
    <div className="@container flex w-full flex-col gap-9 lg:gap-14 [@media(max-height:640px)]:gap-5">
      <header className={category ? 'text-left' : 'text-center'}>
        {category && (
          <p className={labelClassName}>
            Categoria {categoryIndex + 1} de {data.length}
          </p>
        )}
        <h1
          aria-live="polite"
          className={isFinished
            ? 'text-6xl leading-none font-bold lg:text-8xl [@media(max-height:640px)]:text-5xl'
            : 'wrap-break-word text-2xl leading-tight font-semibold lg:text-3xl [@media(max-height:640px)]:text-xl'}
        >
          {title}
        </h1>
        {submission === 'error' && (
          <p className="mt-2 text-sm text-neutral-600">Pressione Confirma ou Enter para tentar novamente.</p>
        )}
      </header>
      {display}
    </div>
  )
}
