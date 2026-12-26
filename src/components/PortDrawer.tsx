import { useMemo, useState } from 'react'
import { calculateCidr, isCidrResult } from '../lib/cidr'
import type { ReservedPort } from '../types'

interface PortDrawerProps {
  ports: ReservedPort[]
  mobile: boolean
  onClose: () => void
}

export function PortDrawer({ ports, mobile, onClose }: PortDrawerProps) {
  const [query, setQuery] = useState('')
  const [cidrInput, setCidrInput] = useState('192.0.2.10/24')
  const result = useMemo(() => calculateCidr(cidrInput), [cidrInput])

  const filtered = ports.filter((port) => {
    const haystack = `${port.port} ${port.name} ${port.protocol} ${port.bind} ${port.notes}`.toLowerCase()
    return haystack.includes(query.trim().toLowerCase())
  })

  return (
    <>
      <button type="button" className="overlay" aria-label="Close port registry" onClick={onClose} />
      <aside className={mobile ? 'sheet' : 'drawer'} role="dialog" aria-modal="true" aria-labelledby="ports-title">
        <div className="drawer-head">
          <h2 id="ports-title">PORT REGISTRY & CIDR</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            Esc
          </button>
        </div>
        <input
          className="drawer-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search ports, services, notes"
          aria-label="Search port registry"
        />
        <table className="port-table">
          <thead>
            <tr>
              <th>PORT</th>
              <th>SERVICE</th>
              <th>NOTES</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((port) => (
              <tr key={`${port.port}-${port.name}`}>
                <td>{port.port}</td>
                <td>
                  {port.name}
                  <div className="muted">{port.protocol} · {port.bind}</div>
                </td>
                <td>{port.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 style={{ marginTop: 18 }}>MINI CIDR CALCULATOR</h2>
        <input
          className="cidr-input"
          style={{ marginTop: 10 }}
          value={cidrInput}
          onChange={(event) => setCidrInput(event.target.value)}
          aria-label="CIDR input"
        />
        {isCidrResult(result) ? (
          <div className="cidr-grid">
            <div><span>NETWORK</span><strong>{result.network}</strong></div>
            <div><span>BROADCAST</span><strong>{result.broadcast}</strong></div>
            <div><span>NETMASK</span><strong>{result.netmask}</strong></div>
            <div><span>WILDCARD</span><strong>{result.wildcard}</strong></div>
            <div><span>FIRST HOST</span><strong>{result.firstHost}</strong></div>
            <div><span>LAST HOST</span><strong>{result.lastHost}</strong></div>
            <div><span>USABLE HOSTS</span><strong>{result.usableHosts}</strong></div>
            <div><span>ADDRESSES</span><strong>{result.totalAddresses}</strong></div>
            <div style={{ gridColumn: '1 / -1' }}><span>BINARY MASK</span><strong>{result.binaryMask}</strong></div>
          </div>
        ) : (
          <p className="error-text">{result.error}</p>
        )}
      </aside>
    </>
  )
}
