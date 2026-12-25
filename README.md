# Relics of Return — Web

![Next.js](https://img.shields.io/badge/Next.js-16.5.3-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue)

The official website and web front-end for **Relics of Return**, a RuneScape Classic private server. The site covers browser play (through the client's own game page), live hiscores, clans, news, polls, the Tradepost (Grand Exchange), interactive world maps, a wiki and the launcher download page.

It is a [Next.js](https://nextjs.org) application (App Router) that reads game data from `rsc-www`, the stack's API server. The browser never contacts `rsc-www` directly: every request passes through the site's own route handlers under `app/api/*`, which keep the API address and credentials server-side and give the site a single place to enforce access.

## Contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [HTTP API](#http-api)
- [Deployment](#deployment)
- [Related repositories](#related-repositories)
- [Credits and license](#credits-and-license)
- [License](#license)

## Overview

Relics of Return is a non-commercial archival project that preserves the gameplay and social world of early-2000s browser MMORPGs, namely RuneScape Classic (RSC). This repository is the player-facing web application:

- Public pages for the home page, hiscores, clans, news, polls, the Tradepost market, live world maps, server status, the development roadmap and the launcher download page.
- Account registration and login, sharing one account with the game.
- Staff tooling: abuse reports, trades, a command log, beta testers, events, polls, news and wiki-guide management, and site settings. The world and model editors are their own local application, `rsc-editor`.
- The game stack is optional for development: the site renders with empty or offline states when `rsc-www` is not reachable, and comes fully alive when it is.

## Features

### Player-facing site

- **Home** — hero section, the current and upcoming realm events, voting, and the latest news as one featured story and three cards. A ticker in the bar above every page shows realm, news, market and event lines, refreshed every minute.
- **Play** (`/play`) — a world list with live player counts, refreshed every 15 seconds, and each world's ping. Choosing a world sends the player to that world's own game page, where the client runs standalone; a website deploy, reload or navigation can therefore never interrupt a game. A dedicated offline state is shown when the stack is down.
- **Hiscores** (`/hiscores`) — per world, server-rendered ranking tables for all 22 skills and overall, 16 entries per page, filtered by game mode (Ironman, Normal, Hard, Extreme or Realism), with further tabs for records, the collection log and votes. Each player has a lookup page (`/hiscores?username=...`) in a profile and a classic view, with a worn-equipment avatar, staff crown, game mode and clan badges, quests, achievement diaries and collection log.
- **Clans** (`/clans`, `/clans/[name]`, `/clans/hiscores`) — a searchable clan directory, a page per clan and the weekly clan ranking, per world.
- **News** (`/news`, `/news/[id]`) — a paginated archive and full article pages built from content blocks (text, images, galleries, callouts and more), with category badges and dates. Missing articles produce a styled 404, and both routes have loading skeletons.
- **Polls** (`/polls`, `/polls/[year]`, `/polls/[year]/[id]`) — the current and past polls with their results. Votes are cast at poll booths in game, never on the site.
- **Tradepost** (`/tradepost`, `/tradepost/[id]`) — the Grand Exchange-style player market, per world. Summary figures (open offers, trades, items and coins traded in the last 24 hours), a searchable market table with item icons, and per-item pages with price history over 24 hours, 30 days or all time. Figures are at most 15 seconds old when a page loads; individual traders are never identified.
- **World maps** (`/map`, `/map/world-2`) — live player positions plotted on the classic landscape and refreshed every 10 seconds. World 1 and the botting world 2 have separate data feeds, search and marker controls, and distinct colour schemes (gold and moss green). Two styles, Detailed (Leaflet tiles in old school's map style) and Classic, both baked into `public/world-map` from the dev landscape; see the stack's `documentation/operations/DEV_WORKFLOW.md`, "The website's maps", to refresh them.
- **Wiki** — the separate `rsc-wiki` application is proxied under `/wiki`, so wiki pages open on the same origin and every link stays relative.
- **Roadmap** (`/roadmap`) — the release pipeline (development, beta, live) with a count per stage, then every item grouped by stage, with a filter by area and expandable details; the content lives in `data/roadmap.ts`.
- **Status** (`/status`) — every world's availability, type, rules and player count.
- **Download** (`/download`) — the desktop launcher page, with a card per platform and an installation FAQ. The release files themselves are not hosted by this site.
- **Beta** (`/beta`) — what testers should try on the beta world, as a shared tick list. Open only to beta testers and staff; the tests are in `data/beta-tests.ts`.
- **Privacy** (`/privacy`) — what the game and the site store about players, why, and for how long. Linked from the footer and the registration form. Update it, and its date, whenever something new is stored or a retention period changes.

### Accounts

- **Registration** (`/register`) for standard or Ironman accounts, validated on the client and the server, with data-server result messages for duplicate names, invalid input and per-IP rate limits.
- **Login and logout** (`/login`) with an HTTP session cookie forwarded through the BFF, a session-aware utility bar and mobile menu, and an `/account` page with the player's characters on every world, a password change and Discord linking (which also grants beta access to holders of the tester role).

### Staff tools

- **Moderator** (`/moderator`) — for every staff rank, in tabs: the abuse report queue, who is online on each world, what players traded, what moderators did lately (`/api/admin/activity`), and what the in-game moderator panel and commands do, with their limits. The limits mirror `rsc-server`'s `src/packet-handlers/command.js`.
- **Administration** (`/admin`) — abuse reports with uploaded screenshots, each world's trades between players, beta testers, events (double XP ones are for administrators only) and staff information, for all staff ranks. A click on any player's name, here or in `/moderator`, opens their history with their connection codes and devices (`/api/admin/player`). Administrators additionally get the command log, news management (a block editor with live preview and image uploads), poll management, guide management for the wiki (create, edit and delete, with revision history and restore) and site settings (the seasonal login theme applied to the game client, and the site-wide Halloween logo). The page only decides what to render — every `/api/admin/*` request is re-checked by `rsc-www`.

### Platform and infrastructure

- **BFF route handlers** (`app/api/*`) proxy `rsc-www` for status, config, worlds, players, news, hiscores, clans, registration, login, logout, sessions, accounts, Discord linking, beta ticks, settings, the Tradepost, and staff administration.
- **CORS-enabled public endpoints** (`/api/worlds`, `/api/settings`, `/api/hiscores`, `/api/tradepost`, `/api/news`) and the avatar sprites (`/res/avatar`) let the standalone game client read them from its own origin.
- **Security headers** on every response: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, a strict referrer policy and a closed permissions policy.
- **SEO** — Open Graph and Twitter metadata, dynamic per-page titles, generated `robots.txt` and `sitemap.xml`, and route-level loading skeletons.
- **Markdown for AI agents** — a request with `Accept: text/markdown` gets a Markdown version of the page (`proxy.ts`), beside `llms.txt` and `llms-full.txt`.
- **Graceful degradation** — when `rsc-www` is unreachable, every page falls back to an empty or offline state rather than failing.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router, React Server Components) |
| UI | React 19, Tailwind CSS 4 (`@theme` tokens), a custom pixel font |
| Language | TypeScript 6 in strict mode |
| Data fetching | Server components and route handlers for first paint; SWR or timed requests for live polling |
| Validation | Shared username, password and result-message rules in `lib/validations.ts` |
| Components and icons | Radix UI Slot, lucide-react, clsx, tailwind-merge |
| Maps | Leaflet (Detailed), `@2003scape/rsc-world-map` (Classic) |
| Game data | `data/items.json` (written by the release commands) |
| Linting | ESLint 10 with `eslint-config-next` |

## Architecture

```text
Browser
 ├─▶ rsc-web (Next.js, port 3000)
 │    ├─ pages / server components ───▶ rsc-www API (port 8888)
 │    ├─ /api/*   BFF route handlers ─▶ rsc-www API (port 8888)
 │    └─ /wiki/*  (rewrite) ──────────▶ rsc-wiki (port 3010)
 └─▶ play.* — the game client's own page (standalone; the site only links to it)
```

- **One API boundary.** `lib/www.ts` resolves the `rsc-www` address (`RSC_WWW_API_URL`) and fetches JSON for server components and route handlers. Failures throw, and every caller degrades gracefully.
- **Visitor-aware proxying.** In production all requests reach `rsc-www` from the site's host, so every visitor would otherwise share a single address for per-IP limits. With `RSC_WWW_PROXY_SECRET` set, the site forwards the visitor's address on register, login, password-change, hiscores and clan requests, in headers that `rsc-www` trusts only when the shared secret matches.
- **Same-origin wiki.** The `/wiki` rewrite proxies the `rsc-wiki` application, which lets the in-game `::wiki` lookup open `<site>/wiki/search?q=...` while keeping every link relative.
- **Standalone game.** The site links to the game's own page rather than framing it, so nothing the site does — a deploy, a reload, a dev recompile or a navigation — can end a session.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `RSC_WWW_API_URL` | Production | Server-side address of the `rsc-www` API (default `http://127.0.0.1:8888`). Never exposed to the browser. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public URL used in metadata, Open Graph tags, `robots.txt` and the sitemap (default `https://www.relicsofreturn.com` in production builds, `http://127.0.0.1:3000` in development). |
| `RSC_WWW_PROXY_SECRET` | Production | Shared secret matching `proxySecret` in `rsc-www`'s configuration, so per-IP limits apply per visitor (see above). |
| `RSC_WIKI_URL` | Production | Destination of the `/wiki` rewrite (default `http://127.0.0.1:3010`). |

## Getting started

Requires Node.js 20.19+, 22.13+ or 24+.

```bash
npm install
cp .env.example .env.local   # then adjust the addresses if needed
npm run dev                  # http://127.0.0.1:3000
```

`npm run build` and `npm start` make and serve the production build, and `npm run lint` runs ESLint. Without `rsc-www` running, pages show their empty or offline states.

TypeScript stays on version 6 until `typescript-eslint` supports 7: linting fails on it.

## Project structure

```text
app/
  (main)/            # site pages: home, play, hiscores, clans, news, polls, tradepost,
                     #   map, status, download, roadmap, beta, privacy, account,
                     #   login, register, moderator, admin
  api/               # BFF route handlers — the only endpoints the browser calls
  fonts/             # the pixel font
  layout.tsx         # root layout and global metadata
  globals.css        # Tailwind theme tokens
  robots.ts, sitemap.ts
components/
  layout/ sections/ ui/         # navigation, footer, hero, buttons, skeletons
  players/ news/ tradepost/     # crowns, avatars, article and market pieces
  hiscores/ clans/ polls/ beta/ # player profiles, clan badges, polls, the beta tick list
  world-map/                    # the live world maps
  admin/ auth/ roadmap/ account/ play/ shared/ skills/
data/                # items, navigation, skills, game modes, quests, diaries, staff ranks,
                     #   roadmap, news categories, events, beta tests
hooks/               # useAuth, usePlayerPositions, useSiteSettings
lib/                 # API client, types, server fetchers, items, tradepost, clans, polls,
                     #   news format, site settings, utilities
public/              # logos, crowns, item and skill sprites, game-mode badges, map tiles
proxy.ts             # Markdown answers for AI agents
types/               # ambient type declarations
```

## HTTP API

All routes below are served by rsc-web under its own origin; nearly all of them proxy `rsc-www` server-side.

### Public data

| Route | Description |
| --- | --- |
| `GET /api/status` | Live server status: players online, registered accounts, data-server reachability. |
| `GET /api/config` | Server name, browser client URL and the skill list. |
| `GET /api/worlds` | Live world list (CORS-open for the game client's world switcher). |
| `GET /api/players?world=N` | Live player positions for the world maps. |
| `GET /api/news`, `GET /api/news/image`, `GET /api/news/items` | News listings and articles, article images, and the items the news editor can place. |
| `GET /api/ticker` | The lines of the ticker above every page. |
| `GET /api/hiscores`, `GET /api/hiscores/player`, `GET /api/hiscores/profile` | Ranking tables, per-player ranks and the full player profile. |
| `GET /api/clans`, `GET /api/clans/detail`, `GET /api/clans/hiscores` | Clan directory, one clan and the clan ranking. |
| `GET /api/tradepost?world=N`, `GET /api/tradepost/[id]` | Market data enriched with item names and icons. |
| `GET /api/settings` | Public site settings, such as the login theme and logo (CORS-open). |
| `GET /api/guides/image?name=...` | Uploaded wiki-article images. |

### Accounts and sessions

| Route | Description |
| --- | --- |
| `POST /api/register` | Create a standard or Ironman account. |
| `POST /api/login`, `POST /api/logout` | Start and end a session (HTTP cookie). |
| `GET /api/session` | The current session — `{ username, rank }`, with a `null` username when logged out. |
| `GET /api/account`, `POST /api/account/password` | The player's account and characters, and a password change. |
| `GET /api/discord`, `GET /api/discord/link`, `GET /api/discord/callback`, `POST /api/discord/unlink` | Discord link status, and linking and unlinking. |
| `GET`, `POST /api/beta/ticks` | The shared beta tick list. |

### Administration

| Route | Description |
| --- | --- |
| `/api/admin/*` | Staff tools: abuse reports (list, detail, screenshots, resolve), trades, player history, moderator activity, the command log, beta testers, events, polls, news management, guide management and site settings. Staff rank required; re-checked by `rsc-www` on every request. |

## Deployment

The production site runs on Vercel and is redeployed on every push to this repository. The API (`rsc-www`), the wiki, the game client files, the launcher releases and the game worlds are hosted separately, so a website deploy never touches them. Production variables are `RSC_WWW_API_URL`, `RSC_WWW_PROXY_SECRET`, `NEXT_PUBLIC_SITE_URL` and `RSC_WIKI_URL`.

For the full walkthrough, see the stack's `documentation/operations/PRODUCTION_HOSTING.md`.

## Related repositories

This repository is one component of the Relics of Return stack, developed together with `rsc-client` (browser game client), `rsc-server` (game server), `rsc-data-server` (account and world persistence), `rsc-data` (shared game data), `rsc-www` (the website's API), `rsc-wiki` (the data-driven wiki), `rsc-manager` (service manager and dashboard), `rsc-editor` (the world and model editors) and the Tauri-based desktop launcher. The GitHub organisation is at <https://github.com/Relics-of-Return>.

## Credits and license

- **[2003Scape](https://github.com/2003scape)**: the client, server and data projects this is built on.
- **[OSRS World](https://osrs.world/)**: the world map editor's interface (now in `rsc-editor`) is based on theirs.

## License

Released under the AGPL-3.0-or-later licence, matching the 2003Scape stack this project builds on.

RuneScape and RuneScape Classic are registered trademarks of Jagex Limited. Relics of Return is an independent, non-commercial preservation project and is not endorsed by, sponsored by or affiliated with Jagex Ltd.
