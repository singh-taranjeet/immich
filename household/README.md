# Household fork of Immich

This is a personal fork of [immich-app/immich](https://github.com/immich-app/immich)
for one household's server. It exists only to build **linux/arm64** images
(for a Raspberry Pi) with a few small household changes on top of an upstream
**stable release**. It is not a general-purpose distribution; use upstream Immich.

## Branches and tags

- `household` (default branch): upstream release tag + household commits on top.
  It is always based on a stable upstream tag (never `main`, never an `-rc`).
  The base tag is recorded in `household/BASE_TAG`.
- Image tags: `vX.Y.Z-hh.N`, where `vX.Y.Z` is the upstream base and `N` counts
  household builds on that base. Pushing such a tag runs
  `.github/workflows/household-build.yml`, which publishes
  `ghcr.io/singh-taranjeet/immich-server:vX.Y.Z-hh.N` and
  `ghcr.io/singh-taranjeet/immich-machine-learning:vX.Y.Z-hh.N` (arm64, ML = CPU).
- Version strings (`server/package.json` etc.) are never changed: the mobile apps
  decide compatibility from them, so the server must report the upstream version.

## Rules

- **No database migrations.** Nothing under `server/src/schema/migrations/` may
  differ from the base tag (`household-guard.yml` enforces this). The database must
  always be able to move to a plain upstream release.
- **Never downgrade.** Only move forward to a newer upstream stable release. Immich
  migrations are one-way; running an older image against a newer database is unsafe.
- Only `household-*` workflows run in this fork; upstream workflows are disabled.

## What the household changes (web app: "Photos")

The web app says **Photos**, not Immich, and looks like the rest of the home apps. The changes are
kept to a few places so an upstream upgrade stays a rebase, not a rewrite.

- `web/src/lib/household/` is all new files: `brand/brand.ts` (the name, colours, source link),
  `brand/Logo.svelte` (the logo; same props as the one from `@immich/ui`), `brand/theme.css`
  (rose-pink accent over the library's indigo) and `BottomTabs.svelte` (the phone's tab bar).
- `household/brand/logo.svg` is the one master drawing. `node household/brand/make-icons.mjs` draws
  every icon in `web/static/` from it (needs `sharp`; the script says how).
- `node household/brand/rebrand-i18n.mjs` turns "Immich" into "Photos" in `i18n/en.json`.
- `node household/brand/check-brand.mjs` fails when a file imports `Logo`/`immichLogo` from
  `@immich/ui`, English text says Immich again, or the icons/manifest are missing
  (run by `household-guard.yml`).
- Patched upstream files (one-line imports unless noted): `AlbumViewer`, `IndividualSharedViewer`,
  `NavigationBar`, `SharedLinkPage`, `OnboardingHello`, `ErrorLayout` (also drops its Discord/docs
  links), `DragAndDropUploadOverlay`, `PurchaseInfo`, `buy/SupporterBadge`, `AuthPageLayout`
  (new backdrop), `UserPageLayout` (room for the tab bar), `app.html` (splash, meta), `app.css`
  (theme import, tab bar height), `static/manifest.json`, `+layout.svelte`/`+layout.ts`/
  `SharedLinkPage`/`SharedLinkErrorPage` (page titles), `ServerAboutModal` (the AGPL source line),
  `BottomInfo`/`UserSettingsList` (no licence panel), `buy/+page.ts` (redirects home),
  `AccountInfoPanel` (no support link), `commands.ts` (no "My Immich" link), onboarding (no
  "Mobile app" step), `handle-error.ts`, `server/Dockerfile` (build links point at this fork).

After a rebase: take upstream's version of `i18n/en.json`, then run `rebrand-i18n.mjs`; for any other
conflict keep upstream's file and redo the one-line change from the list above.

## Security fixes taken early

Two upstream fixes, placed on v3.3.5 because it is not worth a whole upgrade. When the base moves to a release that has
them (3.4.3 and 4.x do), drop this commit in the rebase: `git rebase` says it is already there, or take upstream's side.

- [#34126](https://github.com/immich-app/immich/pull/34126) (v3.4.3): metadata hidden as JSON inside an uploaded file is ignored.
- [#32600](https://github.com/immich-app/immich/pull/32600) (v3.4.0): the sign-in's state cookie is only set for a state the server made.

## Updating to a new upstream release

`household-upstream-watch.yml` opens an issue "Upstream release vX.Y.Z available"
when upstream publishes a newer stable release. Then:

```sh
git fetch upstream --tags
git rebase --onto vNEW vOLD household       # vOLD = contents of household/BASE_TAG
echo vNEW > household/BASE_TAG && git commit -am "household: base on vNEW"
git push --force-with-lease origin household
household/disable-upstream-workflows.sh     # new upstream workflows may have appeared
git tag vNEW-hh.1 && git push origin vNEW-hh.1   # CI builds and pushes the images
```

Read the upstream release notes (especially breaking changes) before deploying.

## Licence

Immich is licensed under the GNU AGPL v3 (see `LICENSE`). This fork is public and
its source, including all household changes, is available here, as the AGPL
requires for software offered over a network.
