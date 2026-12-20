import { useEffect, useMemo, useState } from 'react'
import { loadOrder } from './api'
import { CopyButton } from './components/CopyButton'
import { DemoSwitcher } from './components/DemoSwitcher'
import { ItemsTable } from './components/ItemsTable'
import { ManagerCard } from './components/ManagerCard'
import { PayerCard } from './components/PayerCard'
import { PageSkeleton } from './components/Skeleton'
import { StatusCard } from './components/StatusCard'
import { SummaryCard } from './components/SummaryCard'
import { DEMO_MANAGER, DEMO_PAYMENT_REPORTED_AT, DEMO_STAGE_DATES } from './demo'
import { positions } from './format'
import { applyScenario, DEFAULT_SCENARIO, SCENARIOS } from './scenarios'
import { STAGES, stageCopy, type Stage } from './statuses'
import type { Order } from './types'
import './App.css'

const ORDER_NUMBER = '853933'

function readScenario(): string {
  const id = new URLSearchParams(window.location.search).get('state')
  return SCENARIOS.some((s) => s.id === id) ? id! : DEFAULT_SCENARIO
}

export default function App() {
  const [base, setBase] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [scenarioId, setScenarioId] = useState(readScenario)

  useEffect(() => {
    loadOrder(ORDER_NUMBER)
      .then(({ order }) => setBase(order))
      .catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    const onPop = () => setScenarioId(readScenario())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const changeScenario = (id: string) => {
    setScenarioId(id)
    const url = new URL(window.location.href)
    if (id === DEFAULT_SCENARIO) url.searchParams.delete('state')
    else url.searchParams.set('state', id)
    window.history.pushState(null, '', url)
  }

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!
  const order = useMemo(() => (base ? applyScenario(base, scenario) : null), [base, scenario])

  // Demo timeline: dates of every stage reached so far.
  const reachedIndex = STAGES.findIndex((s) => s.id === scenario.stage)
  const stageDates = Object.fromEntries(
    STAGES.slice(0, reachedIndex + 1).map((s) => [s.id, DEMO_STAGE_DATES[s.id]]),
  ) as Partial<Record<Stage, string>>
  const updatedAt = scenario.payment === 'awaiting' ? DEMO_PAYMENT_REPORTED_AT : DEMO_STAGE_DATES[scenario.stage]
  const needsPayment = scenario.payment === 'unpaid' && order?.invoice != null

  useEffect(() => {
    if (order) document.title = `Заявка №${order.number} — кабинет покупателя`
  }, [order])

  return (
    <>
      <DemoSwitcher value={scenarioId} onChange={changeScenario} />

      <header className="topbar">
        <div className="topbar__inner">
          <span className="brand">
            <span className="brand__mark" aria-hidden>К</span>
            Кабинет покупателя
          </span>
          {order && <span className="topbar__user">{order.payer.name}</span>}
        </div>
      </header>

      <main className="page">
        {error && (
          <p className="card error" role="alert">
            Не удалось загрузить заявку. {error}
          </p>
        )}
        {!order && !error && <PageSkeleton />}

        {order && (
          <>
            <div className="page__head">
              <h1>Заявка № {order.number}</h1>
              <CopyButton text={order.number} label={`Скопировать номер заявки ${order.number}`} />
              <p className="muted">{positions(order.totalCount)} в заявке</p>
            </div>

            <div className="layout">
              <div className="layout__main">
                <StatusCard
                  stage={scenario.stage}
                  copy={stageCopy(scenario.stage, scenario.payment, order)}
                  awaitingPayment={scenario.payment === 'unpaid' || scenario.payment === 'awaiting'}
                  stageDates={stageDates}
                  updatedAt={updatedAt}
                  actions={
                    needsPayment && order.invoice ? (
                      <>
                        <a className="btn btn--primary btn--inline" href={order.invoice.url} download={order.invoice.filename}>
                          Скачать счёт PDF
                        </a>
                        <button type="button" className="btn btn--ghost btn--inline" onClick={() => changeScenario('payment')}>
                          Я оплатил счёт
                        </button>
                      </>
                    ) : undefined
                  }
                />
                <PayerCard payer={order.payer} invoiceIssued={order.invoice !== null} />
              </div>
              <aside className="layout__side">
                <SummaryCard order={order} stage={scenario.stage} payment={scenario.payment} secondaryDownload={needsPayment} />
                <ManagerCard manager={DEMO_MANAGER} orderNumber={order.number} />
              </aside>
              <div className="layout__full">
                <ItemsTable order={order} stage={scenario.stage} managerEmail={DEMO_MANAGER.email} />
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        Учебный прототип. Все реквизиты и документы вымышленные, счёт не предназначен для оплаты.
      </footer>
    </>
  )
}
