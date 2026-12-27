import { useCatalogOverrides } from '../admin/CatalogOverridesContext.jsx'
import { mergeCatalog } from '../admin/catalogOverrides.js'
import { useState, useMemo } from 'react'
import { CalendarDays, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useBookings } from './BookingsContext.jsx'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { listings } from '../../data/listings.js'
import { formatListingPrice } from '../detail/listingFormatting.js'
const locales = { kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-GB' }
export default function BookingHistory() {
  const { history, cancel } = useBookings()
  const { language, t } = useLanguage()
  const { changes } = useCatalogOverrides()
  const catalog = useMemo(() => mergeCatalog(listings, changes, language), [changes, language])
  const [pending, setPending] = useState(null)
  const [saveError, setSaveError] = useState(false)
  const formatDate = value => new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z'))
  return <section className="booking-history" aria-labelledby="history-title">
    <h2 id="history-title">{t('history.title')}</h2>
    {saveError && <p role="alert" className="booking-error">{t('history.storageError')}</p>}
    {!history.length ? <div className="account-panel history-empty"><CalendarDays size={28} aria-hidden="true" /><p>{t('history.empty')}</p></div> : <div className="history-list">
      {history.map(row => {
        const listing = catalog.find(item => item.id === row.listingId)
        return <article className="account-panel history-card" key={row.id}>
          {listing && <img src={listing.image} alt="" width="160" height="120" />}
          <div className="history-details">
            <div className="history-heading"><h3>{listing ? <Link to={'/stays/' + listing.id}>{t(listing.nameKey)}</Link> : row.listingId}</h3><span className={'history-badge ' + row.status}>{t('history.' + row.status)}</span></div>
            {listing && <p>{t('city.' + listing.cityId + '.name')}</p>}
            <p><CalendarDays size={16} aria-hidden="true" />{formatDate(row.arrival)} – {formatDate(row.departure)}</p>
            <p>{t('booking.nights')}: {row.nights} · {t('booking.guests')}: {row.guests}</p>
            <strong>{formatListingPrice(row.total, language)} ₸</strong>
            {row.status === 'confirmed' && (pending === row.id ? <div className="history-confirm"><p>{t('history.confirmCancel')}</p><div><button className="account-secondary" type="button" onClick={() => { const saved = cancel(row.id); setSaveError(!saved); if (saved) setPending(null) }}>{t('history.confirm')}</button><button className="account-secondary" type="button" onClick={() => setPending(null)}>{t('history.keep')}</button></div></div> : <button className="account-secondary history-cancel" type="button" onClick={() => { setSaveError(false); setPending(row.id) }}><X size={17} aria-hidden="true" />{t('history.cancel')}</button>)}
          </div>
        </article>
      })}
    </div>}
  </section>
}
