# homelab-noc

Dual-mode dark terminal Network Operations Center (NOC) dashboard for Whinzen Ayhon's self-hosted home lab (OpenWrt, TrueNAS SCALE, Tailscale mesh VPN, Docker services, and AI Fleet).

- **Live demo:** [wynn014.github.io/homelab-noc](https://wynn014.github.io/homelab-noc/)
- **Portfolio:** [wynn014.github.io/2026-portfolio](https://wynn014.github.io/2026-portfolio/)

## Dual-Mode Architecture

- **Public Demo Mode (GitHub Pages):** Loads `config/demo.config.json` with sanitized RFC test addresses (`192.0.2.x` / `100.64.0.x`) and simulated latency/status telemetry so zero real private IPs ever touch GitHub. The UI badge reads **DEMO**.
- **Live Private Mode (TrueNAS Docker):** Runs the same build in a lightweight container on TrueNAS. The app first tries the Compose-mounted `config/runtime.config.json`, then `config/private.config.json`, and falls back to the demo file when neither private file is present. The UI badge reads **LIVE**. Health checks go through a same-origin `/api/health` probe in the container, so self-signed HTTPS, redirects, and cross-origin local apps are not marked **DOWN** by browser CORS or certificate rules.

The production build uses relative asset paths (`base: './'`), so one `dist/` works at GitHub Pages `/homelab-noc/` and at `/` inside the Nginx container.

## v1 Features

- **Top Telemetry Bar:** Mode badge (`LIVE` or `DEMO`), **LAN / Tailscale** link switcher with auto-detect, system uptime summary, live PHT clock, and `/` keyboard quick-jump search.
- **Interactive Hop-by-Hop Route Trace:** Clickable topology for Client → Router/Tailscale → TrueNAS → Service, with a node inspector.
- **Service Launchpad Grid:** Nine NOC cards with status dots, port badges, Open buttons, and copy-command chips for SSH, ping, curl, SMB, and Tailscale.
- **Live Terminal Event Ticker:** Streaming console feed with pause and clear.
- **Port Registry & Mini CIDR Calculator:** Searchable reserved-port map plus an IPv4 subnet calculator (`P`).
- **Operator Links:** 2026 Portfolio, GitHub, Dotfiles, Kumpleto PH, LinkedIn, Instagram, and Facebook.

## Local Development

```bash
npm ci
npm run dev
```

```bash
npm run build
npm run preview
```

## Quick Private Setup (TrueNAS)

1. Copy `config/private.config.example.json` to `config/private.config.json` on your TrueNAS host.
2. Fill in your real LAN and Tailscale IPs (the file is gitignored).
3. Start the container with `docker-compose.yml`. Compose mounts the private file at `config/runtime.config.json` inside Nginx.
4. Optional service overrides: set `"probe": false` to skip a check, or `"probePath": "/healthz"` to probe a specific path.

## Keyboard Shortcuts

- `/` focus search, `Enter` opens the top match
- `L` / `T` switch LAN and Tailscale
- `1`–`9` open services 1 through 9
- `P` port registry and CIDR calculator
- `?` shortcuts help
- `Esc` clear search or close the active panel

## Full System Architecture

One map of the whole homelab and Arch workstation: the network and Tailscale mesh, the Arch Linux laptop with its 10 workspaces, the TrueNAS SCALE server and its services, the 22 n8n workflows, the 17 AI fleet bots, the Redmi Note phone, GitHub, and Google Drive.

![Full System Architecture Diagram](docs/Full_System_Architecture_Diagram.png)
