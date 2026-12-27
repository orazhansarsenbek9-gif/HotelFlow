import { Link } from 'react-router-dom'
import { useBookings } from './BookingsContext.jsx'
import { useState } from 'react'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import BookingPrice from './BookingPrice.jsx'
import AvailabilityCalendar from './AvailabilityCalendar.jsx'
import { addDays, bookingEnd } from './availability.js'
import { emptyBooking, localDateString, validateBooking } from './bookingValidation.js'

export default function BookingForm({ listing }) {
  const { t } = useLanguage()
  const { add, occupiedFor } = useBookings()
  const occupied = occupiedFor(listing.id)
  const [values, setValues] = useState(emptyBooking)
  const [touched, setTouched] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [success, setSuccess] = useState(null)
  const [saveError, setSaveError] = useState(false)
  const today = localDateString()
  // Validate continuously to keep the submit button disabled until the form is valid.
  const problems = validateBooking(values, listing.guests, today, listing.id, occupied)
  const isValid = Object.keys(problems).length === 0
  const errors = success ? {} : Object.fromEntries(Object.entries(problems).filter(([field]) => attempted || touched[field]))
  const touch = field => setTouched(previous => ({ ...previous, [field]: true }))
  const update = (field, value) => {
    setValues(previous => ({ ...previous, [field]: value }))
    touch(field)
    setSuccess(null); setSaveError(false)
  }
  const reset = () => {
    setValues(emptyBooking())
    setAttempted(false)
    setTouched({})
    setSuccess(null); setSaveError(false)
  }
  const submit = event => {
    event.preventDefault()
    setAttempted(true)
    if (success) return
    if (!isValid) {
      setSuccess(null); setSaveError(false)
      event.currentTarget.elements.namedItem(Object.keys(problems)[0])?.focus()
      return
    }
    const record = add(listing, values, today)
    if (!record) { setSaveError(true); return }
    setSuccess(record)
  }
  const fieldProps = field => ({
    id: 'booking-' + field, name: field, value: values[field],
    onChange: event => update(field, event.target.value),
    onBlur: () => touch(field),
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? 'booking-error-' + field : undefined,
    required: true,
  })
  const errorMessage = field => errors[field] && <span id={'booking-error-' + field} className="booking-error">{t(errors[field])}</span>
  return (
    <form aria-label={t('booking.formTitle')} className="account-panel booking-form" onSubmit={submit} noValidate>
      <div className="booking-form-head"><h2>{t('booking.formTitle')}</h2><button type="button" className="account-secondary" onClick={() => { setValues(previous => ({ ...previous, name: 'Demo Traveler', email: 'traveler@example.com' })); setSuccess(null); setSaveError(false) }}>{t('booking.fillSample')}</button></div>
      <p>{t('booking.demoNotice')}</p>
      <AvailabilityCalendar listingId={listing.id} today={today} occupied={occupied} arrival={values.arrival} departure={values.departure}
        onChange={(arrival, departure) => { setValues(previous => ({ ...previous, arrival, departure })); touch('arrival'); if (departure) touch('departure'); setSuccess(null); setSaveError(false) }} />
      <div className="booking-field-grid">
        <div className="booking-field"><label htmlFor="booking-name">{t('booking.name')}</label><input {...fieldProps('name')} type="text" maxLength={60} autoComplete="off" placeholder="Demo Traveler" />{errorMessage('name')}</div>
        <div className="booking-field"><label htmlFor="booking-email">{t('booking.email')}</label><input {...fieldProps('email')} type="email" maxLength={120} autoComplete="off" placeholder="traveler@example.com" />{errorMessage('email')}</div>
        <div className="booking-field"><label htmlFor="booking-arrival">{t('booking.arrival')}</label><input {...fieldProps('arrival')} type="date" min={today} max={addDays(bookingEnd(today), -1)} />{errorMessage('arrival')}</div>
        <div className="booking-field"><label htmlFor="booking-departure">{t('booking.departure')}</label><input {...fieldProps('departure')} type="date" min={values.arrival || today} max={bookingEnd(today)} />{errorMessage('departure')}</div>
        <div className="booking-field"><label htmlFor="booking-guests">{t('booking.guests')}</label><select {...fieldProps('guests')}>{Array.from({ length: listing.guests }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select>{errorMessage('guests')}</div>
      </div>
      <BookingPrice listing={listing} arrival={values.arrival} departure={values.departure} today={today} occupied={occupied} savedQuote={success} />
      <div className="booking-consent">
        <label htmlFor="booking-accepted"><input id="booking-accepted" name="accepted" type="checkbox" checked={values.accepted} onChange={event => update('accepted', event.target.checked)} onBlur={() => touch('accepted')} required aria-invalid={Boolean(errors.accepted)} aria-describedby={errors.accepted ? 'booking-error-accepted' : undefined} />{t('booking.accepted')}</label>
        {errorMessage('accepted')}
      </div>
      {saveError && <p className="booking-error" role="alert">{t('booking.saveError')}</p>}
      {success && <div className="booking-success" role="status"><CheckCircle2 size={24} aria-hidden="true" /><div><strong>{t('booking.success')}</strong><p>{t('booking.successDescription')}</p><Link to="/profile" className="account-back">{t('history.title')}</Link></div></div>}
      {!isValid && !success && <p id="booking-submit-help">{t('booking.incomplete')}</p>}
      <div className="booking-buttons"><button className="account-primary" type="submit" disabled={!isValid || Boolean(success)} aria-describedby={!isValid && !success ? "booking-submit-help" : undefined}>{t('booking.submit')}</button><button className="account-secondary" type="button" onClick={reset}><RotateCcw size={17} aria-hidden="true" />{t('booking.reset')}</button></div>
    </form>
  )
}
