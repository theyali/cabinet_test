interface Props {
  details: string
  onRetry: () => void
}

export function ErrorCard({ details, onRetry }: Props) {
  return (
    <section className="card error-card" role="alert" aria-labelledby="error-title">
      <span className="error-card__icon" aria-hidden>!</span>
      <h1 id="error-title" className="error-card__title">Не удалось загрузить заявку</h1>
      <p className="error-card__text">
        Похоже, пропало соединение или сервер временно недоступен. Ваша заявка и счёт в порядке — попробуйте обновить данные.
      </p>
      <button type="button" className="btn btn--primary btn--inline" onClick={onRetry}>
        Повторить
      </button>
      <p className="error-card__details">Техническая информация: {details}</p>
    </section>
  )
}
