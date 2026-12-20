import { SCENARIOS } from '../scenarios'

interface Props {
  value: string
  onChange: (id: string) => void
}

/** Prototype-only control: lets reviewers flip through order states. */
export function DemoSwitcher({ value, onChange }: Props) {
  return (
    <div className="demo" role="region" aria-label="Демонстрация состояний">
      <div className="demo__inner">
        <span className="demo__label">Демо: состояние заявки</span>
        <div className="demo__options" role="radiogroup" aria-label="Состояние заявки">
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
