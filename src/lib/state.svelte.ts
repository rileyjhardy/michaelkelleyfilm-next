type Overlay = 'menu' | 'reel' | { slug: string } | null

export const globalState = $state<{ overlay: Overlay }>({ overlay: null })

export function syncLocation() {
  const slug = new URLSearchParams(location.search).get('project')
  globalState.overlay = slug ? { slug } : null
}

export function openProject(slug: string) {
  const url = new URL(location.href)
  url.searchParams.set('project', slug)
  url.hash = ''
  history.pushState({ fromGallery: true }, '', url)
  syncLocation()
}

export function closeOverlay() {
  if (globalState.overlay && typeof globalState.overlay === 'object') {
    if (history.state?.fromGallery) {
      history.back()
      return
    }
    // A shared link may be the first page in the visitor's history.
    const url = new URL(location.href)
    url.searchParams.delete('project')
    history.replaceState(null, '', url)
  }
  globalState.overlay = null
}
