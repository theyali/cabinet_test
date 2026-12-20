import { formatDateLong, formatDateShort } from '../format'
import { STAGES, type Stage, type StageCopy } from '../statuses'

interface Props {
  stage: Stage
  copy: StageCopy
  awaitingPayment: boolean
  /** When each stage was reached; only reached stages get a date. */
  stageDates: Partial<Record<Stage, string>>
  updatedAt: string
  /** Buttons for the required action, shown right under the banner. */
  actions?: React.ReactNode
}

export function StatusCard({ stage, copy, awaitingPayment, stageDates, updatedAt, actions }: Props) {
  // The last stage is final: once reached it is shown as completed, not "in progress".
  const reached = STAGES.findIndex((s) => s.id === stage)
  const currentIndex = reached === STAGES.length - 1 ? STAGES.length : reached

  return (
    <section className="card status" aria-labelledby="status-title">
      <div className="status__top">
        <p className="eyebrow">Статус заявки</p>
        <p className="status__updated">
          Обновлено <time dateTime={updatedAt}>{formatDateLong(updatedAt)}</time>
        </p>
      </div>
      <h2 id="status-title" className="status__title">{copy.title}</h2>

      {copy.action && (
        <div className="action-banner" role="note">
          <span className="action-banner__icon" aria-hidden>!</span>
          <div className="action-banner__body">
            <p>
              <strong>Нужно ваше действие.</strong> {copy.action}
            </p>
            {actions && <div className="action-banner__actions">{actions}</div>}
          </div>
        </div>
      )}

      <p className="status__desc">{copy.description}</p>

      <ol className="stepper" aria-label="Этапы обработки заявки">
        {STAGES.map((s, i) => {
          const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'todo'
          const hint =
            state === 'current' && s.id === 'offer_ready' && awaitingPayment ? 'ждёт оплаты' : null
          const date = state !== 'todo' ? stageDates[s.id] : undefined
          return (
            <li key={s.id} className={`step step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step__dot" aria-hidden>
                {state === 'done' ? '✓' : i + 1}
              </span>
              <span className="step__label">
                {s.label}
                <span className="visually-hidden">
                  {state === 'done' ? ' — пройден' : state === 'current' ? ' — текущий этап' : ' — впереди'}
                </span>
                {hint && <span className="step__hint">{hint}</span>}
                {date && (
                  <time className="step__date" dateTime={date}>
                    {formatDateShort(date)}
                  </time>
                )}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="next">
        <p className="next__label">Что дальше</p>
        <p className="next__text">{copy.next}</p>
      </div>
    </section>
  )
}
