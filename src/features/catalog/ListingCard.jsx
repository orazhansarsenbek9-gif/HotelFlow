import { FavoriteButton, CompareButton } from '../favorites/ListingActions.jsx'
import { memo } from 'react'
import { ArrowRight, BedDouble, MapPin, Star, UsersRound } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

import { Link } from 'react-router-dom'
import { formatListingPrice, formatListingRating } from '../detail/listingFormatting.js'

function ListingCard({ listing, catalogSearch = '' }) {
  const { language, t } = useLanguage()
  const type = t(`listing.type.${listing.typeId}`)
  const city = t(`city.${listing.cityId}.name`)
  const price = formatListingPrice(listing.pricePerNight, language)
  const rating = formatListingRating(listing.rating, language)
  return (
    <article className="listing-card">
      <div className="listing-image">
        <img src={listing.image} alt={t('listing.imageAlt', { type }) + '. ' + t(listing.descriptionKey)} width="512" height="204" loading="lazy" decoding="async" />
        <div className="listing-image-actions"><FavoriteButton listing={listing} compact /><CompareButton listing={listing} compact /></div>
        {!listing.image.startsWith('data:') && !listing.image.endsWith('stay-placeholder.webp') && <span className="listing-image-label">{t('listing.imageLabel')}</span>}
      </div>
      <div className="listing-content">
        <div className="listing-meta">
          <span>{type}</span>
          <span className="listing-rating" aria-label={t(listing.reviewCount ? 'review.ratingLabel' : 'listing.rating', { value: rating, count: listing.reviewCount })}><Star size={15} aria-hidden="true" fill="currentColor" /> {rating}{listing.reviewCount > 0 && <small>({listing.reviewCount})</small>}</span>
        </div>
        <h2>{t(listing.nameKey)} · {city}</h2>
        <p className="listing-location"><MapPin size={15} aria-hidden="true" />{city} · {t(listing.areaKey)}</p>
        <p className="listing-description">{t(listing.descriptionKey)}</p>
        <ul className="listing-features">
          <li><UsersRound size={16} aria-hidden="true" />{t('listing.guests', { count: listing.guests })}</li>
          <li><BedDouble size={16} aria-hidden="true" />{t('listing.bedrooms', { count: listing.bedrooms })}</li>
        </ul>
        <div className="amenity-tags">{listing.amenities.map(amenity => <span key={amenity}>{t(`listing.amenity.${amenity}`)}</span>)}</div>
        <div className="listing-price">
          <div><strong>{price} ₸</strong> <span>{t('listing.night')}</span></div>
          <Link className="listing-details-link" to={`/stays/${encodeURIComponent(listing.id)}`} state={{ catalogSearch }} aria-label={t('detail.viewNamed', { name: t(listing.nameKey), city, type })}>{t('detail.view')}<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  )
}

export default memo(ListingCard)
