import { ArrowRight, Building2, House, Hotel } from 'lucide-react'
import { Link } from 'react-router-dom'
import { stayTypes } from '../../data/destinations.js'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

const icons = { hotel: Hotel, cottage: House, apartment: Building2 }

export default function StayTypes() {
  const { t } = useLanguage()
  return (
    <section className="home-section" aria-labelledby="type-title">
      <div className="section-heading"><div><h2 id="type-title">{t('types.title')}</h2><p>{t('types.subtitle')}</p></div></div>
      <div className="type-grid">
        {stayTypes.map(type => {
          const Icon = icons[type.id]
          const title = t(`type.${type.id}.title`)
          return (
            <article className="type-card" key={type.id}>
              <span className="type-icon"><Icon size={26} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{t(`type.${type.id}.description`)}</p>
              <Link className="text-link" to={`/stays?type=${type.id}`} aria-label={t('types.open', { name: title })}>{t('types.view')} <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
          )
        })}
      </div>
    </section>
  )
}
