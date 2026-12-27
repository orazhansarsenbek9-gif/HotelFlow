import { FavoriteButton, CompareButton, CompareShortcut } from '../favorites/ListingActions.jsx'
import { ArrowRight, BedDouble, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { formatListingPrice } from './listingFormatting.js'

export default function ListingPricePanel({ listing }) {
  const { language, t } = useLanguage()
  const params = new URLSearchParams({ city: listing.cityId, type: listing.typeId })
  return (
    <aside className="detail-price-panel" aria-labelledby="detail-price-title">
      <h2 id="detail-price-title">{t('detail.nightlyPrice')}</h2>
      <div className="detail-price-value"><strong>{formatListingPrice(listing.pricePerNight, language)} ₸</strong><span>{t('listing.night')}</span></div>
      <p className="detail-price-note">{t('detail.samplePrice')}</p>
      <ul className="detail-price-features">
        <li><UsersRound size={19} aria-hidden="true" />{t('listing.guests', { count: listing.guests })}</li>
        <li><BedDouble size={19} aria-hidden="true" />{t('listing.bedrooms', { count: listing.bedrooms })}</li>
      </ul>
      <Link className="primary-link detail-similar-link" to={`/booking/${listing.id}`}>{t('booking.open')}<ArrowRight size={18} aria-hidden="true" /></Link>
      <div className="detail-saved-actions"><FavoriteButton listing={listing} /><CompareButton listing={listing} /></div>
      <CompareShortcut />
      <Link className="primary-link detail-similar-link" to={`/stays?${params.toString()}`}>{t('detail.similar')}<ArrowRight size={18} aria-hidden="true" /></Link>
    </aside>
  )
}
