import { BedDouble, UsersRound, MapPin, Wifi, Coffee, CookingPot, CarFront } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

const amenityIcons = { wifi: Wifi, breakfast: Coffee, kitchen: CookingPot, parking: CarFront }

export default function ListingFacts({ listing }) {
  const { t } = useLanguage()
  return (
    <div className="detail-facts">
      <section className="detail-section" aria-labelledby="detail-about">
        <h2 id="detail-about">{t('detail.about')}</h2>
        <p>{t(listing.descriptionKey)}</p>
        <p>{t(`detail.description.${listing.typeId}`)}</p>
        <div className="detail-stat-grid">
          <div className="detail-stat"><UsersRound size={23} aria-hidden="true" /><div><strong>{listing.guests}</strong><span>{t('detail.capacity')}</span></div></div>
          <div className="detail-stat"><BedDouble size={23} aria-hidden="true" /><div><strong>{listing.bedrooms}</strong><span>{t('detail.bedrooms')}</span></div></div>
        </div>
      </section>
      <section className="detail-section" aria-labelledby="detail-amenities">
        <h2 id="detail-amenities">{t('filter.amenities')}</h2>
        <ul className="detail-amenity-grid">
          {listing.amenities.map(amenity => {
            const Icon = amenityIcons[amenity]
            return <li key={amenity}>{Icon && <Icon size={21} aria-hidden="true" />}<span>{t(`listing.amenity.${amenity}`)}</span></li>
          })}
        </ul>
      </section>
      <section className="detail-section" aria-labelledby="detail-area">
        <h2 id="detail-area">{t('detail.location')}</h2>
        <p className="detail-location"><MapPin size={18} aria-hidden="true" />
          {t(`city.${listing.cityId}.name`)} · {t(listing.areaKey)}
        </p>
        <Link className="detail-back" to={`/map?city=${listing.cityId}&listing=${listing.id}`}>{t('map.viewLocation')}</Link>
      </section>
    </div>
  )
}
