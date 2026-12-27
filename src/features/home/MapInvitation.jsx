import { ArrowRight, Map } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

export default function MapInvitation() {
  const { t } = useLanguage()
  return (
    <section className="map-invitation" aria-labelledby="map-title">
      <span className="map-icon"><Map size={34} aria-hidden="true" /></span>
      <div><h2 id="map-title">{t('map.invitationTitle')}</h2><p>{t('map.invitationDescription')}</p></div>
      <Link className="primary-link map-link" to="/map">{t('map.open')} <ArrowRight size={18} aria-hidden="true" /></Link>
    </section>
  )
}
