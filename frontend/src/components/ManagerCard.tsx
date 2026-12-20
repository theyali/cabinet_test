import type { Manager } from '../demo'

export function ManagerCard({ manager, orderNumber }: { manager: Manager; orderNumber: string }) {
  const initials = manager.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
  const subject = encodeURIComponent(`Заявка №${orderNumber}`)

  return (
    <section className="card manager" aria-labelledby="manager-title">
      <h2 id="manager-title" className="eyebrow">Вопросы по заявке</h2>
      <div className="manager__person">
        <span className="manager__avatar" aria-hidden>{initials}</span>
        <div>
          <p className="manager__name">{manager.name}</p>
          <p className="manager__role">{manager.role}</p>
        </div>
      </div>
      <ul className="manager__contacts">
        <li>
          <a href={`mailto:${manager.email}?subject=${subject}`}>{manager.email}</a>
        </li>
        <li>
          <a href={`tel:${manager.phone.replace(/[^\d+]/g, '')}`}>{manager.phone}</a>
        </li>
      </ul>
      <p className="manager__hint">Отвечаем в рабочие дни с 9:00 до 18:00 по Москве. Контакты учебные.</p>
    </section>
  )
}
