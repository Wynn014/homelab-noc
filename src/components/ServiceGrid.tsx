import { CATEGORIES } from '../lib/defaults'
import { serviceCommands } from '../lib/commands'
import { serviceUrl } from '../lib/network'
import type { NetworkMode, NocConfig, NocService, ServiceTelemetry } from '../types'
import { CopyChip } from './CopyChip'

interface ServiceGridProps {
  config: NocConfig
  networkMode: NetworkMode
  catalog: NocService[]
  services: NocService[]
  category: string
  selectedId: string | null
  telemetry: Record<string, ServiceTelemetry>
  onCategory: (value: string) => void
  onSelect: (id: string) => void
  onOpen: (id: string) => void
}

export function ServiceGrid({
  config,
  networkMode,
  catalog,
  services,
  category,
  selectedId,
  telemetry,
  onCategory,
  onSelect,
  onOpen,
}: ServiceGridProps) {
  return (
    <section className="panel launchpad">
      <div className="section-head">
        <h2>SERVICE LAUNCHPAD</h2>
        <span className="stat">{services.length} visible</span>
      </div>
      <div className="filters">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-pill${category === item ? ' active' : ''}`}
            onClick={() => onCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="service-grid">
        {services.map((service) => {
          const url = serviceUrl(config, service, networkMode)
          const stats = telemetry[service.id]
          const slot = catalog.findIndex((item) => item.id === service.id) + 1
          return (
            <article
              key={service.id}
              className={`service-card${selectedId === service.id ? ' active' : ''}`}
            >
              <header>
                <div>
                  <span className="kicker">
                    {String(slot).padStart(2, '0')} · {service.category}
                  </span>
                  <h3>{service.name}</h3>
                </div>
                <div className="service-meta">
                  <span className={`status-pill ${stats?.health ?? 'checking'}`}>
                    <span className={`status-dot ${stats?.health ?? 'checking'}`} />
                    {(stats?.health ?? 'checking').toUpperCase()}
                  </span>
                  <div className="port-badge">{service.port ? `:${service.port}` : 'mesh'}</div>
                </div>
              </header>
              <p>{service.description}</p>
              <div className="service-actions">
                <button type="button" className="ghost-btn" onClick={() => onSelect(service.id)}>
                  Trace
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  disabled={!url}
                  onClick={() => onOpen(service.id)}
                >
                  Open
                </button>
              </div>
              <div className="command-row">
                {serviceCommands(config, service, networkMode).map((chip) => (
                  <CopyChip key={chip.id} label={chip.label} command={chip.command} />
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
