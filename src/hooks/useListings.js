import { useMemo } from 'react'
import { useCatalogOverrides } from '../features/admin/CatalogOverridesContext.jsx'
import { mergeCatalog } from '../features/admin/catalogOverrides.js'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { fetchListings } from '../api/listingsApi.js'
import { useApiResource } from './useApiResource.js'

const emptyItems = []
const loadAll = (_key, options) => fetchListings(options)

export function useListings() {
  const { status, data, error, retry } = useApiResource(loadAll, 'all')
  const { changes } = useCatalogOverrides()
  const { language } = useLanguage()
  const items = useMemo(() => data ? mergeCatalog(data, changes, language) : emptyItems, [data, changes, language])
  return { status, items, error, retry }
}
