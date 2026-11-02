<script lang="ts">
  import { brand } from './brand';

  // Replaces the logo from @immich/ui with the same props, so the places that show it only change
  // their import. `icon` is the badge alone; `inline` and `stacked` add the name next to / below it.
  type Size = 'tiny' | 'small' | 'medium' | 'large' | 'giant' | 'landing';
  type Variant = 'stacked' | 'inline' | 'logo' | 'icon' | 'stacked-futo';
  type Props = { size?: Size; variant?: Variant; class?: string };

  const { variant = 'logo', size = 'medium', class: className = '' }: Props = $props();

  const height: Record<Size, string> = {
    tiny: 'h-8',
    small: 'h-10',
    medium: 'h-12',
    large: 'h-16',
    giant: 'h-24',
    landing: 'h-64',
  };
  const text: Record<Size, string> = {
    tiny: 'text-xl',
    small: 'text-2xl',
    medium: 'text-[1.7rem]',
    large: 'text-4xl',
    giant: 'text-6xl',
    landing: 'text-8xl',
  };
  const withName = $derived(['inline', 'stacked', 'stacked-futo'].includes(variant));
  const stacked = $derived(['stacked', 'stacked-futo'].includes(variant));
</script>

<span
  class="inline-flex items-center select-none {stacked ? 'flex-col gap-3' : 'gap-3'} {withName
    ? ''
    : height[size]} {className}"
  role="img"
  aria-label={brand.name}
>
  <svg
    viewBox="0 0 64 64"
    class="{withName ? height[size] : 'h-full'} aspect-square shrink-0 drop-shadow-sm"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="hp-g" x1="6" y1="0" x2="58" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color={brand.from} />
        <stop offset="1" stop-color={brand.to} />
      </linearGradient>
      <clipPath id="hp-c"><rect width="64" height="64" rx="18" /></clipPath>
    </defs>
    <rect width="64" height="64" rx="18" fill="url(#hp-g)" />
    <g clip-path="url(#hp-c)">
      <circle cx="43" cy="21" r="7.5" fill="#fff" fill-opacity=".95" />
      <path d="M-4 56 L18 27.5 Q22.5 22 27 27.5 L52 58 V72 H-4Z" fill="#fff" fill-opacity=".55" />
      <path d="M18 72 L40 38.5 Q44.5 33 49 38.5 L72 64 V72Z" fill="#fff" fill-opacity=".93" />
    </g>
  </svg>
  {#if withName}
    <span class="font-semibold tracking-tight text-gray-900 dark:text-white {text[size]}">{brand.name}</span>
  {/if}
</span>
