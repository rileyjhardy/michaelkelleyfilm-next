<script lang="ts">
  import { PortableText } from '@portabletext/svelte'
  import client from '../sanity-client'
  import { vimeoLinks } from '../utils'

  let { slug }: { slug?: string } = $props()
  const loadVideo = () => slug ? client.getProject(slug) : client.getGlobalConfig()
  let video = $derived(loadVideo())
  let copyStatus = $state('')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      copyStatus = 'Link copied'
    } catch {
      copyStatus = 'Copy the address from your browser'
    }
  }
</script>

{#await video}
  <p role="status">Loading video…</p>
{:then data}
  {@const links = vimeoLinks(slug ? data?.url : data?.vimeoReel)}
  {#if links}
    <div class="player" class:project={slug}>
      <iframe
        title={slug ? data.name : 'Full Reel'}
        src={links.player}
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen
      ></iframe>
      <div class="details">
        {#if slug}
          <h2>{data.name}</h2>
          {#if data.description}
            <PortableText value={data.description} />
          {/if}
        {/if}
        <div class="actions">
          <a href={links.watch} target="_blank" rel="noopener noreferrer">Watch on Vimeo ↗</a>
          {#if slug}
            <button onclick={copyLink} aria-live="polite">{copyStatus || 'Copy link'}</button>
          {/if}
        </div>
      </div>
    </div>
  {:else}
    <p role="alert">This video is unavailable.</p>
  {/if}
{:catch}
  <p role="alert">Video couldn’t load. <button onclick={() => video = loadVideo()}>Try again</button></p>
{/await}

<style>
  .player {
    width: min(100%, 56rem);
  }
  iframe {
    display: block;
    width: 100%;
    aspect-ratio: 16/9;
    max-height: calc(100dvh - 11rem);
    min-height: 10rem;
  }
  .details {
    color: #ccc;
  }
  h2 {
    color: white;
    font-size: 1.3rem;
    margin: 1.5rem 0 1rem;
  }
  .actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    flex-wrap: wrap;
    margin-top: 1rem;
  }
  button {
    background: none;
    border: 1px solid #aaa;
    color: white;
    padding: .5rem 1rem;
  }
  @media (min-width: 992px) {
    .project {
      display: grid;
      grid-template-columns: 3fr 2fr;
      align-items: center;
      gap: 3rem;
      width: min(100%, 90rem);
      .actions { justify-content: start; }
      h2 { margin-top: 0; }
    }
  }
</style>
