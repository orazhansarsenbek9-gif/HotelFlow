import ListingEditor from '../features/admin/ListingEditor.jsx'
import { useCatalogOverrides } from '../features/admin/CatalogOverridesContext.jsx'
import { useMemo, useState } from 'react'
import { Building2, CalendarCheck, CalendarX, Wallet, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useListings } from '../hooks/useListings.js'
import { useBookings } from '../features/booking/BookingsContext.jsx'
import { destinations, stayTypes } from '../data/destinations.js'
import { formatListingPrice } from '../features/detail/listingFormatting.js'
import { filterAdminBookings, filterAdminListings, summarizeAdmin } from '../features/admin/adminSelectors.js'
const PAGE_SIZE = 10
const locales = { kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-GB' }

export default function AdminPage() {
  const { language, t } = useLanguage()
  const { items, status, retry } = useListings()
  const { adminBookings, ownerCancel } = useBookings()
  const { saveListing, deleteListing } = useCatalogOverrides()
  const [editor, setEditor] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [notice, setNotice] = useState(null)
  const [tab, setTab] = useState('listings')
  const [city, setCity] = useState('')
  const [type, setType] = useState('')
  const [query, setQuery] = useState('')
  const [bookingStatus, setBookingStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState(null)
  const totals = useMemo(() => summarizeAdmin(items, adminBookings), [items, adminBookings])
  const visibleListings = useMemo(() => filterAdminListings(items, { city, type, query }, t), [items, city, type, query, t])
  const visibleBookings = useMemo(() => filterAdminBookings(adminBookings, items, { city, status: bookingStatus }), [adminBookings, items, city, bookingStatus])
  const listingById = useMemo(() => new Map(items.map(item => [item.id, item])), [items])
  const money = amount => formatListingPrice(amount, language) + ' ₸'
  const formatDate = date => new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'))
  const filtered = tab === 'listings' ? visibleListings : visibleBookings
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const shown = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const changeTab = value => { setTab(value); setPage(1); setPending(null); setEditor(null); setDeleteId(null); setNotice(null) }
  const metrics = [
    { text: 'admin.properties', value: totals.listings, Icon: Building2 },
    { text: 'admin.active', value: totals.active, Icon: CalendarCheck },
    { text: 'admin.cancelled', value: totals.cancelled, Icon: CalendarX },
    { text: 'admin.value', value: money(totals.total), Icon: Wallet },
  ]
  return <section className="admin-page">
    <Link className="detail-back" to="/profile"><ArrowLeft size={18} aria-hidden="true" />{t('auth.profile')}</Link>
    <header className="admin-heading"><h1>{t('admin.title')}</h1><p>{t('admin.note')}</p></header>
    <div className="admin-metrics">{metrics.map(({ text, value, Icon }) => <div key={text} className="account-panel admin-metric"><Icon size={23} aria-hidden="true" /><span>{t(text)}</span><strong>{value}</strong></div>)}</div>
    <div className="account-panel admin-content">
      <div className="admin-tabs" role="group" aria-label={t('admin.sections')}>
        <button type="button" aria-pressed={tab === 'listings'} onClick={() => changeTab('listings')}>{t('admin.properties')}</button>
        <button type="button" aria-pressed={tab === 'bookings'} onClick={() => changeTab('bookings')}>{t('history.title')}</button>
      </div>
      {tab === 'listings' && status === 'success' && <div className="admin-toolbar"><button className="account-primary" type="button" onClick={() => { setEditor({ item: null }); setNotice(null); setDeleteId(null) }}>{t('admin.create')}</button></div>}
      {editor && <ListingEditor key={editor.item?.id || 'new'} item={editor.item} onClose={() => setEditor(null)} onSave={(values, id) => {
        const error = saveListing(values, id)
        if (!error) { setEditor(null); setNotice({ text: 'admin.saved' }); setQuery(''); setCity(''); setType(''); setPage(1) }
        return error
      }} />}
      {notice && <p role={notice.error ? 'alert' : 'status'} className="admin-notice">{t(notice.text)}</p>}
      <div className="admin-filters">
        <div className="booking-field"><label htmlFor="admin-city">{t('admin.city')}</label><select id="admin-city" value={city} onChange={e => { setCity(e.target.value); setPage(1) }}><option value="">{t('admin.all')}</option>{destinations.map(item => <option key={item.id} value={item.id}>{t('city.' + item.id + '.name')}</option>)}</select></div>
        {tab === 'listings' ? <>
          <div className="booking-field"><label htmlFor="admin-type">{t('admin.type')}</label><select id="admin-type" value={type} onChange={e => { setType(e.target.value); setPage(1) }}><option value="">{t('admin.all')}</option>{stayTypes.map(item => <option key={item.id} value={item.id}>{t('type.' + item.id + '.title')}</option>)}</select></div>
          <div className="booking-field"><label htmlFor="admin-query">{t('admin.search')}</label><input type="search" id="admin-query" value={query} onChange={e => { setQuery(e.target.value); setPage(1) }} /></div>
        </> : <div className="booking-field"><label htmlFor="admin-status">{t('admin.status')}</label><select id="admin-status" value={bookingStatus} onChange={e => { setBookingStatus(e.target.value); setPage(1); setPending(null) }}><option value="">{t('admin.all')}</option><option value="confirmed">{t('history.confirmed')}</option><option value="cancelled">{t('history.cancelled')}</option></select></div>}
      </div>
      {status === 'loading' ? <p role="status">{t('detail.loading')}</p> : status === 'error' ? <div role="alert"><p>{t('detail.error')}</p><button type="button" className="account-secondary" onClick={retry}>{t('catalog.retry')}</button></div> : <>
        <p className="admin-count" aria-live="polite">{t('admin.results')}: {filtered.length}</p>
        {shown.length === 0 ? <p>{t('admin.empty')}</p> : tab === 'listings' ? <div className="admin-list">{shown.map(item => <article className="admin-listing" key={item.id}>
          <img src={item.image} width="90" height="66" alt="" loading="lazy" /><div><h3><Link to={'/stays/' + item.id}>{t(item.nameKey)}</Link></h3><p>{t('city.' + item.cityId + '.name')} · {t('type.' + item.typeId + '.title')}</p><span>{item.id}</span></div><strong>{money(item.pricePerNight)} <small>{t('listing.night')}</small></strong>
          <div className="admin-listing-actions">
            <button type="button" className="account-secondary" onClick={() => { setEditor({ item }); setDeleteId(null); setNotice(null) }}>{t('admin.edit')}</button>
            {deleteId === item.id ? <div className="history-confirm"><p>{t('admin.confirmDelete')}</p><div><button type="button" className="account-secondary" onClick={() => { const error = deleteListing(item.id); setNotice({ text: error || 'admin.deleted', error: !!error }); setDeleteId(null) }}>{t('admin.confirm')}</button><button type="button" className="account-secondary" onClick={() => setDeleteId(null)}>{t('admin.close')}</button></div></div> : <button type="button" className="account-secondary admin-delete" onClick={() => { setDeleteId(item.id); setEditor(null); setNotice(null) }}>{t('admin.delete')}</button>}
          </div>
        </article>)}</div> : <div className="admin-list">{shown.map(row => {
          const item = listingById.get(row.listingId)
          return <article className="admin-booking" key={row.id}>
            <div><h3>{item ? <Link to={'/stays/' + item.id}>{t(item.nameKey)}</Link> : row.listingId}</h3><p>{formatDate(row.arrival)} – {formatDate(row.departure)}</p><p>{t('booking.guests')}: {row.guests} · {t('booking.nights')}: {row.nights}</p></div>
            <div className="admin-booking-state"><span className={'history-badge ' + row.status}>{t('history.' + row.status)}</span><strong>{money(row.total)}</strong>
              {row.status === 'confirmed' && (pending === row.id ? <div className="history-confirm"><p>{t('history.confirmCancel')}</p><div><button type="button" className="account-secondary" onClick={() => { const saved = ownerCancel(row.id); setNotice(saved ? null : { text: 'history.storageError', error: true }); if (saved) setPending(null) }}>{t('history.confirm')}</button><button type="button" className="account-secondary" onClick={() => setPending(null)}>{t('history.keep')}</button></div></div> : <button type="button" className="account-secondary" onClick={() => setPending(row.id)}>{t('history.cancel')}</button>)}
            </div>
          </article>
        })}</div>}
        {pageCount > 1 && <div className="admin-pagination"><button type="button" className="account-secondary" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>{t('admin.previous')}</button><span>{currentPage} / {pageCount}</span><button type="button" className="account-secondary" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>{t('admin.next')}</button></div>}
      </>}
    </div>
  </section>
}
