# AGENTS.md

`biliHoyoFairy` is a TypeScript Tampermonkey userscript that filters Bilibili feeds. `src/main.ts` is bundled by esbuild into the committed root artifact `biliHoyoFairy.user.js`, which users install and auto-update from `main`.

## Commands

- `npm ci` — install dev dependencies (CI uses Node 20).
- `npm run build` — rebuild `biliHoyoFairy.user.js`. Run after every `src/` change and commit the rebuilt artifact; CI rebuilds and fails on drift.
- `npm run dev` — watch rebuild.
- `npm run typecheck` / `npm run lint` / `npm test` — CI checks (run in this order before build).
- `npx vitest run tests/net.test.ts` — one test file; append `-t "substring"` for one test; `npm run test:watch` for watch mode.
- `src/meta.js` is the single source of the userscript version. Bump its `version` whenever `src/` changes; keep the exact `export const version = 'x.y.z';` line because CI parses it. The PR-only `version` job enforces this; `package.json` version is not what Tampermonkey reads.
- Merging to `main` publishes to all users: `@updateURL` points at `main`'s raw artifact.

## Architecture

- Read `docs/ARCHITECTURE.md` first — it has the authoritative module map, L0→L9 dependency layers, injection seams, and extension cookbook.
- Primary filtering is network interception in `src/net.ts` at `document-start`; `src/dom.ts` + `src/scanner.ts` are the thin DOM fallback for SSR and API-backed dimensions, and `src/comments.ts` handles comments separately. Network and DOM feed filtering both use `src/match/engine.ts`; do not add a second matching path.
- Add local dimensions to `SYNC_DIMS` and network-backed ones to `API_DIMS` in `match/engine.ts`. Network-backed dimensions must be default-off, cached, and rate-limited via `api.ts`. Add feed endpoints to `FEED_HOOKS` in `net.ts` plus a sanitized fixture in `tests/fixtures/`.
- Respect the one-way layers: low-level modules never import UI. Use the seams (`events.ts`, `ui/hooks.ts`, `setStatsListener`, etc.) and wire them in `main.ts`, which is assembly only.
- All Bilibili DOM selectors live in `src/selectors.ts`; never inline them. Try prioritized selector lists in order — `querySelector('a, b')`/`closest('a, b')` use document order/nearest ancestor, not list priority. `CELL_CONTAINERS` is outer→inner for this reason.
- Hide via `hide.ts` `hideEl` (it archives the original inline `display` for restore). Shadow roots are registered in `shadow.ts` and observed individually — mutations inside them do not bubble to `document`. For events crossing shadow roots, use `composedPath()`; `event.target` is retargeted to the host.
- Rule-list mutations go through `rules.ts`; it batches save + emits the rules-changed event (`events.emitRulesChanged`) so the page rescans. Mutating rule arrays in `CONFIG.block.*` directly leaves the compiled matcher stale.
- Config: add fields to both `AppConfig` and `DEFAULT_CONFIG` in `config.ts`. Old saves auto-merge; pure additions need no migration or `SCHEMA_VERSION` bump. Bump `SCHEMA_VERSION` and add a `MIGRATIONS` step only when old values must be rewritten. High-frequency background data (`blockedCount`, `ruleStats`, `uidNames`) belongs in `STATS_FIELDS` (stored under `bfb_stats_v1`). `deepMerge` must preserve object/array identity — panel controls hold references.
- Panel: add a section under `src/ui/panel/sections/` exporting `{ tab, render(host, ctx) }` and register it in `SECTIONS` in `ui/panel/index.ts` (array order = display order). Sections may import `ctx.ts` and lower layers only, never `index.ts` or another section.

## Testing

- Vitest runs in Node, not a browser; there is no jsdom. `tests/setup.ts` stubs `GM_*` and `location`. Test pure logic; for selector/DOM logic use `tests/helpers/dom.ts` (supports tag/class/id/attr, descendant, comma; no pseudo/child/sibling selectors).
- `tests/net.test.ts` is a fixture contract test. When adding a `FEED_HOOK`, add a trimmed, sanitized response sample under `tests/fixtures/`.
- UI/browser behavior is not automated. Manual release checks: `docs/review/SMOKE-TEST.md`; browser console probes: `docs/review/*-probe.js`.
- `npm test` uses `--passWithNoTests`, so a green run alone does not prove coverage.

## Invariants

- Never hand-edit `biliHoyoFairy.user.js`; edit `src/` and rebuild.
- Do not change `STORE_KEY` (`bfb_config_v2`) — it orphans existing users' saved rules.
- Persist config through `saveConfig()`; direct `GM_setValue` bypasses three-way merge, debounce, backups, and cross-tab sync.
- No runtime dependencies, CDN imports, or remote code; the artifact stays one self-contained file.
- Keep `@connect` to the known-domain allowlist in `src/meta.js`; never add `*`.
- Config import must pass through `sanitizeConfigInput`; do not call it from `loadConfig` (its defaults would wipe cached subscriptions and UID names).
- Use `confirmModal`, not native `confirm()`. Account writes need a second confirmation and an undo path; batch block must be stoppable, rate-limited, and back off on risk-control responses.
- New UI surfaces need dark-mode (`prefers-color-scheme: dark`) coverage and WCAG AA text contrast (≥4.5:1).
- `@ts-nocheck`/`@ts-ignore` are lint errors; `any` is intentionally allowed for arbitrary Bilibili JSON.
- Product docs and code comments are Chinese; comments explain *why*, not *what*.

## Docs

- `README.md` — user-facing behavior and rule syntax.
- `CONTRIBUTING.md` — PR/release workflow.
- `docs/ROADMAP.md` — planning only; do not treat it as implemented.
