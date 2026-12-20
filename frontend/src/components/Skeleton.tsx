/** Placeholder with the same layout as the loaded page, so nothing jumps when data arrives. */
export function PageSkeleton() {
  return (
    <div className="skeleton" aria-busy="true" aria-live="polite">
      <span className="visually-hidden">Загружаем заявку…</span>
      <div className="page__head">
        <span className="sk sk--title" />
      </div>
      <div className="layout">
        <div className="layout__main">
          <div className="card">
            <span className="sk sk--line sk--short" />
            <span className="sk sk--heading" />
            <span className="sk sk--line" />
            <span className="sk sk--line sk--mid" />
            <span className="sk sk--block" />
          </div>
        </div>
        <aside className="layout__side">
          <div className="card">
            <span className="sk sk--line sk--short" />
            <span className="sk sk--heading sk--mid" />
            <span className="sk sk--button" />
          </div>
        </aside>
        <div className="layout__full">
          <div className="card">
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className="sk sk--row" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
