export function camelToKebab(str: string) {
  // Handle edge cases
  if (!str) return '';
  
  return str
    // Add hyphen before any uppercase letter that follows lowercase
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    // Add hyphen before any uppercase letter that follows uppercase and comes before lowercase
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    // Convert the entire string to lowercase
    .toLowerCase();
}

export function vimeoLinks(value: string) {
  if (!URL.canParse(value)) return null
  const url = new URL(value)
  const match = url.hostname === 'player.vimeo.com'
    ? url.pathname.match(/^\/video\/(\d+)\/?$/)
    : /^(www\.)?vimeo\.com$/.test(url.hostname)
      ? url.pathname.match(/^\/(\d+)(?:\/([\w-]+))?\/?$/)
      : null
  if (!match) return null

  const [, id, hash] = match
  const player = new URL(`https://player.vimeo.com/video/${id}`)
  player.search = url.search
  if (hash) player.searchParams.set('h', hash)
  player.searchParams.set('autoplay', '1')
  const privacy = player.searchParams.get('h')
  const watch = new URL(`https://vimeo.com/${id}`)
  if (privacy) watch.pathname += '/' + encodeURIComponent(privacy)
  return { player: player.href, watch: watch.href }
}

export async function resolveComponent(type: string, sections: any) {
  try {
    const path = `./lib/sections/${type.charAt(0).toUpperCase() + type.slice(1)}.svelte`

    if (path in sections) {
      const module = await sections[path]()

      return module.default
    }
    console.error(`No component found at path: ${path}`)
    return null
  } catch (e) {
    console.error(`Failed to load component for type: ${type}`, e)
    return null
  }
}
