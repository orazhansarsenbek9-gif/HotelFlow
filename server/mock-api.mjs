import { createServer } from 'node:http'
import { listings } from '../src/data/listings.js'
import { destinations, stayTypes } from '../src/data/destinations.js'
import { selectListings } from '../src/features/catalog/catalogSelectors.js'

function json(response, status, body, headers = {}) {
  const data = JSON.stringify(body)
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(data),
    'Cache-Control': 'no-store',
    ...headers,
  })
  response.end(data)
}

export function createMockApi({ items = listings } = {}) {
  return createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost')
    if (request.method !== 'GET') {
      return json(response, 405, { error: 'METHOD_NOT_ALLOWED' }, { Allow: 'GET' })
    }
    if (url.pathname === '/api/health') {
      return json(response, 200, { status: 'ok', mode: 'demo' })
    }
    if (url.pathname === '/api/listings') {
      const cityId = url.searchParams.get('city') || ''
      const typeId = url.searchParams.get('type') || ''
      if ((cityId && !destinations.some(city => city.id === cityId)) ||
          (typeId && !stayTypes.some(type => type.id === typeId))) {
        return json(response, 400, { error: 'INVALID_FILTER' })
      }
      const matches = selectListings(items, { cityId, typeId })
      return json(response, 200, { items: matches, total: matches.length })
    }
    if (url.pathname.startsWith('/api/listings/')) {
      const id = url.pathname.slice('/api/listings/'.length)
      const listing = items.find(item => item.id === id)
      return listing ? json(response, 200, { item: listing }) : json(response, 404, { error: 'LISTING_NOT_FOUND' })
    }
    return json(response, 404, { error: 'NOT_FOUND' })
  })
}
