import { ArrowLeft, AlertCircle, LoaderCircle, RefreshCw, SearchX } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useListing } from '../hooks/useListing.js'
import { formatListingPrice } from '../features/detail/listingFormatting.js'
import BookingForm from '../features/booking/BookingForm.jsx'

export default function BookingPage() {
  const { id } = useParams()
  const { t, language } = useLanguage()
  const { status, listing, retry } = useListing(id)
  return <section className="booking-page">
    <Link to={listing ? '/stays/' + listing.id : '/stays'} className="detail-back"><ArrowLeft size={19} aria-hidden="true" />{t('booking.back')}</Link>
    <h1>{t('booking.title')}</h1>
    {status === 'loading' && <div className="catalog-feedback" role="status"><LoaderCircle className="loading-spinner" size={32} aria-hidden="true" /><p>{t('detail.loading')}</p></div>}
    {status === 'error' && <div className="catalog-feedback"><AlertCircle size={32} aria-hidden="true" /><div role="alert"><h2>{t('detail.error')}</h2><p>{t('catalog.errorDescription')}</p></div><button className="account-primary" type="button" onClick={retry}><RefreshCw size={18} aria-hidden="true" />{t('catalog.retry')}</button></div>}
    {status === 'notFound' && <div className="catalog-feedback"><SearchX size={32} aria-hidden="true" /><h2>{t('detail.notFound')}</h2><Link to="/stays" className="account-primary">{t('auth.continueBrowsing')}</Link></div>}
    {status === 'success' && listing && <div className="booking-layout">
      <BookingForm key={listing.id} listing={listing} />
      <aside className="account-panel booking-summary" aria-labelledby="booking-summary-title">
        <img src={listing.image} alt={t(listing.nameKey)} width="480" height="320" />
        <h2 id="booking-summary-title">{t(listing.nameKey)}</h2>
        <p>{t('city.' + listing.cityId + '.name')} · {t('type.' + listing.typeId + '.title')}</p>
        <p>{t('listing.guests', { count: listing.guests })}</p>
        <div className="booking-rate"><strong>{formatListingPrice(listing.pricePerNight, language)} ₸</strong><span>{t('listing.night')}</span></div>
      </aside>
    </div>}
  </section>
}
