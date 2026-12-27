import { useState } from 'react'
import { Star, MessageSquare, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { formatListingRating } from '../detail/listingFormatting.js'
import { useReviews } from './ReviewsContext.jsx'
import { reviewSummary } from './reviewState.js'

const stars = [1, 2, 3, 4, 5]

function ReviewForm({ listingId, ownReview }) {
  const { t } = useLanguage()
  const { saveReview, deleteReview } = useReviews()
  const [rating, setRating] = useState(ownReview?.rating || 0)
  const [comment, setComment] = useState(ownReview?.comment || '')
  const [message, setMessage] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const submit = event => {
    event.preventDefault()
    const error = saveReview(listingId, rating, comment)
    setMessage({ error: !!error, key: error || 'review.saved' })
    setConfirming(false)
  }
  const remove = () => {
    const error = deleteReview(listingId)
    setMessage({ error: !!error, key: error || 'review.deleted' })
    if (!error) { setRating(0); setComment('') }
    setConfirming(false)
  }
  return <form className="review-form" aria-label={t('review.form')} onSubmit={submit} noValidate>
    <h3>{t(ownReview ? 'review.editTitle' : 'review.form')}</h3>
    <fieldset className="review-stars-field">
      <legend>{t('review.chooseRating')}</legend>
      <div className="review-stars">
        {stars.map(value => <label key={value} className={value <= rating ? 'is-filled' : ''}>
          <input type="radio" name="review-rating" value={value} checked={rating === value} onChange={() => { setRating(value); setMessage(null) }} aria-label={t('review.star', { count: value })} aria-invalid={message?.key === 'review.ratingRequired' || undefined} />
          <Star size={29} aria-hidden="true" fill={value <= rating ? 'currentColor' : 'none'} />
        </label>)}
        <strong aria-hidden="true">{rating || '—'} / 5</strong>
      </div>
    </fieldset>
    <label className="review-comment">{t('review.comment')}
      <textarea value={comment} onChange={event => { setComment(event.target.value); setMessage(null) }} maxLength={500} rows={4} aria-invalid={message?.key === 'review.commentRequired' || undefined} placeholder={t('review.placeholder')} />
    </label>
    <div className="review-meta"><span>{t('review.privacy')}</span><span>{comment.length}/500</span></div>
    {message && <p className={message.error ? 'review-error' : 'review-success'} role={message.error ? 'alert' : 'status'}>{t(message.key)}</p>}
    <div className="review-actions">
      <button type="submit" className="account-primary">{t(ownReview ? 'review.update' : 'review.publish')}</button>
      {ownReview && !confirming && <button type="button" className="account-secondary" onClick={() => setConfirming(true)}>{t('review.delete')}</button>}
      {ownReview && confirming && <div className="review-confirm"><span>{t('review.confirmDelete')}</span><button type="button" className="account-secondary" onClick={remove}>{t('review.confirm')}</button><button type="button" className="account-secondary" onClick={() => setConfirming(false)}>{t('review.cancel')}</button></div>}
    </div>
  </form>
}

export default function ListingReviews({ listing }) {
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const { getReviews } = useReviews()
  const [limit, setLimit] = useState(5)
  const rows = getReviews(listing.id)
  const { count, average } = reviewSummary(rows)
  const ownReview = rows.find(row => row.userId === user?.id)
  const formatDate = timestamp => new Intl.DateTimeFormat({ kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-GB' }[language], { dateStyle: 'medium' }).format(timestamp)
  return <section className="detail-section reviews-section" aria-labelledby="listing-reviews">
    <div className="review-heading"><div><h2 id="listing-reviews">{t('review.title')}</h2><p>{t('review.count', { count })}</p></div>
      {count > 0 && <div className="review-average"><Star size={20} fill="currentColor" aria-hidden="true" /><strong>{formatListingRating(average, language)}</strong><span>/ 5</span></div>}
    </div>
    {count > 0 && <div className="review-distribution" aria-label={t('review.distribution')}>
      {[...stars].reverse().map(value => {
        const number = rows.filter(row => row.rating === value).length
        return <div className="review-distribution-row" key={value}><span>{value} ★</span><meter min={0} max={count} value={number} aria-label={t('review.starCount', { stars: value, count: number })} /><span>{number}</span></div>
      })}
    </div>}
    {!user ? <div className="review-gate"><MessageSquare size={22} aria-hidden="true" /><p>{t('review.loginPrompt')}</p><Link className="account-secondary" to="/login" state={{ from: '/stays/' + listing.id }}>{t('review.login')}</Link></div>
      : user.role !== 'traveler' ? <p>{t('review.travelerOnly')}</p>
        : <ReviewForm key={user.id + ':' + listing.id} listingId={listing.id} ownReview={ownReview} />}
    {count === 0 ? <p className="review-empty">{t('review.empty')}</p> : <div className="review-list">
      {rows.slice(0, limit).map(row => <div className="review-card" key={row.userId}>
        <div className="review-card-heading"><span className="review-avatar"><UserRound size={18} aria-hidden="true" /></span><div><strong>{t(row.userId === user?.id ? 'review.you' : 'review.guest')}</strong><time dateTime={new Date(row.updatedAt).toISOString()}>{formatDate(row.updatedAt)}</time></div>
          <span className="review-card-stars" aria-label={t('review.star', { count: row.rating })}>{stars.map(value => <Star key={value} size={15} fill={value <= row.rating ? 'currentColor' : 'none'} aria-hidden="true" />)}</span>
        </div>
        <p>{row.comment}</p>
      </div>)}
      {rows.length > limit && <button className="account-secondary" type="button" onClick={() => setLimit(old => old + 5)}>{t('review.more')}</button>}
    </div>}
  </section>
}
