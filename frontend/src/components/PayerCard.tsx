import type { Payer } from '../types'

export function PayerCard({ payer, invoiceIssued }: { payer: Payer; invoiceIssued: boolean }) {
  return (
    <section className="card payer" aria-labelledby="payer-title">
      <h2 id="payer-title" className="eyebrow">Плательщик</h2>
      <p className="payer__name">{payer.name}</p>
      <dl className="payer__list">
        <div>
          <dt>ИНН</dt>
          <dd>{payer.inn}</dd>
        </div>
        {payer.kpp && (
          <div>
            <dt>КПП</dt>
            <dd>{payer.kpp}</dd>
          </div>
        )}
        {payer.address && (
          <div>
            <dt>Адрес</dt>
            <dd>{payer.address}</dd>
          </div>
        )}
        {payer.email && (
          <div>
            <dt>Эл. почта</dt>
            <dd>{payer.email}</dd>
          </div>
        )}
      </dl>
      <p className="payer__hint">
        {invoiceIssued
          ? 'Счёт выставлен на эти реквизиты. Если нужно их изменить — напишите менеджеру до оплаты — контакты рядом.'
          : 'На эти реквизиты выставим счёт. Если нужно их изменить — напишите менеджеру.'}
      </p>
      {payer.isFictional && <p className="payer__training">{payer.note}</p>}
    </section>
  )
}
