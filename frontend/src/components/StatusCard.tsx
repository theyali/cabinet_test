import { STAGES, type Stage, type StageCopy } from '../statuses'

interface Props {
  stage: Stage
  copy: StageCopy
  awaitingPayment: boolean
  children?: React.ReactNode
}

export function StatusCard({ stage, copy, awaitingPayment, children }: Props) {
  // The last stage is final: once reached it is shown as completed, not "in progress".
  const reached = STAGES.findIndex((s) => s.id === stage)
  const currentIndex = reached === STAGES.length - 1 ? STAGES.length : reached

  return (
    <section className="card status" aria-labelledby="status-title">
      <p className="eyebrow">Статус заявки</p>
      <h2 id="status-title" className="status__title">{copy.title}</h2>

      {copy.action && (
        <p className="action-banner" role="note">
          <span className="action-banner__icon" aria-hidden>!</span>
          <span>
            <strong>Нужно ваше действие.</strong> {copy.action}
          </span>
        </p>
      )}

      <p className="status__desc">{copy.description}</p>

      <ol className="stepper" aria-label="Этапы обработки заявки">
        {STAGES.map((s, i) => {
          const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'todo'
          const hint =
            state === 'current' && s.id === 'offer_ready' && awaitingPayment ? 'ждёт оплаты' : null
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
              </span>
            </li>
          )
        })}
      </ol>

      <div className="next">
        <p className="next__label">Что дальше</p>
        <p className="next__text">{copy.next}</p>
      </div>

      {children}
    </section>
  )
}
