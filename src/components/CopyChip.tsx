import { useState } from 'react'

interface CopyChipProps {
  label: string
  command: string
}

export function CopyChip({ label, command }: CopyChipProps) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
    } catch {
      const area = document.createElement('textarea')
      area.value = command
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <button
      type="button"
      className={`chip${copied ? ' copied' : ''}`}
      onClick={() => void copy()}
      title={command}
      aria-label={`Copy ${command}`}
    >
      {copied ? 'COPIED' : label}
    </button>
  )
}
