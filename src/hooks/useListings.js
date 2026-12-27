import { fetchListings } from '../api/listingsApi.js'
import { useApiResource } from './useApiResource.js'

const emptyItems = []
const loadAll = (_key, options) => fetchListings(options)

export function useListings() {
  const { status, data, error, retry } = useApiResource(loadAll, 'all')
  return { status, items: data ?? emptyItems, error, retry }
}
