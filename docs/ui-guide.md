# UI Guide

## Color Palette

| Name | CSS Variable | Hex | Usage |
|------|-------------|-----|-------|
| Monarch Blue | `--color-primary` | `#4f8ef7` | Primary actions, links, active states |
| Shadow Purple | `--color-secondary` | `#8b5cf6` | Secondary actions, rank badges |
| Gate Red | `--color-danger` | `#ef4444` | Danger, failed gates, red gate type |
| Cleared Green | `--color-success` | `#22c55e` | Success states, cleared gates |
| Mana Gold | `--color-warning` | `--color-warning` | S-rank badges, special items |
| Dark Abyss | `--color-bg-primary` | `#0a0a0f` | Main background (dark theme) |
| Shadow Dark | `--color-bg-secondary` | `#12121a` | Cards, panels |
| Panel Dark | `--color-bg-tertiary` | `#1a1a2e` | Elevated cards, modals |
| Light Surface | `--color-bg-primary` | `#f8f9fa` | Main background (light theme) |
| Text Primary | `--color-text-primary` | `#e2e8f0` | Body text (dark) / `#1a1a2e` (light) |
| Text Muted | `--color-text-muted` | `#64748b` | Labels, subtitles |
| Border | `--color-border` | `#1e293b` | Card borders, dividers |

---

## Theme System

The app supports **dark** (default) and **light** themes via a `data-theme` attribute on `<body>`:

```html
<!-- Dark theme (default) -->
<body data-theme="dark">

<!-- Light theme -->
<body data-theme="light">
```

All colors are defined as CSS custom properties in `:root` with `[data-theme="light"]` overrides. Toggle is persisted in `localStorage` under the key `shadow-monarch-theme`.

---

## Pages

### Dashboard (`/`)

System-wide statistics overview.

| Component | Description |
|-----------|-------------|
| `StatCard` | Animated counter card showing totals (hunters, gates, guilds, shadows) |
| `RankDistributionChart` | Bar chart showing hunter distribution by rank |
| `RecentActivity` | Feed of latest gate clears and rank-ups |
| `SystemStatus` | Active gate count with threat level indicator |

### Hunters (`/hunters`)

Full hunter registry with search and filter.

| Component | Description |
|-----------|-------------|
| `HunterTable` | Sortable table with rank badges and class icons |
| `HunterModal` | Create/edit form with rank and class selectors |
| `RankBadge` | Colored pill showing rank (E=gray → National=gold) |
| `ClassIcon` | react-icons icon per hunter class |
| `RankUpButton` | Triggers rank-up with `rank-up-flash` animation |

### Gates (`/gates`)

Gate management with assignment controls.

| Component | Description |
|-----------|-------------|
| `GateCard` | Card per gate showing type, rank, assigned hunters |
| `GateStatusBadge` | Active (blue pulse) / Cleared (green) / Failed (red) |
| `AssignHunterModal` | Dropdown of available hunters for assignment |
| `GateTypeIcon` | Different icon per gate type (Normal/Red/DungeonBreak) |
| `ClearGateButton` | One-click clear with `gate-clear-burst` animation |

### Guilds (`/guilds`)

Guild directory and leaderboard.

| Component | Description |
|-----------|-------------|
| `GuildCard` | Card with name, master, member count, power score |
| `Leaderboard` | Ranked table sorted by power score |
| `MemberList` | Expandable list of guild members with ranks |
| `GuildModal` | Create/edit guild form |

### Shadow Army (`/shadow-army`)

Shadow soldier roster with extraction interface.

| Component | Description |
|-----------|-------------|
| `ShadowCard` | Dark card with soldier rank, power level, and origin |
| `ShadowRankBadge` | Tier badge (Normal/Elite/Knight/Commander/Grand Marshal) |
| `ExtractModal` | Form to extract a shadow from a defeated creature |
| `PowerMeter` | Animated power level bar |
| `FogOverlay` | Ambient fog-drift animation on army page background |

### 404 Not Found (`*`)

Solo Leveling-themed error page with "Return to the System" button.

---

## Animation Catalog

| Name | CSS Class | Description | Used On |
|------|-----------|-------------|---------|
| Pulse | `.anim-pulse` | Rhythmic scale pulse for live states | Active gate badges |
| Glow | `.anim-glow` | Blue/purple box-shadow oscillation | Primary cards, rank badges |
| Shimmer | `.anim-shimmer` | Diagonal light sweep on hover | Stat cards, buttons |
| Float Bob | `.anim-float-bob` | Gentle vertical drift | Shadow soldier cards |
| Fade In | `.anim-fade-in` | Opacity 0→1 on mount | Page transitions, modals |
| Slide Up | `.anim-slide-up` | translateY(20px)→0 on mount | Card lists, table rows |
| Rank Up Flash | `.anim-rank-up-flash` | Gold flash + scale burst on rank-up | Hunter rank-up event |
| Gate Clear Burst | `.anim-gate-clear` | Radial particle burst on gate clear | Gate cleared event |
| Shadow Extract | `.anim-shadow-extract` | Dark shimmer + purple glow | Shadow extraction modal |
| Fog Drift | `.anim-fog-drift` | Slow horizontal fog layer scroll | Shadow Army page background |

---

## Responsive Breakpoints

Bootstrap 5 defaults are used:

| Breakpoint | Min Width | Target |
|-----------|-----------|--------|
| xs | < 576px | Mobile portrait |
| sm | ≥ 576px | Mobile landscape |
| md | ≥ 768px | Tablet |
| lg | ≥ 992px | Desktop |
| xl | ≥ 1200px | Wide desktop |
| xxl | ≥ 1400px | Ultra-wide |

---

## Toast Notifications

System notifications use Bootstrap's Toast component with the format:

```
[System] Gate cleared successfully
[System] Hunter ranked up to S-Rank
[System] Error: Hunter not found
```

| Type | Style | When Used |
|------|-------|-----------|
| Success | Green border + checkmark icon | Successful mutations |
| Error | Red border + X icon | API errors |
| Info | Blue border + info icon | Informational events |
