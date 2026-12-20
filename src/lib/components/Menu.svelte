<script lang="ts">
  import client from '../sanity-client'
  import { closeOverlay } from '../state.svelte'
  import { camelToKebab } from '../utils'

  let menu = $state(client.getMenu())

  function target(item: { title: string, _type: string }) {
    // The existing Contact menu item references the portrait in Sanity.
    return item._type === 'sectionImage' && item.title === 'Contact'
      ? 'section-contact'
      : camelToKebab(item._type)
  }
</script>

<nav>
  {#await menu then data}
    {#each data.items as item}
      <a href={`#${target(item)}`} onclick={closeOverlay}>{item.title}</a>
    {/each}
  {:catch}
    <button onclick={() => menu = client.getMenu()}>Retry menu</button>
  {/await}
</nav>

<style>
  nav {
    text-align: center;
    font-size: clamp(2rem, 6vw, 3rem);
  }
  a {
    display: block;
  }
</style>
