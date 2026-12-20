<script lang="ts">
  import { onMount } from 'svelte'
  import { Hamburger } from 'svelte-hamburgers'
  import { camelToKebab, resolveComponent } from './lib/utils'
  import client from './lib/sanity-client'
  import Menu from './lib/components/Menu.svelte'
  import Overlay from './lib/components/Overlay.svelte'
  import Video from './lib/components/Video.svelte'
  import { globalState, syncLocation } from './lib/state.svelte'

  let page = $state(client.getPage('/'))
  const sections = import.meta.glob('./lib/sections/*.svelte')
  onMount(syncLocation)

  function scrollToFragment(section: HTMLElement) {
    if (location.hash !== '#' + section.id) return

    // The browser tries to follow the fragment before the CMS sections exist.
    // Wait for the content above the target to occupy its space.
    const container = section.parentElement!
    const observer = new MutationObserver(() => {
      if (container.querySelector('section:empty, [role="status"]')) return
      observer.disconnect()
      if (location.hash === '#' + section.id) section.scrollIntoView({ behavior: 'instant' })
    })
    observer.observe(container, { childList: true, subtree: true })
    return { destroy: () => observer.disconnect() }
  }
</script>

<svelte:window onpopstate={syncLocation} />

<main>
  <Hamburger title="Menu" bind:open={
    () => globalState.overlay === 'menu',
    (open) => globalState.overlay = open ? 'menu' : null
  } />

  {#if globalState.overlay === 'menu'}
    <Overlay label="menu">
      <Menu />
    </Overlay>
  {:else if globalState.overlay}
    {@const slug = globalState.overlay === 'reel' ? undefined : globalState.overlay.slug}
    <Overlay label={slug ? 'film' : 'reel'}>
      <Video {slug} />
    </Overlay>
  {/if}

  <div class="container">
    {#await page then data}
      {#each data.sections as section}
        <section id={camelToKebab(section._type)} tabindex="-1" use:scrollToFragment>
          <svelte:boundary>
            {#await resolveComponent(section._type, sections) then Component}
              {#if Component}
                <Component {...section} />
              {:else}
                <p role="alert">This section is unavailable.</p>
              {/if}
            {/await}
            {#snippet failed(error, reset)}
              <p role="alert">This section couldn’t load. <button onclick={reset}>Try again</button></p>
            {/snippet}
          </svelte:boundary>
        </section>
      {/each}
    {:catch}
      <h1>Michael Kelley</h1>
      <p role="alert">The portfolio couldn’t load. <button onclick={() => page = client.getPage('/')}>Try again</button></p>
    {/await}
  </div>
</main>

<style>
  :global(#section-video-hero) {
    min-height: calc(100svh + 60px);
  }
</style>
