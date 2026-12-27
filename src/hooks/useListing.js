import { useMemo } from 'react'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useCatalogOverrides } from '../features/admin/CatalogOverridesContext.jsx'
import { localizeRecord } from '../features/admin/catalogOverrides.js'
import { fetchListing } from '../api/listingsApi.js'
import { useApiResource } from './useApiResource.js'

export function useListing(id) {
  const { changes } = useCatalogOverrides()
  const { language } = useLanguage()
  const local = changes.records.find(x => x.id === id)
  const deleted = changes.deleted.includes(id)
  const { status, data, error, retry } = useApiResource(fetchListing, id, !local && !deleted)
  const localized = useMemo(() => local ? localizeRecord(local, language) : null, [local, language])
  if (deleted) return { status: 'notFound', listing: null, retry }
  if (local) return { status: 'success', listing: localized, retry }
  return { status: error?.status === 404 ? 'notFound' : status, listing: data, error, retry }
}
