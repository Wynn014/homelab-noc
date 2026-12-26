import type { CidrResult } from '../types'

function parseIpv4(value: string): number | null {
  const parts = value.trim().split('.')
  if (parts.length !== 4) return null
  let result = 0
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const octet = Number(part)
    if (octet < 0 || octet > 255) return null
    result = (result << 8) + octet
  }
  return result >>> 0
}

function formatIpv4(value: number): string {
  return [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ].join('.')
}

function prefixToMask(prefix: number): number {
  if (prefix === 0) return 0
  return (0xffffffff << (32 - prefix)) >>> 0
}

function maskToBinary(mask: number): string {
  return [24, 16, 8, 0]
    .map((shift) => ((mask >>> shift) & 255).toString(2).padStart(8, '0'))
    .join('.')
}

export function calculateCidr(raw: string): CidrResult | { error: string } {
  const input = raw.trim()
  if (!input) return { error: 'Enter an IPv4 address and prefix, e.g. 192.0.2.10/24' }

  const [addressPart, prefixPart] = input.split('/')
  if (prefixPart === undefined || prefixPart === '') {
    return { error: 'Include a prefix, e.g. 192.0.2.10/24' }
  }
  const prefix = Number(prefixPart)
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return { error: 'Prefix must be an integer from 0 to 32' }
  }

  const address = parseIpv4(addressPart ?? '')
  if (address === null) return { error: 'Enter a valid IPv4 address' }

  const mask = prefixToMask(prefix)
  const wildcard = (~mask) >>> 0
  const network = (address & mask) >>> 0
  const broadcast = (network | wildcard) >>> 0
  const totalAddresses = 2 ** (32 - prefix)
  const usableHosts = prefix >= 31 ? totalAddresses : Math.max(totalAddresses - 2, 0)
  const firstHost = prefix >= 31 ? network : network + 1
  const lastHost = prefix >= 31 ? broadcast : broadcast - 1

  return {
    input,
    cidr: `${formatIpv4(network)}/${prefix}`,
    address: formatIpv4(address),
    prefix,
    netmask: formatIpv4(mask),
    wildcard: formatIpv4(wildcard),
    network: formatIpv4(network),
    broadcast: formatIpv4(broadcast),
    firstHost: formatIpv4(firstHost >>> 0),
    lastHost: formatIpv4(lastHost >>> 0),
    totalAddresses,
    usableHosts,
    binaryMask: maskToBinary(mask),
  }
}

export function isCidrResult(value: CidrResult | { error: string }): value is CidrResult {
  return 'network' in value
}
