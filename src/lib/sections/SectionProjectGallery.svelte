<script lang="ts">
  import client from '../sanity-client'
  import { fadeInOnScroll } from '../actions/fadeInOnScroll'
  import { openProject } from '../state.svelte'

  const { _id } = $props()
  let section = $derived(client.getSectionProjectGallery(_id))
</script>

{#await section}
  <p role="status">Loading selected works…</p>
{:then data}
  <div class="project-gallery">
    {#each data.projects as project}
      <button
        onclick={() => openProject(project.slug.current)}
        class="project-gallery-item"
        use:fadeInOnScroll
      >
        <img
          src={client.urlFor(project.thumbnail).width(1200).auto('format').url()}
          alt=""
          loading="lazy"
        />
        <span>{project.name}</span>
      </button>
    {/each}
  </div>
{:catch}
  <p role="alert">Selected works couldn’t load. <button onclick={() => section = client.getSectionProjectGallery(_id)}>Try again</button></p>
{/await}

<style>
  .project-gallery {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem;
    padding: 0 2rem;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
      padding: 0;
    }
  }

  .project-gallery-item {
    position: relative;
    color: white;
    border: none;
    padding: 0;
    background: black;
    aspect-ratio: 16/9;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: filter .3s ease;
    }

    &:hover img, &:focus-visible img {
      filter: blur(3px) brightness(.6);
    }

    span {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      padding: 1rem;
      background: linear-gradient(transparent, #0006, transparent);
      text-shadow: 0 1px 4px black;
      text-wrap: balance;
      overflow-wrap: anywhere;
    }
  }
</style>
