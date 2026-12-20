<script lang="ts">
  import client from '../sanity-client'
  import { fadeInOnScroll } from '../actions/fadeInOnScroll'

  const { _id } = $props()
  const section = $derived(client.getSectionContact(_id))
</script>

{#await section then section}
  {@const contact = section.contact}
  <div class="section-contact" use:fadeInOnScroll>
    <h2>Contact</h2>
    <div class="actions">
      <a href={`mailto:${contact.email}`}>{contact.email}</a>
      {#if contact.phone}
        <a href={`tel:${contact.phone}`}>Call</a>
      {/if}
    </div>
    {#each contact.socialLinks as socialMedia}
      <a href={socialMedia.url} target="_blank" rel="noopener noreferrer" aria-label={socialMedia.platform}>
        <i class={socialMedia.icon}></i>
      </a>
    {/each}
  </div>
{/await}

<style>
  .section-contact {
    text-align: center;
    i {
      font-size: 2rem;
      margin: 0 1rem;
    }
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    justify-content: center;
    margin: 1.5rem auto 2rem;

    a {
      padding: .85rem 1.25rem;
      border: 1px solid;
      overflow-wrap: anywhere;
    }
    a:hover {
      color: black;
      background: white;
    }
  }
</style>
