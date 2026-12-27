import { useMemo } from 'react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { AlertCircle, ArrowUpRight, LoaderCircle, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { destinations } from '../../data/destinations.js'
import { useListings } from '../../hooks/useListings.js'

export default function DestinationGrid() {
  const { t } = useLanguage()
  const { items, status, retry } = useListings()
  const counts = useMemo(() => {
    const result = new Map()
    for (const item of items) result.set(item.cityId, (result.get(item.cityId) || 0) + 1)
    return result
  }, [items])
  return (
    <section className="home-section" aria-labelledby="city-title">
      <div className="section-heading">
        <div><h2 id="city-title">{t('cities.title')}</h2><p>{t('cities.subtitle')}</p></div>
        <Link className="text-link" to="/stays">{t('home.allCities')} <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      {status === 'loading' && <div className="destination-feedback" role="status"><LoaderCircle className="loading-spinner" size={18} aria-hidden="true" />{t('catalog.loading')}</div>}
      {status === 'error' && <div className="destination-feedback destination-feedback-error"><p role="alert"><AlertCircle size={18} aria-hidden="true" />{t('catalog.error')}</p><button type="button" className="account-secondary" onClick={retry}><RefreshCw size={16} aria-hidden="true" />{t('catalog.retry')}</button></div>}
      {status === 'success' && items.length === 0 && <p className="destination-feedback" role="status">{t('catalog.empty')}</p>}
      <ul className="destination-grid" aria-busy={status === 'loading'}>
        {destinations.map(city => (
          <li key={city.id}>
            <Link to={`/stays?city=${city.id}`} className="city-photo-card">
              <div className="city-photo-frame">
                <img src={`/images/cities/${city.id}.webp`} alt="" width="512" height="512" loading="lazy" decoding="async" />
              </div>
              <div className="city-photo-title">
                <strong>{t(`city.${city.id}.name`)}</strong>
                <ArrowUpRight size={18} aria-hidden="true" />
              </div>
              <span className="city-photo-count">
                {status === 'success' ? t('catalog.count', { count: counts.get(city.id) || 0 }) : t(`city.${city.id}.description`)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
