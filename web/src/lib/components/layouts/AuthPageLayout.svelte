<script lang="ts">
  import { Card, CardBody, CardHeader, Heading, VStack } from '@immich/ui';
  import Logo from '$lib/household/brand/Logo.svelte';
  import type { Snippet } from 'svelte';
  interface Props {
    title?: string;
    children?: Snippet;
    withHeader?: boolean;
    withBackdrop?: boolean;
  }

  let { title, children, withHeader = true, withBackdrop = true }: Props = $props();
</script>

<section class="relative isolate flex min-h-dvh min-w-dvw items-center justify-center">
  {#if withBackdrop}
    <!-- Photos' own backdrop: two soft pools of the brand colours, no picture -->
    <div class="absolute -z-10 size-full overflow-hidden bg-gray-50 dark:bg-immich-dark-bg" aria-hidden="true">
      <div
        class="absolute -inset-s-1/4 -top-1/4 size-3/4 rounded-full bg-[#f472b6]/30 blur-[120px] dark:bg-[#f472b6]/20"
      ></div>
      <div
        class="absolute -inset-e-1/4 -bottom-1/4 size-3/4 rounded-full bg-[#f97316]/30 blur-[120px] dark:bg-[#f97316]/20"
      ></div>
    </div>
  {/if}

  <Card color="secondary" class="m-2 w-full max-w-xl rounded-3xl border shadow-xl backdrop-blur-sm">
    {#if withHeader}
      <CardHeader class="mt-6">
        <VStack>
          <Logo variant="icon" size="giant" />
          <Heading size="large" class="font-semibold" color="primary" tag="h1">{title}</Heading>
        </VStack>
      </CardHeader>
    {/if}

    <CardBody class="p-8">
      {@render children?.()}
    </CardBody>
  </Card>
</section>
