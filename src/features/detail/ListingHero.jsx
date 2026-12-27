import { MapPin, Star } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { formatListingRating } from './listingFormatting.js'

export default function ListingHero({ listing }) {
  const { language, t } = useLanguage()
  const city = t(`city.${listing.cityId}.name`)
  const type = t(`listing.type.${listing.typeId}`)
  const name = t(listing.nameKey)
  const rating = formatListingRating(listing.rating, language)
  return (
    <>
      <header className="detail-heading">
        <div className="detail-heading-copy">
          <p className="detail-category">{type} · {city}</p>
          <h1>{name} · {city}</h1>
          <p className="detail-location"><MapPin size={18} aria-hidden="true" />{city} · {t(listing.areaKey)}</p>
        </div>
        <span className="detail-rating" aria-label={t(listing.reviewCount ? 'review.ratingLabel' : 'listing.rating', { value: rating, count: listing.reviewCount })}>
          <Star size={19} aria-hidden="true" fill="currentColor" />
          <strong>{rating}</strong><span>/ 5</span>{listing.reviewCount > 0 && <small>({listing.reviewCount})</small>}
        </span>
      </header>
      <figure className="detail-photo">
        <img src={listing.image} alt={t('listing.imageAlt', { type }) + '. ' + t(listing.descriptionKey)} fetchpriority="high" />
        {!listing.image.startsWith('data:') && !listing.image.endsWith('stay-placeholder.webp') && <figcaption>{t('listing.imageLabel')}</figcaption>}
      </figure>
    </>
  )
}
