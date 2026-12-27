import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useSearchParams, Link } from 'react-router-dom'
import { destinations, stayTypes } from '../data/destinations.js'

export default function CatalogPreviewPage() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const city = destinations.find(item => item.id === params.get('city'))
  const type = stayTypes.find(item => item.id === params.get('type'))
  return (
    <section className="plain-page">
      <h1>{t('nav.stays')}</h1>
      {city && <p>{t('catalog.selectedCity')} <strong>{t(`city.${city.id}.name`)}</strong></p>}
      {type && <p>{t('catalog.selectedType')} <strong>{t(`type.${type.id}.title`)}</strong></p>}
      <p>{t('catalog.preview')}</p>
      <Link className="primary-link" to="/">{t('common.backHome')}</Link>
    </section>
  )
}
