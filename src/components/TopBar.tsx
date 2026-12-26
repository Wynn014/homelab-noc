import type { RefObject } from 'react'
import type { LoadedConfig, NetworkMode, OperatorLink } from '../types'
import { formatClock } from '../lib/network'

interface TopBarProps {
  loaded: LoadedConfig
  networkMode: NetworkMode
  autoMode: boolean
  upCount: number
  total: number
  now: Date
  query: string
  onQuery: (value: string) => void
  onSearchSubmit: () => void
  onNetworkMode: (mode: NetworkMode) => void
  onOpenPorts: () => void
  onOpenHelp: () => void
  searchRef: RefObject<HTMLInputElement | null>
  links: OperatorLink[]
}

export function TopBar({
  loaded,
  networkMode,
  autoMode,
  upCount,
  total,
  now,
  query,
  onQuery,
  onSearchSubmit,
  onNetworkMode,
  onOpenPorts,
  onOpenHelp,
  searchRef,
  links,
}: TopBarProps) {
  const live = loaded.runtime === 'live'

  return (
    <header className="panel topbar">
      <div className="topbar-row">
        <div className="brand">
          <h1>{loaded.config.title}</h1>
          <p>
            {loaded.config.operator} · {loaded.config.subtitle}
          </p>
        </div>
        <span className={`badge ${live ? 'live' : 'demo'}`}>
          <span className="dot" />
          {live ? 'LIVE' : 'DEMO'}
        </span>
        <div className="mode-toggle" role="group" aria-label="Network path">
          <button
            type="button"
            className={networkMode === 'lan' ? 'active' : ''}
            onClick={() => onNetworkMode('lan')}
          >
            LAN
          </button>
          <button
            type="button"
            className={networkMode === 'tailscale' ? 'active' : ''}
            onClick={() => onNetworkMode('tailscale')}
          >
            TAILSCALE
          </button>
        </div>
        <span className="stat">
          PATH <strong>{autoMode ? 'AUTO' : 'MANUAL'}</strong>
        </span>
        <span className="stat">
          UP <strong>{upCount}/{total}</strong>
        </span>
        <span className="stat">
          PHT <strong>{formatClock(now)}</strong>
        </span>
      </div>

      <div className="topbar-row">
        <label className="search-wrap">
          <span>/</span>
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onSearchSubmit()
            }}
            placeholder="Search services"
            aria-label="Quick-jump search"
          />
        </label>
        <div className="command-row">
          <button type="button" className="ghost-btn" onClick={onOpenPorts}>
            [P] Ports
          </button>
          <button type="button" className="ghost-btn" onClick={onOpenHelp}>
            [?] Keys
          </button>
        </div>
      </div>

      <nav className="operator-links" aria-label="Operator links">
        {links.map((link) => (
          <a key={link.id} href={link.href} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
