import ListingReviews from '../features/reviews/ListingReviews.jsx'
import { useEffect } from 'react'
import { ArrowLeft, AlertCircle, LoaderCircle, RefreshCw, SearchX } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useListing } from '../hooks/useListing.js'
import { catalogUrl, readCatalogParams } from '../features/catalog/catalogFilters.js'
import ListingHero from '../features/detail/ListingHero.jsx'
import ListingFacts from '../features/detail/ListingFacts.jsx'
import ListingPricePanel from '../features/detail/ListingPricePanel.jsx'

function returnToCatalog(state) {
  if (typeof state?.catalogSearch !== 'string') return '/stays'
  const params = new URLSearchParams(state.catalogSearch)
  const number = Number(params.get('page'))
  const page = Number.isSafeInteger(number) && number > 1 ? number : 1
  return catalogUrl(readCatalogParams(params), page)
}

export default function ListingDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const { t } = useLanguage()
  const { status, listing, retry } = useListing(id)
  const backUrl = returnToCatalog(location.state)
  useEffect(() => {
    document.title = listing
      ? `${t(listing.nameKey)} · ${t(`city.${listing.cityId}.name`)} · HotelFlow`
      : `${t(status === 'notFound' ? 'detail.notFound' : 'nav.stays')} · HotelFlow`
  }, [listing, status, t])
  return (
    <section className="listing-detail">
      <Link to={backUrl} className="detail-back"><ArrowLeft size={19} aria-hidden="true" />{t('detail.back')}</Link>
      {status === 'loading' && <div className="catalog-feedback" role="status"><LoaderCircle className="loading-spinner" size={32} aria-hidden="true" /><h1>{t('detail.loading')}</h1></div>}
      {status === 'error' && (
        <div className="catalog-feedback">
          <AlertCircle size={32} aria-hidden="true" />
          <div role="alert"><h1>{t('detail.error')}</h1><p>{t('catalog.errorDescription')}</p></div>
          <button className="primary-link" type="button" onClick={retry}><RefreshCw size={18} aria-hidden="true" />{t('catalog.retry')}</button>
        </div>
      )}
      {status === 'notFound' && <div className="catalog-feedback"><SearchX size={32} aria-hidden="true" /><h1>{t('detail.notFound')}</h1><p>{t('detail.notFoundDescription')}</p><Link className="primary-link" to={backUrl}>{t('detail.back')}</Link></div>}
      {status === 'success' && listing && (
        <>
          <ListingHero listing={listing} />
          <div className="detail-body">
            <div className="detail-facts"><ListingFacts listing={listing} /><ListingReviews key={listing.id} listing={listing} /></div>
            <ListingPricePanel listing={listing} />
          </div>
        </>
      )}
    </section>
  )
}
