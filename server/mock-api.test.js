// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createMockApi } from './mock-api.mjs'

let api
let base
beforeAll(async () => {
  api = createMockApi()
  await new Promise((resolve, reject) => { api.once('error', reject); api.listen(0, '127.0.0.1', resolve) })
  base = `http://127.0.0.1:${api.address().port}`
})
afterAll(async () => {
  if (api?.listening) await new Promise(resolve => api.close(resolve))
})

describe('mock HTTP REST API', () => {
  it('reports its health and returns 150 demo records', async () => {
    const health = await (await fetch(base + '/api/health')).json()
    expect(health).toEqual({ status: 'ok', mode: 'demo' })
    const res = await fetch(base + '/api/listings')
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.total).toBe(150)
    expect(data.items).toHaveLength(150)
    expect(data.items.every(item => item.isDemo)).toBe(true)
  })
  it('filters by city and accommodation type', async () => {
    const res = await fetch(base + '/api/listings?city=almaty&type=cottage')
    const data = await res.json()
    expect(data.total).toBe(10)
    expect(data.items.every(item => item.cityId === 'almaty' && item.typeId === 'cottage')).toBe(true)
  })
  it('returns an individual listing and a 404 for an unknown ID', async () => {
    const res = await fetch(base + '/api/listings/aktau-hotel-01')
    expect(res.status).toBe(200)
    expect((await res.json()).item.id).toBe('aktau-hotel-01')
    expect((await fetch(base + '/api/listings/missing')).status).toBe(404)
  })
  it('serves each of the 150 catalog IDs through the detail endpoint', async () => {
    const { items } = await (await fetch(base + '/api/listings')).json()
    for (let i = 0; i < items.length; i += 10) {
      const batch = items.slice(i, i + 10)
      await Promise.all(batch.map(async expected => {
        const response = await fetch(base + '/api/listings/' + expected.id)
        expect(response.status).toBe(200)
        const { item } = await response.json()
        expect(item).toEqual(expected)
      }))
    }
  })
  it('returns 400 for invalid filters, 404 for unknown routes, and 405 for POST', async () => {
    expect((await fetch(base + '/api/listings?city=invalid')).status).toBe(400)
    expect((await fetch(base + '/api/unknown')).status).toBe(404)
    const response = await fetch(base + '/api/listings', { method: 'POST' })
    expect(response.status).toBe(405)
    expect(response.headers.get('allow')).toBe('GET')
  })
})
