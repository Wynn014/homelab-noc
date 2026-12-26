# homelab-noc

Dual-mode dark terminal Network Operations Center (NOC) dashboard for my self-hosted home lab (OpenWrt, TrueNAS SCALE, Tailscale mesh VPN, Docker services, and AI Fleet).

## Dual-Mode Architecture

- **Public Demo Mode (GitHub Pages):** Loads `config/demo.config.json` with sanitized RFC test addresses (`192.0.2.x` / `100.64.0.x`) and simulated latency/status telemetry so zero real private IPs ever touch GitHub.
- **Live Private Mode (TrueNAS Docker):** Runs the same build in a lightweight container on TrueNAS, mounting a gitignored `private.config.json` with real LAN and Tailscale URLs plus live service health checks.

## Planned v1 Features

- **Top Telemetry Bar:** Mode badge (`PUBLIC DEMO` or `LIVE`), **LAN / Tailscale** link switcher, system uptime summary, and `/` keyboard quick-jump search.
- **Interactive Topology Map:** Clickable dark-grid diagram linking **OpenWrt Router -> TrueNAS SCALE -> Tailscale Mesh -> Arch Laptop & Phone** and branching into all Docker services.
- **Service Launchpad Grid:** Monospace NOC cards with status dots, port badges, and one-click open buttons for TrueNAS UI, Jellyfin, Immich, FileBrowser, n8n, Uptime Kuma, Portainer, AdGuard Home, and AI Fleet.
- **Node & Port Reference Drawer:** Hardware specs, mesh node overview, and port map.

## Quick Private Setup (TrueNAS)

1. Copy `config/private.config.example.json` to `config/private.config.json` on your TrueNAS host.
2. Fill in your real LAN and Tailscale IPs (the file is gitignored).
3. Start the container with `docker-compose.yml`.
