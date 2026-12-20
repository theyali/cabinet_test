import { formatDateLong, formatDateShort } from '../format'
import { STAGES, type FlowStage, type Stage, type StageCopy } from '../statuses'

interface Props {
  stage: Stage
  copy: StageCopy
  awaitingPayment: boolean
  /** When each stage was reached; only reached stages get a date. */
  stageDates: Partial<Record<FlowStage, string>>
  updatedAt: string
  /** For a cancelled order: the stage where the flow stopped. */
  cancelledAt?: FlowStage
  /** Buttons for the required action, shown right under the banner. */
  actions?: React.ReactNode
  /** Optional block under «Что дальше» (e.g. contact button for a cancelled order). */
  footer?: React.ReactNode
}

type StepState = 'done' | 'current' | 'todo' | 'cancelled'

export function StatusCard({ stage, copy, awaitingPayment, stageDates, updatedAt, cancelledAt, actions, footer }: Props) {
  const cancelled = stage === 'cancelled'
  const flowStage: FlowStage = cancelled ? (cancelledAt ?? 'received') : stage
  const reached = STAGES.findIndex((s) => s.id === flowStage)
  // The last stage is final: once reached it is shown as completed, not "in progress".
  const currentIndex = !cancelled && reached === STAGES.length - 1 ? STAGES.length : reached

  const stateOf = (i: number): StepState => {
    if (i < currentIndex) return 'done'
    if (i === currentIndex) return cancelled ? 'cancelled' : 'current'
    return 'todo'
  }

  return (
    <section className={cancelled ? 'card status status--cancelled' : 'card status'} aria-labelledby="status-title">
      <p className="eyebrow">Статус заявки</p>
      <h2 id="status-title" className="status__title">{copy.title}</h2>
      <p className="status__updated">
        Обновлено <time dateTime={updatedAt}>{formatDateLong(updatedAt)}</time>
      </p>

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
          const state = stateOf(i)
          const hint =
            state === 'current' && s.id === 'offer_ready' && awaitingPayment ? 'ждёт оплаты' : null
          const date = state === 'cancelled' ? updatedAt : state !== 'todo' ? stageDates[s.id] : undefined
          const srState = {
            done: ' — пройден',
            current: ' — текущий этап',
            todo: cancelled ? ' — не будет выполнен' : ' — впереди',
            cancelled: ' — заявка отменена на этом этапе',
          }[state]
          return (
            <li key={s.id} className={`step step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step__dot" aria-hidden>
                {state === 'done' ? '✓' : state === 'cancelled' ? '✕' : i + 1}
              </span>
              <span className="step__label">
                {state === 'cancelled' ? 'Отменена' : s.label}
                <span className="visually-hidden">{srState}</span>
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
        {footer && <div className="next__footer">{footer}</div>}
      </div>
    </section>
  )
}
