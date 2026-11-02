<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { Route } from '$lib/route';
  import { sidebarStore } from '$lib/stores/sidebar.svelte';
  import {
    mdiAccountMultipleOutline,
    mdiBookmarkBoxMultipleOutline,
    mdiDotsHorizontal,
    mdiImageMultipleOutline,
    mdiMagnify,
  } from '@mdi/js';
  import { t } from 'svelte-i18n';

  // The phone's bottom bar (below 768 px): the five places people go most, with "More" opening the
  // full menu. The same bar gains a Backup tab inside the native app (household/native.ts).
  interface Tab {
    key: string;
    label: string;
    icon: string;
    href?: string;
    match?: string[];
    onclick?: () => void;
  }

  const tabs: Tab[] = $derived([
    { key: 'photos', label: $t('photos'), icon: mdiImageMultipleOutline, href: Route.photos(), match: ['/photos'] },
    { key: 'search', label: $t('search'), icon: mdiMagnify, href: Route.explore(), match: ['/explore', '/search'] },
    {
      key: 'albums',
      label: $t('albums'),
      icon: mdiBookmarkBoxMultipleOutline,
      href: Route.albums(),
      match: ['/albums'],
    },
    { key: 'people', label: $t('people'), icon: mdiAccountMultipleOutline, href: Route.people(), match: ['/people'] },
    { key: 'more', label: $t('more'), icon: mdiDotsHorizontal, onclick: () => sidebarStore.toggle() },
  ]);

  const isActive = (tab: Tab) => !!tab.match?.some((prefix) => page.url.pathname.startsWith(prefix));
</script>

<nav
  aria-label={$t('menu')}
  class="fixed inset-x-0 bottom-0 z-30 flex border-t border-gray-200/70 bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden dark:border-white/10 dark:bg-black/75"
>
  {#each tabs as tab (tab.key)}
    {@const active = isActive(tab)}
    <button
      type="button"
      class="relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors {active
        ? 'text-primary'
        : 'text-gray-500 dark:text-gray-400'}"
      aria-current={active ? 'page' : undefined}
      onclick={() => (tab.href ? goto(tab.href) : tab.onclick?.())}
    >
      {#if active}
        <span class="absolute top-0 h-0.5 w-8 rounded-full bg-linear-to-r from-[#f472b6] to-[#f97316]"></span>
      {/if}
      <svg viewBox="0 0 24 24" class="size-6" fill="currentColor" aria-hidden="true"><path d={tab.icon} /></svg>
      {tab.label}
    </button>
  {/each}
</nav>
