// Real HTTP checks against a running HotelFlow production preview.
import assert from 'node:assert/strict'
const base = process.env.HOTELFLOW_TEST_URL || 'http://localhost:4173'
const request = path => fetch(base + path, { signal: AbortSignal.timeout(10000) })
const paths = ['/', '/stays', '/stays/almaty-hotel-01', '/map', '/favorites', '/compare', '/login', '/register', '/profile', '/booking/almaty-hotel-01', '/admin', '/notfound']
for (const path of paths) {
  const response = await request(path)
  assert.equal(response.status, 200, path)
  assert.match(await response.text(), /id="root"/, path)
}
const health = await request('/api/health')
assert.equal(health.status, 200)
assert.equal((await health.json()).status, 'ok')
const catalog = await request('/api/listings')
assert.equal(catalog.status, 200)
const { items, total } = await catalog.json()
assert.equal(total, 150)
assert.equal(new Set(items.map(item => item.id)).size, 150)
const filtered = await request('/api/listings?city=almaty&type=hotel')
assert.equal((await filtered.json()).total, 10)
const detail = await request('/api/listings/almaty-hotel-01')
assert.equal((await detail.json()).item.id, 'almaty-hotel-01')
assert.equal((await request('/api/listings/not-a-listing')).status, 404)
assert.equal((await request('/api/listings?city=invalid')).status, 400)
const images = new Set(items.map(item => item.image))
assert.equal(images.size, 150)
const cityPhotos = ['almaty', 'astana', 'shymkent', 'aktau', 'turkistan'].map(id => '/images/cities/' + id + '.webp')
for (const image of [...images, '/images/stay-placeholder.webp', ...cityPhotos]) {
  const response = await request(image)
  assert.equal(response.status, 200, image)
  assert.match(response.headers.get('content-type') || '', /^image\//, image)
  assert.ok((await response.arrayBuffer()).byteLength > 0, image)
}
console.log('PASS: 12 SPA routes, 6 API checks, 150 distinct property image paths + placeholder + 5 city images')
