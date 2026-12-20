<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import { closeOverlay } from '../state.svelte'

  let { label, children }: { label: string, children: Snippet } = $props()
  let dialog: HTMLDialogElement

  function cancel(event: Event) {
    event.preventDefault()
    closeOverlay()
  }

  onMount(() => {
    const trigger = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      // History traversal can reset focus after the popstate event.
      requestAnimationFrame(() => {
        if (trigger instanceof HTMLElement && document.activeElement?.contains(trigger)) {
          trigger.focus({ preventScroll: true })
        }
      })
    }
  })
</script>

<dialog bind:this={dialog} aria-label={label} oncancel={cancel}>
  <button class="close-button" aria-label={`Close ${label}`} onclick={closeOverlay}>×</button>
  <div class="content">
    {@render children()}
  </div>
</dialog>

<style>
  :global(html:has(dialog[open])) {
    overflow: hidden;
  }

  dialog {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    padding: 0;
    border: 0;
    background: transparent;
    color: white;
    overscroll-behavior: contain;
  }

  dialog::backdrop {
    background: black;
  }

  .close-button {
    position: fixed;
    background: #000a;
    border-radius: 50%;
  }

  .content {
    display: grid;
    min-height: 100%;
    padding: 4rem 1rem;
    place-items: center;
  }
</style>
