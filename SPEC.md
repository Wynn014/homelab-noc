# homelab-noc v1 Specification

## Overview
Dual-mode dark terminal Network Operations Center (NOC) web dashboard for Whinzen Ayhon's self-hosted home lab.

- **Public Demo Mode (GitHub Pages):** Loads `config/demo.config.json` using sanitized RFC test addresses (`192.0.2.x` / `100.64.0.x`) and realistic simulated telemetry so zero real private IPs are exposed.
- **Live Private Mode (TrueNAS Docker):** Loads a mounted, gitignored `runtime.config.json` with real LAN and Tailscale hosts and live health checks.

## Visual Direction
- Dark terminal / NOC console aesthetic:
  - Background: `#090c10`
  - Card surface: `#0f141b`
  - Hairlines: `1px solid #1e2836`
  - Typography: `JetBrains Mono` for telemetry/ports/logs + clean sans for descriptions
  - Status accents: emerald `#22c55e` (online), amber `#f59e0b` (degraded), cyan `#38bdf8` (active trace/selection)

## Core Features (v1)
1. **Top Telemetry Bar:** Mode badge (`PUBLIC DEMO` / `LIVE`), **Auto-Detect LAN / Tailscale** toggle (`L` / `T` override; in Live Mode checks LAN reachability first and falls back to Tailscale automatically), uptime summary (`9/9 UP`), live clock, `/` quick-jump search, `[P]` Port Registry trigger, `[?]` Shortcuts trigger, and compact Operator Links.
2. **Interactive Topology Map & Hop-by-Hop Route Trace:**
   - Desktop: Horizontal SVG grid (`Arch` -> `OpenWrt` -> `TrueNAS SCALE` -> `9 Docker Apps` & `Tailscale Mesh` -> `Phone`).
   - Mobile: Clean vertical route flow so nothing squishes sideways.
   - Clicking any service highlights the exact hop path for the active mode (LAN vs Tailscale) and updates the **Node Inspector** (desktop side panel / mobile bottom sheet).
3. **Service Launchpad Grid (All 9 Services):** TrueNAS UI (`:80`), Jellyfin (`:8096`), Immich (`:2283`), FileBrowser (`:8085`), n8n (`:5678`), Uptime Kuma (`:3001`), Portainer (`:31015`), AdGuard Home (`:8083`), and AI Fleet (24/7 Discord/Telegram).
   - Category filter pills (`All`, `Core`, `Media`, `Storage`, `Automation`, `Monitoring`, `Networking`).
   - One-click **Open** button + **Copy Command Chip** (`ssh truenas`, `smb://...`, `curl -I ...`, `tailscale status`), auto-formatted for LAN or Tailscale.
4. **Live Terminal Event Ticker:**
   - Desktop: 3-line bottom console log with Pause and Clear controls.
   - Mobile: Collapses to a single tap-to-expand line.
5. **Port Registry & Mini CIDR Calculator (`P` key):** Slide-over drawer (desktop) / bottom sheet (mobile) listing every reserved TrueNAS port to prevent container port collisions, plus a fast CIDR/subnet calculator.
6. **Operator Links Bar:** Quick links to Whinzen Ayhon's **2026 Portfolio** (`https://wynn014.github.io/2026-portfolio/`), **GitHub** (`https://github.com/Wynn014`), **Dotfiles** (`https://github.com/Wynn014/dotfiles`), **Kumpleto PH** (`https://wynn014.github.io/kumpleto-ph/`), **LinkedIn**, **Instagram**, and **Facebook**.

## Keyboard Shortcuts
- `/` : Focus quick-jump search (`Enter` opens top match)
- `L` / `T` : Switch between Home LAN and Tailscale
- `1` to `9` : Open services 1 through 9
- `P` : Toggle Port Registry & CIDR Calculator drawer
- `?` : Toggle Keyboard Shortcuts cheat-sheet
- `Esc` : Clear search / close active drawer or modal
