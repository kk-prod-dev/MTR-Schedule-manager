# Сборка, релиз и обновления

Команды локальной разработки в [AGENTS.md](../../AGENTS.md). Основные точки — `package.json` (версия, electron-builder), `.github/workflows/build.yml` (матрица и публикация), `pending-changelog.json`, `electron/main.js` (`readBetaUpdatesPref`, `autoUpdater`) и `build/installer.nsh`. `.github/workflows/download-page.yml` и `docs/download/` относятся к странице загрузки. Состояние выпуска и ссылки на протокол в [CURRENT.md](../CURRENT.md).

### Beta (pre-release) updates

- `settings.betaUpdates` (default false) → `autoUpdater.allowPrerelease` in electron/main.js. Read from `prefs.json` (`readBetaUpdatesPref`) at startup and flipped live via the `set-beta-updates` IPC channel, so no restart is needed
- A persisted setting needs both save paths (`savePrefsToServer`, `buildPrefsPayload`) and read-back (`loadPrefsFromServer`). Missing the last one silently reverts the setting on every launch even though prefs.json has it — that was the beta-toggle "doesn't persist" bug (fixed in 1.2.0-beta.2)
- The toggle is wired BEFORE `initSettingsUI`'s early `return` — that return only guards the notification block, and putting the toggle after it would silently kill the switch

## Release process

1. Update `version` in `package.json` and both root entries in `package-lock.json`
2. Update `pending-changelog.json` with translations for all 7 languages (ru/en/de/fr/pl/pt/cs)
3. Commit + push to `main`, then push tag `vX.X.X` — CI (`.github/workflows/build.yml`) builds Windows/macOS/Linux and attaches them to the GitHub Release automatically (release is created as draft — publish manually)
4. `stageReleaseNotes` in `electron/main.js` stages the bundled notes for the exact version when an existing profile changes version. The renderer consumes them once through `/api/pending-changelog`. Notes downloaded by the updater are the fallback.

macOS: ONE job on `macos-latest` builds both `--x64 --arm64` (cross-build, the app has no native modules). Separate Intel jobs on `macos-13` never got a runner (queued 24 h, then cancelled — 1.2.0 shipped arm64 only), and two mac jobs would also overwrite each other's `latest-mac.yml` in the release.

Local Windows build still possible: close running Electron app (releases `app.asar` lock), then `npm run build`. macOS/Linux **cannot** be built on Windows — CI only.

### Repo hygiene

- `node_modules/`, `dist/`, `data/` are gitignored and **must stay untracked** — committed node_modules previously broke CI (Windows bin shims without exec bits shadowed real binaries on Linux/mac runners)
- CI runs on every push to `main` (artifacts only) and on `v*` tags (publishes to release)

---
