import { fetchListing } from '../api/listingsApi.js'
import { useApiResource } from './useApiResource.js'

export function useListing(id) {
  const { status, data, error, retry } = useApiResource(fetchListing, id)
  return { status: error?.status === 404 ? 'notFound' : status, listing: data, error, retry }
}
