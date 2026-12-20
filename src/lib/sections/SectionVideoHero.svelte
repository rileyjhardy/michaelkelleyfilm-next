<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import client from '../sanity-client'
  import { globalState } from '../state.svelte'

  const { _id } = $props()
  const section = $derived(client.getSectionVideoHero(_id))

  // Only use local derivatives while Sanity still serves the matching original.
  const source = 'aec9e9649aba21bb8af6b45121162a3a539b9536.mp4'
  let paused = $state(false)
  let video = $state<HTMLVideoElement>()

  $effect(() => {
    if (!video) return
    if (paused || globalState.overlay) video.pause()
    else video.play().catch(() => {
      if (!globalState.overlay) paused = true
    })
  })
</script>

{#await section then data}
  {@const hasPreview = data.videoUrl?.endsWith(source)}
  <div class="hero">
    {#if prefersReducedMotion.current}
      {#if hasPreview}
        <img class="background" src="/hero-poster.jpg" alt="" />
      {/if}
    {:else}
      <video
        class="background"
        bind:this={video}
        poster={hasPreview ? '/hero-poster.jpg' : undefined}
        loop muted playsinline
      >
        {#if hasPreview}
          <source media="(max-width: 960px), (pointer: coarse)" src="/hero-mobile.mp4" type="video/mp4" />
        {/if}
        <source src={data.videoUrl} />
      </video>
      <button class="pause" onclick={() => paused = !paused}
        aria-label={paused ? 'Play background video' : 'Pause background video'}>
        {paused ? '▶' : 'Ⅱ'}
      </button>
    {/if}
    {#if data.foregroundImageUrl}
      <img class="logo" src={data.foregroundImageUrl} alt="Michael Kelley Film" />
    {:else}
      <div>
        <h1>Michael<br>Kelley</h1>
        <h2>Director / Cinematographer</h2>
      </div>
    {/if}
    <button class="play-button" aria-label="Play reel" onclick={() => globalState.overlay = 'reel'}>
      <svg width="40" viewBox="0 0 52 60" aria-hidden="true">
        <path d="M2 3v54l48-27z" stroke="white" stroke-width="3" />
      </svg>
    </button>
  </div>
{/await}

<style>
  .hero {
    position: relative;
    left: 50%;
    transform: translateX(-50%);
    width: 100vw;
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(.75rem, 5svh, 3rem);
    padding: 4rem 1rem;
    text-align: center;
    text-shadow: 0 2px 12px #0008;
  }

  .background {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
    opacity: .8;
  }

  .logo { width: min(500px, 90%); }

  h1 {
    font-size: min(16vw, 15svh, 7rem);
    line-height: 1;
    text-transform: uppercase;
  }

  h2 {
    font-style: italic;
    font-size: clamp(1.1rem, 5.5vw, 1.5rem);
    margin: 0;
  }

  button {
    background: none;
    border: none;
    color: white;
    min-width: 44px;
    min-height: 44px;
  }
  .play-button {
    fill: transparent;
    filter: drop-shadow(0 1px 4px #0007);
    &:hover, &:focus-visible { fill: white; }
  }
  .pause {
    position: absolute;
    right: 1.5rem;
    bottom: 1rem;
    background: #0006;
    border-radius: 50%;
    font-family: sans-serif;
  }
</style>
