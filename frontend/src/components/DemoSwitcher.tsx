import { useEffect, useRef } from 'react'
import { SCENARIOS } from '../scenarios'

interface Props {
  value: string
  onChange: (id: string) => void
}

/** Prototype-only control: lets reviewers flip through order states. */
export function DemoSwitcher({ value, onChange }: Props) {
  const listRef = useRef<HTMLDivElement>(null)

  // Keep the selected option visible on narrow screens, where the list scrolls sideways.
  useEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>('[aria-checked="true"]')
    if (!list || !active) return
    const target = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2
    list.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [value])

  return (
    <div className="demo" role="region" aria-label="Демонстрация состояний">
      <div className="demo__inner">
        <span className="demo__label">
          <span className="demo__label-long">Демо: состояние заявки</span>
          <span className="demo__label-short" aria-hidden>Демо</span>
        </span>
        <div ref={listRef} className="demo__options" role="radiogroup" aria-label="Состояние заявки">
          {SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={s.id === value}
              className={s.id === value ? 'demo__btn is-active' : 'demo__btn'}
              onClick={() => onChange(s.id)}
            >
              <span className="demo__num">{i + 1}</span>
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
