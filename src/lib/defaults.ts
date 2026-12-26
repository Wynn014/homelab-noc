import type { NocConfig, OperatorLink, ReservedPort } from '../types'

export const OPERATOR_NAME = 'Whinzen Ayhon'

export const DEFAULT_OPERATOR_LINKS: OperatorLink[] = [
  { id: 'portfolio', label: '2026 Portfolio', href: 'https://wynn014.github.io/2026-portfolio/' },
  { id: 'github', label: 'GitHub', href: 'https://github.com/Wynn014' },
  { id: 'dotfiles', label: 'Dotfiles', href: 'https://github.com/Wynn014/dotfiles' },
  { id: 'kumpleto', label: 'Kumpleto PH', href: 'https://wynn014.github.io/kumpleto-ph/' },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/whinzen-ayhon-580a65436/' },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/w1znn_/' },
  { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/whinzen.ayhon' },
]

export const DEFAULT_RESERVED_PORTS: ReservedPort[] = [
  { port: 22, name: 'SSH', protocol: 'tcp', bind: 'TrueNAS', notes: 'Host shell access' },
  { port: 53, name: 'AdGuard DNS', protocol: 'tcp/udp', bind: 'TrueNAS', notes: 'Network DNS resolver' },
  { port: 80, name: 'TrueNAS UI', protocol: 'tcp', bind: 'TrueNAS', notes: 'Web administration' },
  { port: 443, name: 'TrueNAS HTTPS', protocol: 'tcp', bind: 'TrueNAS', notes: 'TLS administration' },
  { port: 445, name: 'SMB', protocol: 'tcp', bind: 'TrueNAS', notes: 'File shares' },
  { port: 2283, name: 'Immich', protocol: 'tcp', bind: 'Docker', notes: 'Photo library' },
  { port: 3001, name: 'Uptime Kuma', protocol: 'tcp', bind: 'Docker', notes: 'Uptime dashboard' },
  { port: 3010, name: 'HOMELAB NOC', protocol: 'tcp', bind: 'Docker', notes: 'This console on TrueNAS' },
  { port: 5678, name: 'n8n', protocol: 'tcp', bind: 'Docker', notes: 'Workflow automation' },
  { port: 8083, name: 'AdGuard Home', protocol: 'tcp', bind: 'Docker', notes: 'DNS admin UI' },
  { port: 8085, name: 'FileBrowser', protocol: 'tcp', bind: 'Docker', notes: 'Web file manager' },
  { port: 8096, name: 'Jellyfin', protocol: 'tcp', bind: 'Docker', notes: 'Media streaming' },
  { port: 31015, name: 'Portainer', protocol: 'tcp', bind: 'Docker', notes: 'Container manager' },
]

export const FALLBACK_CONFIG: NocConfig = {
  mode: 'demo',
  title: 'HOMELAB NOC',
  subtitle: 'Network Operations Console',
  operator: OPERATOR_NAME,
  networkProfiles: {
    lan: { label: 'HOME LAN', host: '192.0.2.10' },
    tailscale: { label: 'TAILSCALE', host: '100.64.0.10' },
  },
  nodes: [],
  services: [],
  reservedPorts: DEFAULT_RESERVED_PORTS,
  operatorLinks: DEFAULT_OPERATOR_LINKS,
}

export const CATEGORIES = [
  'All',
  'Core',
  'Media',
  'Storage',
  'Automation',
  'Monitoring',
  'Networking',
] as const
