interface ShortcutsModalProps {
  onClose: () => void
}

const SHORTCUTS = [
  ['/', 'Focus quick-jump search'],
  ['Enter', 'Open the top search match'],
  ['L', 'Switch to Home LAN'],
  ['T', 'Switch to Tailscale'],
  ['1 – 9', 'Open services 1 through 9'],
  ['P', 'Toggle port registry and CIDR calculator'],
  ['?', 'Toggle this shortcuts sheet'],
  ['Esc', 'Clear search or close the active panel'],
] as const

export function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  return (
    <>
      <button type="button" className="overlay" aria-label="Close shortcuts" onClick={onClose} />
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="keys-title">
        <div className="modal-head">
          <h2 id="keys-title">KEYBOARD SHORTCUTS</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            Esc
          </button>
        </div>
        <ul className="shortcut-list">
          {SHORTCUTS.map(([key, label]) => (
            <li key={key}>
              <span>{label}</span>
              <kbd>{key}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
