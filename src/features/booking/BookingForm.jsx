import { useState } from 'react'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import BookingPrice from './BookingPrice.jsx'
import AvailabilityCalendar from './AvailabilityCalendar.jsx'
import { addDays, bookingEnd } from './availability.js'
import { emptyBooking, localDateString, validateBooking } from './bookingValidation.js'

export default function BookingForm({ listing }) {
  const { t } = useLanguage()
  const [values, setValues] = useState(emptyBooking)
  const [attempted, setAttempted] = useState(false)
  const [success, setSuccess] = useState(false)
  const today = localDateString()
  const errors = attempted ? validateBooking(values, listing.guests, today, listing.id) : {}
  const update = (field, value) => {
    setValues(previous => ({ ...previous, [field]: value }))
    setSuccess(false)
  }
  const reset = () => {
    setValues(emptyBooking())
    setAttempted(false)
    setSuccess(false)
  }
  const submit = event => {
    event.preventDefault()
    setAttempted(true)
    const problems = validateBooking(values, listing.guests, today, listing.id)
    if (Object.keys(problems).length) {
      setSuccess(false)
      event.currentTarget.elements.namedItem(Object.keys(problems)[0])?.focus()
      return
    }
    // Form-only demo: no network request, payment, reservation or personal-data storage.
    setSuccess(true)
  }
  const fieldProps = field => ({
    id: 'booking-' + field, name: field, value: values[field],
    onChange: event => update(field, event.target.value),
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? 'booking-error-' + field : undefined,
    required: true,
  })
  const errorMessage = field => errors[field] && <span id={'booking-error-' + field} className="booking-error">{t(errors[field])}</span>
  return (
    <form aria-label={t('booking.formTitle')} className="account-panel booking-form" onSubmit={submit} noValidate>
      <div className="booking-form-head"><h2>{t('booking.formTitle')}</h2><button type="button" className="account-secondary" onClick={() => { setValues(previous => ({ ...previous, name: 'Demo Traveler', email: 'traveler@example.com' })); setSuccess(false) }}>{t('booking.fillSample')}</button></div>
      <p>{t('booking.demoNotice')}</p>
      <AvailabilityCalendar listingId={listing.id} today={today} arrival={values.arrival} departure={values.departure}
        onChange={(arrival, departure) => { setValues(previous => ({ ...previous, arrival, departure })); setSuccess(false) }} />
      <div className="booking-field-grid">
        <div className="booking-field"><label htmlFor="booking-name">{t('booking.name')}</label><input {...fieldProps('name')} type="text" maxLength={60} autoComplete="off" placeholder="Demo Traveler" />{errorMessage('name')}</div>
        <div className="booking-field"><label htmlFor="booking-email">{t('booking.email')}</label><input {...fieldProps('email')} type="email" maxLength={120} autoComplete="off" placeholder="traveler@example.com" />{errorMessage('email')}</div>
        <div className="booking-field"><label htmlFor="booking-arrival">{t('booking.arrival')}</label><input {...fieldProps('arrival')} type="date" min={today} max={addDays(bookingEnd(today), -1)} />{errorMessage('arrival')}</div>
        <div className="booking-field"><label htmlFor="booking-departure">{t('booking.departure')}</label><input {...fieldProps('departure')} type="date" min={values.arrival || today} max={bookingEnd(today)} />{errorMessage('departure')}</div>
        <div className="booking-field"><label htmlFor="booking-guests">{t('booking.guests')}</label><select {...fieldProps('guests')}>{Array.from({ length: listing.guests }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select>{errorMessage('guests')}</div>
      </div>
      <BookingPrice listing={listing} arrival={values.arrival} departure={values.departure} today={today} />
      <div className="booking-consent">
        <label htmlFor="booking-accepted"><input id="booking-accepted" name="accepted" type="checkbox" checked={values.accepted} onChange={event => update('accepted', event.target.checked)} required aria-invalid={Boolean(errors.accepted)} aria-describedby={errors.accepted ? 'booking-error-accepted' : undefined} />{t('booking.accepted')}</label>
        {errorMessage('accepted')}
      </div>
      {success && <div className="booking-success" role="status"><CheckCircle2 size={24} aria-hidden="true" /><div><strong>{t('booking.success')}</strong><p>{t('booking.successDescription')}</p></div></div>}
      <div className="booking-buttons"><button className="account-primary" type="submit" disabled={success}>{t('booking.submit')}</button><button className="account-secondary" type="button" onClick={reset}><RotateCcw size={17} aria-hidden="true" />{t('booking.reset')}</button></div>
    </form>
  )
}
