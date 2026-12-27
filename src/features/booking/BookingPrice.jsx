import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { formatListingPrice } from '../detail/listingFormatting.js'
import { calculateBookingPrice } from './bookingPrice.js'

export default function BookingPrice({ listing, arrival, departure, today, occupied, savedQuote }) {
  const { language, t } = useLanguage()
  const quote = savedQuote || calculateBookingPrice(listing, arrival, departure, today, occupied)
  const money = amount => formatListingPrice(amount, language) + ' ₸'
  return <section className="booking-price" aria-labelledby="booking-price-heading">
    <h3 id="booking-price-heading">{t('booking.priceTitle')}</h3>
    <dl>
      <div><dt>{t('booking.nightlyRate')}</dt><dd>{money(listing.pricePerNight)}</dd></div>
      <div><dt>{t('booking.nights')}</dt><dd>{quote?.nights ?? '—'}</dd></div>
      <div className="booking-price-total"><dt>{t('booking.total')}</dt><dd aria-live="polite" data-testid="booking-total">{quote ? money(quote.total) : '—'}</dd></div>
    </dl>
    <p>{t(quote ? 'booking.noPayment' : 'booking.chooseDates')}</p>
  </section>
}
