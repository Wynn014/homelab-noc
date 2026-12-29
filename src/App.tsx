import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EventTicker } from './components/EventTicker'
import { Inspector } from './components/Inspector'
import { PortDrawer } from './components/PortDrawer'
import { ServiceGrid } from './components/ServiceGrid'
import { ShortcutsModal } from './components/ShortcutsModal'
import { TopBar } from './components/TopBar'
import { TopologyMap } from './components/TopologyMap'
import { useMediaQuery } from './hooks/useMediaQuery'
import { loadRuntimeConfig } from './lib/loadConfig'
import {
  checkServiceHealth,
  demoLatency,
  detectNetworkMode,
  serviceProbeUrl,
  serviceUrl,
} from './lib/network'
import type {
  InspectorTarget,
  LoadedConfig,
  NetworkMode,
  NocService,
  ServiceTelemetry,
  TickerEvent,
} from './types'

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

function matchesQuery(service: NocService, query: string): boolean {
  const haystack = `${service.name} ${service.category} ${service.port ?? ''} ${service.description}`.toLowerCase()
  return haystack.includes(query)
}

export default function App() {
  const mobile = useMediaQuery('(max-width: 760px)')
  const searchRef = useRef<HTMLInputElement | null>(null)
  const [loaded, setLoaded] = useState<LoadedConfig | null>(null)
  const [networkMode, setNetworkMode] = useState<NetworkMode>('lan')
  const [autoMode, setAutoMode] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState<InspectorTarget>(null)
  const [portsOpen, setPortsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [tickerPaused, setTickerPaused] = useState(false)
  const [tickerExpanded, setTickerExpanded] = useState(false)
  const [events, setEvents] = useState<TickerEvent[]>([])
  const [telemetry, setTelemetry] = useState<Record<string, ServiceTelemetry>>({})
  const [now, setNow] = useState(() => new Date())
  const tickRef = useRef(0)

  const pushEvent = useCallback((level: TickerEvent['level'], message: string) => {
    setEvents((current) => [
      { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, at: Date.now(), level, message },
      ...current,
    ].slice(0, 40))
  }, [])

  useEffect(() => {
    let cancelled = false
    void loadRuntimeConfig().then(async (result) => {
      if (cancelled) return
      setLoaded(result)
      pushEvent('info', `CONFIG ${result.source} · ${result.runtime.toUpperCase()} MODE`)
      if (result.runtime === 'live') {
        const detected = await detectNetworkMode(result.config)
        if (cancelled) return
        setNetworkMode(detected)
        pushEvent('trace', `AUTO PATH ${detected.toUpperCase()} selected from reachability`)
      } else {
        pushEvent('ok', 'DEMO telemetry online · RFC 5737 / CGNAT addresses only')
      }
    })
    return () => {
      cancelled = true
    }
  }, [pushEvent])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const refreshTelemetry = useCallback(async () => {
    if (!loaded) return
    tickRef.current += 1
    const next: Record<string, ServiceTelemetry> = {}

    if (loaded.runtime === 'demo') {
      for (const service of loaded.config.services) {
        next[service.id] = {
          health: 'up',
          latencyMs: demoLatency(service.id, networkMode, tickRef.current),
          checkedAt: Date.now(),
        }
      }
      setTelemetry(next)
      if (!tickerPaused) {
        const sample = loaded.config.services[tickRef.current % loaded.config.services.length]
        if (sample) {
          pushEvent(
            'ok',
            `HEALTH ${sample.name} 200 OK ${next[sample.id]?.latencyMs ?? 0}ms via ${networkMode.toUpperCase()}`,
          )
        }
      }
      return
    }

    await Promise.all(
      loaded.config.services.map(async (service) => {
        const url = serviceProbeUrl(loaded.config, service, networkMode)
        const result = await checkServiceHealth(service, url)
        next[service.id] = { ...result, checkedAt: Date.now() }
      }),
    )
    setTelemetry(next)
    if (!tickerPaused) {
      const down = loaded.config.services.filter((service) => next[service.id]?.health === 'down')
      const up = loaded.config.services.filter((service) => next[service.id]?.health === 'up')
      const total = loaded.config.services.length
      pushEvent(
        up.length < total ? 'warn' : 'ok',
        down.length
          ? `HEALTH ${down.length} service(s) down on ${networkMode.toUpperCase()}`
          : `HEALTH ${up.length}/${total} up on ${networkMode.toUpperCase()}`,
      )
    }
  }, [loaded, networkMode, pushEvent, tickerPaused])

  useEffect(() => {
    if (!loaded) return
    void refreshTelemetry()
    const timer = window.setInterval(() => {
      if (!tickerPaused) void refreshTelemetry()
    }, 8000)
    return () => window.clearInterval(timer)
  }, [loaded, refreshTelemetry, tickerPaused])

  const visibleServices = useMemo(() => {
    if (!loaded) return []
    const q = query.trim().toLowerCase()
    return loaded.config.services.filter((service) => {
      const categoryOk = category === 'All' || service.category === category
      const queryOk = !q || matchesQuery(service, q)
      return categoryOk && queryOk
    })
  }, [category, loaded, query])

  const selectedService =
    selected?.kind === 'service'
      ? loaded?.config.services.find((service) => service.id === selected.id) ?? null
      : null

  const upCount = loaded
    ? loaded.config.services.filter((service) => telemetry[service.id]?.health === 'up').length
    : 0

  const openService = useCallback(
    (id: string) => {
      if (!loaded) return
      const service = loaded.config.services.find((item) => item.id === id)
      if (!service) return
      setSelected({ kind: 'service', id })
      if (mobile) setSheetOpen(true)
      const url = serviceUrl(loaded.config, service, networkMode)
      pushEvent('trace', `OPEN ${service.name}${url ? ` → ${url}` : ' · no published port'}`)
      if (url) window.open(url, '_blank', 'noopener,noreferrer')
    },
    [loaded, mobile, networkMode, pushEvent],
  )

  const selectService = useCallback(
    (id: string) => {
      setSelected({ kind: 'service', id })
      if (mobile) setSheetOpen(true)
      const service = loaded?.config.services.find((item) => item.id === id)
      if (service) pushEvent('trace', `TRACE ${service.name} via ${networkMode.toUpperCase()}`)
    },
    [loaded, mobile, networkMode, pushEvent],
  )

  const selectNode = useCallback(
    (id: string) => {
      setSelected({ kind: 'node', id })
      if (mobile) setSheetOpen(true)
      const node = loaded?.config.nodes.find((item) => item.id === id)
      if (node) pushEvent('info', `INSPECT ${node.name}`)
    },
    [loaded, mobile, pushEvent],
  )

  const applyNetworkMode = useCallback(
    (mode: NetworkMode, manual: boolean) => {
      setNetworkMode(mode)
      setAutoMode(!manual)
      pushEvent('trace', `${manual ? 'MANUAL' : 'AUTO'} PATH ${mode.toUpperCase()}`)
    },
    [pushEvent],
  )

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setQuery('')
        setPortsOpen(false)
        setHelpOpen(false)
        setSheetOpen(false)
        searchRef.current?.blur()
        return
      }

      if (isTypingTarget(event.target)) return

      if (event.key === '?') {
        event.preventDefault()
        setHelpOpen((open) => !open)
        return
      }

      if (event.key === '/') {
        event.preventDefault()
        searchRef.current?.focus()
        return
      }

      if (event.key === 'l' || event.key === 'L') applyNetworkMode('lan', true)
      if (event.key === 't' || event.key === 'T') applyNetworkMode('tailscale', true)
      if (event.key === 'p' || event.key === 'P') setPortsOpen((open) => !open)

      if (/^[1-9]$/.test(event.key) && loaded) {
        const service = loaded.config.services[Number(event.key) - 1]
        if (service) openService(service.id)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [applyNetworkMode, loaded, openService])

  if (!loaded) {
    return <div className="boot">LOADING HOMELAB NOC…</div>
  }

  return (
    <div className="app-shell">
      <TopBar
        loaded={loaded}
        networkMode={networkMode}
        autoMode={autoMode}
        upCount={upCount}
        total={loaded.config.services.length}
        now={now}
        query={query}
        onQuery={setQuery}
        onSearchSubmit={() => {
          const match = visibleServices[0] ?? loaded.config.services.find((service) =>
            matchesQuery(service, query.trim().toLowerCase()),
          )
          if (match) openService(match.id)
        }}
        onNetworkMode={(mode) => applyNetworkMode(mode, true)}
        onOpenPorts={() => setPortsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        searchRef={searchRef}
        links={loaded.config.operatorLinks}
      />

      <div className="layout">
        <TopologyMap
          config={loaded.config}
          networkMode={networkMode}
          selected={selected}
          selectedService={selectedService}
          onSelectNode={selectNode}
          onSelectService={selectService}
        />
        <Inspector
          config={loaded.config}
          networkMode={networkMode}
          selected={selected}
          telemetry={telemetry}
          onOpenService={openService}
        />
      </div>

      <ServiceGrid
        config={loaded.config}
        networkMode={networkMode}
        catalog={loaded.config.services}
        services={visibleServices}
        category={category}
        selectedId={selected?.kind === 'service' ? selected.id : null}
        telemetry={telemetry}
        onCategory={setCategory}
        onSelect={selectService}
        onOpen={openService}
      />

      <EventTicker
        events={events}
        paused={tickerPaused}
        expanded={tickerExpanded}
        mobile={mobile}
        onTogglePause={() => setTickerPaused((paused) => !paused)}
        onClear={() => setEvents([])}
        onToggleExpand={() => setTickerExpanded((open) => !open)}
      />

      {portsOpen ? (
        <PortDrawer
          ports={loaded.config.reservedPorts}
          mobile={mobile}
          onClose={() => setPortsOpen(false)}
        />
      ) : null}

      {helpOpen ? <ShortcutsModal onClose={() => setHelpOpen(false)} /> : null}

      {mobile && sheetOpen ? (
        <>
          <button type="button" className="overlay" aria-label="Close inspector" onClick={() => setSheetOpen(false)} />
          <div className="sheet" role="dialog" aria-modal="true">
            <div className="drawer-head">
              <h2>NODE INSPECTOR</h2>
              <button type="button" className="icon-btn" onClick={() => setSheetOpen(false)}>
                Close
              </button>
            </div>
            <Inspector
              config={loaded.config}
              networkMode={networkMode}
              selected={selected}
              telemetry={telemetry}
              onOpenService={openService}
              framed={false}
            />
          </div>
        </>
      ) : null}
    </div>
  )
}
