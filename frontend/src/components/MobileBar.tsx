import { useEffect, useState, type RefObject } from 'react'
import { formatMoney } from '../format'
import type { Order } from '../types'

interface Props {
  order: Order
  /** true when an invoice exists (the sum is final for the priced positions). */
  final: boolean
  /** The summary card: the bar appears only after it has been scrolled past, so the sum is never shown twice. */
  watch: RefObject<HTMLElement | null>
}

/** Phone-only bar that keeps the total and the invoice at hand while scrolling the long item list. */
export function MobileBar({ order, final, watch }: Props) {
  const [summaryVisible, setSummaryVisible] = useState(true)

  useEffect(() => {
    const el = watch.current
    if (!el) return
    // Show the bar only once the summary card has been scrolled past (entirely above the viewport).
    // A scroll listener rather than IntersectionObserver: the observer fires only on changes, so a
    // long jump that never overlaps the card (fling, anchor link) would leave the bar hidden.
    let frame = 0
    const update = () => {
      frame = 0
      setSummaryVisible(el.getBoundingClientRect().bottom > 0)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [watch])

  return (
    <div className={summaryVisible ? 'mobile-bar' : 'mobile-bar is-shown'} aria-hidden={summaryVisible}>
      <div className="mobile-bar__sum">
        <span className="mobile-bar__label">{final ? 'По счёту' : 'Предварительно'}</span>
        <span className="mobile-bar__total">{formatMoney(order.totalKopecks)}</span>
      </div>
      {order.invoice ? (
        <a
          className="btn btn--primary btn--inline"
          href={order.invoice.url}
          download={order.invoice.filename}
          tabIndex={summaryVisible ? -1 : undefined}
        >
          Счёт PDF
        </a>
      ) : (
        <span className="mobile-bar__hint">Счёт — после подбора</span>
      )}
    </div>
  )
}
