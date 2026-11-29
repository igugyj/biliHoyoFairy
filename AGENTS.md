# AGENTS.md

`biliHoyoFairy` is a TypeScript Tampermonkey userscript that filters Bilibili feeds. `src/main.ts` is bundled by esbuild into `dist/main.js`. Build artifacts are not committed; tags publish `main.js` to the `release` branch.

## Commands

- `npm ci` — install dev dependencies (CI uses Node 20).
- `npm run build` — build `dist/main.js`. Do not commit the result.
- `npm run dev` — watch rebuild.
- `npm run check:no-emoji` — fail on emoji in tracked text.
- `npm run typecheck` / `npm run lint` / `npm test` — CI checks.
- `npm run check:version` — ensure `src/meta.js`, `package.json`, and the `package-lock.json` root version match; also checks the tag when present.
- `npm run version -- x.y.z` — bump all version sources (release PR only).
- `npx vitest run tests/net.test.ts` — one test file; append `-t "substring"` for one test; `npm run test:watch` for watch mode.
- Required CI check is `CI / verify` from `.github/workflows/ci.yml` calling reusable `verify.yml`.

## Architecture

- Read `docs/ARCHITECTURE.md` first — module map, dependency direction, injection seams, and extension cookbook.
- Primary filtering is network interception in `src/net.ts` at `document-start`; `src/dom.ts` + `src/scanner.ts` are the thin DOM fallback for SSR and API-backed dimensions, and `src/comments.ts` handles comments separately. Network and DOM feed filtering both use `src/match/engine.ts`; do not add a second matching path.
- Add local dimensions to `SYNC_DIMS` and network-backed ones to `API_DIMS` in `match/engine.ts`. Network-backed dimensions must be default-off, cached, and rate-limited via `api.ts`. Add feed endpoints to `FEED_HOOKS` in `net.ts` plus a sanitized fixture in `tests/fixtures/`.
- Respect the one-way layers: low-level modules never import UI. Use the seams (`events.ts`, `ui/hooks.ts`, `setStatsListener`, etc.) and wire them in `main.ts`, which is assembly only.
- All Bilibili DOM selectors live in `src/selectors.ts`; never inline them. Try prioritized selector lists in order — `querySelector('a, b')` / `closest('a, b')` use document order / nearest ancestor, not list priority. `CELL_CONTAINERS` is outer-to-inner for this reason.
- Hide via `hide.ts` `hideEl` (it archives the original inline `display` for restore). Shadow roots are registered in `shadow.ts` and observed individually — mutations inside them do not bubble to `document`. For events crossing shadow roots, use `composedPath()`; `event.target` is retargeted to the host.
- Rule-list mutations go through `rules.ts`; it batches save and emits the rules-changed event so the page rescans. Mutating rule arrays in `CONFIG.block.*` directly leaves the compiled matcher stale.
- Config: add fields to both `AppConfig` and `DEFAULT_CONFIG` in `config.ts`. Old saves auto-merge; pure additions need no migration or `SCHEMA_VERSION` bump. Bump `SCHEMA_VERSION` and add a `MIGRATIONS` step only when old values must be rewritten. High-frequency background data (`blockedCount`, `ruleStats`, `uidNames`) belongs in `STATS_FIELDS` (stored under `bfb_stats_v1`). `deepMerge` must preserve object/array identity — panel controls hold references.
- Panel: add a section under `src/ui/panel/sections/` exporting `{ tab, render(host, ctx) }` and register it in `SECTIONS` in `ui/panel/index.ts` (array order = display order). `tab` must be one of `PANEL_GROUPS`: `base`, `filter`, `comment`, `allow`, `lists`, `tools`, `about`. Sections may import `ctx.ts` and lower layers only, never `index.ts` or another section. Panel styling lives in `ui/panel.styles.ts`; icons are inline SVG in `ui/icons.ts`.
- The right-click card/UP menu was removed. Hover quick actions remain in `ui/menu/`. Do not reintroduce `contextmenu` listeners or `rightClickBlock`.

## Testing

- Vitest runs in Node by default. `tests/setup.ts` stubs `GM_*` and `location`. Test pure logic; for selector/DOM logic use `tests/helpers/dom.ts` (supports tag/class/id/attr, descendant, comma; no pseudo/child/sibling selectors).
- UI shell tests use happy-dom: put `// @vitest-environment happy-dom` at the top of the test file. `tests/panel.test.ts` covers open/close, group navigation, global search, About, and rerender.
- `tests/net.test.ts` is a fixture contract test. When adding a `FEED_HOOK`, add a trimmed, sanitized response sample under `tests/fixtures/`.
- `tests/config-compat.test.ts` locks old config import compatibility; keep `tests/fixtures/config-v0.0.8.json` valid.
- Browser behavior is not automated. Manual release checks: `docs/review/SMOKE-TEST.md`; browser console probes: `docs/review/*-probe.js`.
- `npm test` uses `--passWithNoTests`, so a green run alone does not prove coverage.

## Invariants

- Never hand-edit `dist/main.js`; edit `src/` and rebuild.
- Do not commit build artifacts. `.gitignore` excludes `/dist/`, `/main.js`, and the old root userscript.
- Do not change `STORE_KEY` (`bfb_config_v2`) — it orphans existing users' saved rules.
- Persist config through `saveConfig()`; direct `GM_setValue` bypasses three-way merge, debounce, backups, and cross-tab sync.
- No runtime dependencies, CDN imports, or remote code; the artifact stays one self-contained file.
- Keep `@connect` to the known-domain allowlist in `src/meta.js`; never add `*`.
- Config import must pass through `sanitizeConfigInput`; do not call it from `loadConfig` (its defaults would wipe cached subscriptions and UID names).
- Use `confirmModal`, not native `confirm()`. Account writes need a second confirmation and an undo path; batch block must be stoppable, rate-limited, and back off on risk-control responses.
- New UI surfaces need dark-mode (`prefers-color-scheme: dark`) coverage and WCAG AA text contrast (at least 4.5:1).
- No emoji in tracked text. Use text or inline SVG; tests that need emoji must use Unicode escapes.
- `@ts-nocheck` / `@ts-ignore` are lint errors; `any` is intentionally allowed for arbitrary Bilibili JSON.
- Product docs and code comments are Chinese; comments explain why, not what.

## Versioning and Release

- Normal PRs do not bump versions. Do not run `npm run version` for a feature or fix.
- A release PR runs `npm run version -- x.y.z`, updates `CHANGELOG.md`, and merges. Then push tag `vX.Y.Z` from `main`.
- `src/meta.js` is the version source Tampermonkey reads; keep the exact `export const version = 'x.y.z';` line because CI parses it.
- `Release` verifies, builds, publishes `main.js` and a generated `README.md` to the `release` branch with a normal commit, and creates a GitHub Release. The release body is generated from `.github/release-template.md` plus the matching `CHANGELOG.md` section. Never force push.
- Old users do not auto-update to this repository because the namespace and update URL changed. Migration docs must keep the explicit order: export old config, uninstall old script, install new script, import config.

## Docs

- `README.md` — user-facing behavior, install-from-URL, migration summary, rule syntax.
- `CONTRIBUTING.md` — PR checks, local development, release workflow, community rules.
- `docs/ARCHITECTURE.md` — module map, seams, extension cookbook, invariants.
- `docs/UI.md` — panel layout, groups, search, design tokens, accessibility.
- `docs/RELEASE.md` — versioning, tag release, release branch, troubleshooting.
- `docs/MIGRATION.md` — old-to-new migration steps and compatibility notes.
- `docs/ROADMAP.md` — planning only; do not treat it as implemented.
