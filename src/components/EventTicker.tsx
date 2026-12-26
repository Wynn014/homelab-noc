import { formatStamp } from '../lib/network'
import type { TickerEvent } from '../types'

interface EventTickerProps {
  events: TickerEvent[]
  paused: boolean
  expanded: boolean
  mobile: boolean
  onTogglePause: () => void
  onClear: () => void
  onToggleExpand: () => void
}

export function EventTicker({
  events,
  paused,
  expanded,
  mobile,
  onTogglePause,
  onClear,
  onToggleExpand,
}: EventTickerProps) {
  const visible = mobile && !expanded ? events.slice(0, 1) : events.slice(0, mobile ? 8 : 3)

  return (
    <section className="panel ticker">
      <div className="ticker-head">
        <h2 className="mono" style={{ margin: 0, fontSize: '0.82rem', letterSpacing: '0.12em' }}>
          LIVE TERMINAL EVENT TICKER
        </h2>
        <div className="command-row">
          {mobile ? (
            <button type="button" className="ghost-btn" onClick={onToggleExpand}>
              {expanded ? 'Collapse' : 'Expand'}
            </button>
          ) : null}
          <button type="button" className="ghost-btn" onClick={onTogglePause}>
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="ghost-btn" onClick={onClear}>
            Clear
          </button>
        </div>
      </div>
      <ul className="ticker-lines">
        {visible.length === 0 ? (
          <li>
            <span>—</span>
            <span className="level">IDLE</span>
            <span>Console cleared. Waiting for the next NOC event.</span>
          </li>
        ) : (
          visible.map((event) => (
            <li key={event.id}>
              <span>{formatStamp(event.at)}</span>
              <span className={`level ${event.level}`}>{event.level.toUpperCase()}</span>
              <span>{event.message}</span>
            </li>
          ))
        )}
      </ul>
    </section>
  )
}
