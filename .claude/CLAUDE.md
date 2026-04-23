# CLAUDE.md
Project instructions for Claude Code. Read at the start of every session.

## 🚀 Dev Commands
```bash
npm run dev         # Start Vite dev server
npm run build       # Production build
npm run preview     # Preview production build locally
npm run lint        # ESLint
```

## 🛠 Tech Stack
| Layer | Tool |
|---|---|
| Framework | React 18+ with Vite (JavaScript — no TypeScript) |
| Styling | Tailwind CSS v3 + Framer Motion for animations |
| State | Zustand (client/global state only — no server data) |
| Routing | React Router v6 |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP | Axios via src/services/ — never fetch directly in components |

## 🎨 Design
- Refer to the frontend design skill

## 📁 Directory Structure
src/
├── components/ui/        # Atomic: Button, Input, Modal, Card, Badge, Spinner
├── features/
│   ├── clients/          # Dashboard, client card, client store
│   ├── profile/          # Client profile, KPIs, chart, personas
│   ├── audience/         # Audience page, engager cards
│   ├── generate/         # Generate post modal, post cards
│   └── jobs/             # Polling logic, job store
├── services/
│   ├── airtable.js       # All Airtable API calls
│   └── n8n.js            # All n8n webhook calls
├── utils/
│   └── polling.js        # Poll Airtable Jobs table by jobID
├── hooks/
│   └── usePolling.js     # Reusable polling hook
└── pages/
├── DashboardPage.jsx
├── AddClientPage.jsx
├── ClientProfilePage.jsx
└── AudiencePage.jsx

## 🌐 Environment Variables
Stored in `.env` — never hardcode:
REACT_APP_AIRTABLE_BASE_ID=
REACT_APP_AIRTABLE_API_KEY=
REACT_APP_N8N_SCRAPE_WEBHOOK=
REACT_APP_N8N_UPDATE_WEBHOOK=
REACT_APP_N8N_GENERATE_WEBHOOK=

## ⚙️ Code Standards
- ES modules only — never `require()`
- Functional components only — no class components
- Named exports: `export function UserCard() {}`
- Tailwind utility classes only — no `style={{}}` unless unavoidable
- One Zustand slice per feature in `features/[name]/store.js`
- Always use selectors: `const user = useStore((s) => s.user)` ✅
- `const` over `let` — never `var`
- No `console.log` in committed code

## 🚫 Hard Rules
- NEVER commit `.env` files or API keys
- NEVER suggest TypeScript — this project is intentionally JS
- NEVER call APIs directly from components — go through `src/services/`
- NEVER use Redux or Context API — Zustand only
- NEVER import from inside another feature's folder — only via `index.js`

## 🤖 Agent Instructions
- Multi-file changes: use Plan Mode first, get approval, then implement
- After implementing: run `npm run lint` and fix all warnings
- Build one page at a time, confirm it works before moving to the next
- Use placeholder/mock data for any page that isn't wired up yet