import { test } from 'node:test'
import assert from 'node:assert/strict'
import { vimeoLinks } from '../src/lib/utils.ts'

test('opens a pasted Vimeo share link in the embed player', () => {
  const links = vimeoLinks('https://vimeo.com/1246781510?share=copy&fl=sv&fe=ci')
  const player = new URL(links.player)
  assert.equal(player.origin, 'https://player.vimeo.com')
  assert.equal(player.pathname, '/video/1246781510')
  assert.equal(player.searchParams.get('autoplay'), '1')
  assert.equal(links.watch, 'https://vimeo.com/1246781510')
})

test('retains privacy hashes in both link formats and replaces existing autoplay', () => {
  const watch = 'https://vimeo.com/123/abc123'
  const player = 'https://player.vimeo.com/video/123?h=abc123&autoplay=1'
  assert.deepEqual(vimeoLinks(watch), { watch, player })
  assert.deepEqual(vimeoLinks(player.replace('autoplay=1', 'autoplay=0')), { watch, player })
})

test('missing videos and unsupported URLs show the unavailable state', () => {
  for (const url of [undefined, '', 'https://example.org/123', 'https://vimeo.com/profile']) {
    assert.equal(vimeoLinks(url), null)
  }
})
