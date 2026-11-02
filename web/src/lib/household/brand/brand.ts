// The household's own name and colours. Everything that says "Photos" instead of Immich reads from
// here (or from Logo.svelte next to it). See household/README.md for the list of patched files.
export const brand = {
  /** What the web app calls itself: the page title, the sign-in screen, the sidebar. */
  name: 'Photos',
  /** What the phone's home screen calls the app. */
  appName: 'Home Photos',
  /** The Hub's Photos colours (portal/lib/tones.ts): pink to orange. */
  from: '#f472b6',
  to: '#f97316',
  /** Where the source lives (the AGPL asks us to say where). */
  sourceUrl: 'https://github.com/singh-taranjeet/immich',
} as const;
