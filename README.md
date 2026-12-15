# R. / Memoirs — V35 PWA package

## Included structure

```text
index.html
manifest.webmanifest
sw.js
pwa.js
pwa.css
offline.html
icons/
  icon-192.png
  icon-512.png
  icon-maskable-512.png
  apple-touch-icon.png
stories/
  kita-yang-tidak-pernah-sampai/
    index.html
```

## What changed in V35

- Added installable PWA manifest and app icons.
- Added "Pasang aplikasi" button and installation instructions for iOS, Android, and desktop browsers.
- Added service worker and offline fallback page.
- The catalogue and app shell are precached.
- A story page is cached locally after it is first opened successfully while online.
- The full 31 MB story is not downloaded during installation; it is cached only when opened.
- Spotify iframes are external services and still require internet. Spotify playback access remains controlled by Spotify.

## Publish to the existing GitHub Pages repository

1. Back up your current repository.
2. Extract this ZIP.
3. Copy every item from this package into the root of your existing repository, preserving the folder structure.
4. Replace the current `index.html`, and replace `stories/kita-yang-tidak-pernah-sampai/index.html`.
5. Commit and push using GitHub Desktop.
6. Keep GitHub Pages configured to `main` and `/(root)`.

## Public URLs

Catalogue:
`https://muhamadraihantaqwa.github.io/kita-yang-tidak-pernah-sampai/`

Story:
`https://muhamadraihantaqwa.github.io/kita-yang-tidak-pernah-sampai/stories/kita-yang-tidak-pernah-sampai/`

## Install on mobile

### Android / Chrome
Open the catalogue, tap "Pasang aplikasi", then use Chrome's Install app / Add to Home screen option.

### iPhone / iPad
Open the catalogue in Safari, tap Share, select Add to Home Screen, and confirm. iOS does not expose Chrome's `beforeinstallprompt` event, so the site shows manual installation instructions.

## Offline behavior

- Open the catalogue while online to cache the library shell.
- Open each story at least once while online and let it finish loading.
- That story's HTML is then stored in the browser cache for later offline reading.
- Spotify embeds will not play offline.
- Browser storage may be cleared by the user or operating system; offline availability is not permanent backup.

## Maintenance
Increment the cache version in `sw.js` when publishing a new release so older shell caches can be replaced.


## V35 reader refinements

- Added a visible "Kembali ke rak" link in the reader header.
- In browser fullscreen and focus mode, story photographs use `object-fit: contain` so the full photo remains visible.
- The normal reader retains the saved photo framing; only fullscreen/focus mode changes to contain.
- Service worker cache version was bumped to V35 so the updated reader can replace the old cached shell.
