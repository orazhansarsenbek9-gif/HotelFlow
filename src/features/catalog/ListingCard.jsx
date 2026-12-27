import { memo } from 'react'
import { BedDouble, MapPin, Star, UsersRound } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

const localeCodes = { kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-KZ' }

function ListingCard({ listing }) {
  const { language, t } = useLanguage()
  const type = t(`listing.type.${listing.typeId}`)
  const city = t(`city.${listing.cityId}.name`)
  const price = new Intl.NumberFormat(localeCodes[language], { maximumFractionDigits: 0 }).format(listing.pricePerNight)
  const rating = new Intl.NumberFormat(localeCodes[language], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(listing.rating)
  return (
    <article className="listing-card">
      <div className="listing-image">
        <img src={listing.image} alt={t('listing.imageAlt', { type }) + '. ' + t(listing.descriptionKey)} width="512" height="204" loading="lazy" decoding="async" />
        <span className="listing-image-label">{t('listing.imageLabel')}</span>
      </div>
      <div className="listing-content">
        <div className="listing-meta">
          <span>{type}</span>
          <span className="listing-rating" aria-label={t('listing.rating', { value: rating })}><Star size={15} aria-hidden="true" fill="currentColor" /> {rating}</span>
        </div>
        <h2>{t(listing.nameKey)} · {city}</h2>
        <p className="listing-location"><MapPin size={15} aria-hidden="true" />{city} · {t(listing.areaKey)}</p>
        <p className="listing-description">{t(listing.descriptionKey)}</p>
        <ul className="listing-features">
          <li><UsersRound size={16} aria-hidden="true" />{t('listing.guests', { count: listing.guests })}</li>
          <li><BedDouble size={16} aria-hidden="true" />{t('listing.bedrooms', { count: listing.bedrooms })}</li>
        </ul>
        <div className="amenity-tags">{listing.amenities.map(amenity => <span key={amenity}>{t(`listing.amenity.${amenity}`)}</span>)}</div>
        <div className="listing-price"><strong>{price} ₸</strong> <span>{t('listing.night')}</span></div>
      </div>
    </article>
  )
}

export default memo(ListingCard)
