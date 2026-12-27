import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { bookingEnd, isBlockedNight, monthCells, monthStart, selectCalendarDay, shiftMonth } from './availability.js'
import { isCalendarDate } from './dateHelpers.js'

const locales = { kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-GB' }
export default function AvailabilityCalendar({ listingId, today, arrival, departure, onChange, occupied = new Set() }) {
  const { language, t } = useLanguage()
  const [month, setMonth] = useState(() => isCalendarDate(arrival) ? monthStart(arrival) : monthStart(today))
  const [message, setMessage] = useState(null)
  const end = bookingEnd(today)
  const first = monthStart(today)
  const last = monthStart(end)
  useEffect(() => {
    if (isCalendarDate(arrival) && arrival >= today && arrival < end) setMonth(monthStart(arrival))
  }, [arrival, today, end])
  useEffect(() => { setMessage(null) }, [arrival, departure])
  const format = (date, options) => new Intl.DateTimeFormat(locales[language] || 'kk-KZ', { ...options, timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'))
  const select = day => {
    const result = selectCalendarDay(listingId, { arrival, departure }, day, today, occupied)
    if (result.error) setMessage(result.error)
    else {
      setMessage(null)
      onChange(result.arrival, result.departure)
    }
  }
  return <section className="availability-calendar" aria-labelledby="availability-heading">
    <h3 id="availability-heading">{t('booking.calendarTitle')}</h3>
    <p>{t(arrival && !departure ? 'booking.pickDeparture' : 'booking.pickArrival')}</p>
    <div className="calendar-toolbar">
      <button type="button" className="calendar-nav" aria-label={t('booking.previousMonth')} disabled={month <= first} onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={20} aria-hidden="true" /></button>
      <strong aria-live="polite">{format(month, { month: 'long', year: 'numeric' })}</strong>
      <button type="button" className="calendar-nav" aria-label={t('booking.nextMonth')} disabled={month >= last} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={20} aria-hidden="true" /></button>
    </div>
    <div className="calendar-grid">
      {Array.from({ length: 7 }, (_, index) => <span className="calendar-weekday" key={'week-' + index}>{format('2024-01-0' + (index + 1), { weekday: 'short' })}</span>)}
      {monthCells(month).map((day, index) => {
        if (!day) return <span key={'blank-' + index} aria-hidden="true" />
        const past = day < today || day > end
        const blocked = isBlockedNight(listingId, day) || occupied.has(day)
        const start = day === arrival
        const finish = day === departure
        const range = arrival && departure && day > arrival && day < departure
        const checkoutCandidate = Boolean(isCalendarDate(arrival) && !departure && day > arrival)
        const disabled = past || (!checkoutCandidate && (blocked || day === end))
        const label = format(day, { dateStyle: 'full' }) + ' · ' + t(start ? 'booking.arrival' : finish ? 'booking.departure' : blocked ? 'booking.unavailableNight' : 'booking.availableNight')
        return <button key={day} type="button" className={'calendar-day' + (blocked ? ' unavailable' : '') + (start || finish ? ' endpoint' : '') + (range ? ' in-range' : '')}
          data-date={day} data-blocked={String(blocked)} aria-label={label} aria-pressed={Boolean(start || finish || range)} disabled={disabled}
          onClick={() => select(day)}>{Number(day.slice(-2))}</button>
      })}
    </div>
    <div className="calendar-legend">
      <span><i className="calendar-swatch available" />{t('booking.availableNight')}</span>
      <span><i className="calendar-swatch unavailable" />{t('booking.unavailableNight')}</span>
      <span><i className="calendar-swatch selected" />{t('booking.selectedDates')}</span>
    </div>
    <p className="calendar-caption">{t('booking.calendarNote')}</p>
    {message && <p className="booking-error" role="alert">{t(message)}</p>}
  </section>
}
