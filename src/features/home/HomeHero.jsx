import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { useState } from 'react'
import { ArrowRight, MapPin, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { destinations } from '../../data/destinations.js'

export default function HomeHero() {
  const { t } = useLanguage()
  const [city, setCity] = useState('')
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()
    navigate(city ? `/stays?city=${encodeURIComponent(city)}` : '/stays')
  }

  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow"><MapPin size={16} aria-hidden="true" /> {t('home.eyebrow')}</p>
        <h1 id="hero-title">{t('home.title1')}<br />{t('home.title2')} <em>{t('home.titleAccent')}</em></h1>
        <p className="hero-description">{t('home.description')}</p>
        <form className="hero-search" onSubmit={handleSubmit}>
          <div className="hero-search-field">
            <label htmlFor="home-city">{t('home.cityLabel')}</label>
            <select id="home-city" value={city} onChange={event => setCity(event.target.value)}>
              <option value="">{t('home.allCities')}</option>
              {destinations.map(item => <option key={item.id} value={item.id}>{t(`city.${item.id}.name`)}</option>)}
            </select>
          </div>
          <button type="submit" className="primary-link"><Search size={19} aria-hidden="true" /> {t('home.browse')}</button>
        </form>
        <Link className="text-link" to="/stays">{t('home.catalog')} <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <figure className="hero-visual">
        <img src="/images/mountain-lodge.webp" srcSet="/images/mountain-lodge-640.webp 640w, /images/mountain-lodge-960.webp 960w, /images/mountain-lodge.webp 1200w" sizes="(max-width: 680px) calc(100vw - 32px), (max-width: 1208px) 48vw, 570px" alt={t('home.imageAlt')} fetchpriority="high" width="1200" height="800" />
        <figcaption><MapPin size={16} aria-hidden="true" /> {t('home.imageCaption')}</figcaption>
      </figure>
    </section>
  )
}
