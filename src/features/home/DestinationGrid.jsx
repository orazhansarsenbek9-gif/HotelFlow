import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { destinations } from '../../data/destinations.js'

export default function DestinationGrid() {
  const { t } = useLanguage()
  return (
    <section className="home-section" aria-labelledby="city-title">
      <div className="section-heading">
        <div><h2 id="city-title">{t('cities.title')}</h2><p>{t('cities.subtitle')}</p></div>
        <Link className="text-link" to="/stays">{t('home.allCities')} <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <ul className="destination-grid">
        {destinations.map(city => (
          <li key={city.id}>
            <Link to={`/stays?city=${city.id}`} className={`destination-card ${city.accent}`}>
              <span className="destination-top"><MapPin size={20} aria-hidden="true" /><ArrowUpRight size={20} aria-hidden="true" /></span>
              <span className="destination-region">{t(`city.${city.id}.region`)}</span>
              <strong>{t(`city.${city.id}.name`)}</strong>
              <span className="destination-desc">{t(`city.${city.id}.description`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
