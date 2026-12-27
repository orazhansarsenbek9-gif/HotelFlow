import { useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { translate } from '../../i18n/translations.js'
import { destinations, stayTypes } from '../../data/destinations.js'
import { AMENITIES, PLACEHOLDER, validImage } from './catalogOverrides.js'

const codes = ['kk', 'ru', 'en']
const langNames = { kk: 'Қазақша', ru: 'Русский', en: 'English' }
function initial(item) {
  return {
    names: item?.names || Object.fromEntries(codes.map(code => [code, item ? translate(code, item.nameKey) : ''])),
    descriptions: item?.descriptions || Object.fromEntries(codes.map(code => [code, item ? translate(code, item.descriptionKey) : ''])),
    cityId: item?.cityId || 'almaty', typeId: item?.typeId || 'hotel', areaKey: item?.areaKey || 'listing.area.1',
    pricePerNight: item?.pricePerNight || '', guests: item?.guests || 2, bedrooms: item?.bedrooms ?? 1,
    amenities: item?.amenities || [], image: item?.image || PLACEHOLDER,
  }
}
export default function ListingEditor({ item, onSave, onClose }) {
  const { t } = useLanguage()
  const [values, setValues] = useState(() => initial(item))
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const patch = (key, value) => { setValues(old => ({ ...old, [key]: value })); setError('') }
  const textField = (key, code, value) => setValues(old => ({ ...old, [key]: { ...old[key], [code]: value } }))
  const select = (key, label, options) => <label className="booking-field">{t(label)}<select value={values[key]} onChange={e => patch(key, e.target.value)}>{options.map(([val, title]) => <option key={val} value={val}>{title}</option>)}</select></label>
  const number = (key, label, min, max) => <label className="booking-field">{t(label)}<input type="number" required min={min} max={max} step="1" value={values[key]} onChange={e => patch(key, e.target.value)} /></label>
  const upload = e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 220000) { setError('admin.imageError'); return }
    const reader = new FileReader()
    setReading(true)
    reader.onload = () => { setReading(false); if (validImage(reader.result)) patch('image', reader.result); else setError('admin.imageError') }
    reader.onerror = () => { setReading(false); setError('admin.imageError') }
    reader.readAsDataURL(file)
  }
  return <form className="admin-editor" aria-label={t(item ? 'admin.edit' : 'admin.create')} onSubmit={e => {
    e.preventDefault()
    if (reading) return
    const result = onSave(values, item?.id)
    if (result) setError(result)
  }}>
    <h2>{t(item ? 'admin.edit' : 'admin.create')}</h2>
    <div className="admin-editor-grid">
      {codes.map(code => <fieldset key={code}><legend>{langNames[code]}</legend>
        <label className="booking-field">{t('admin.name')} ({code.toUpperCase()})<input required={code === 'kk'} maxLength={100} value={values.names[code]} onChange={e => { textField('names', code, e.target.value); setError('') }} /></label>
        <label className="booking-field">{t('admin.description')} ({code.toUpperCase()})<textarea required={code === 'kk'} maxLength={800} rows="3" value={values.descriptions[code]} onChange={e => { textField('descriptions', code, e.target.value); setError('') }} /></label>
      </fieldset>)}
    </div>
    <div className="admin-editor-grid">
      {select('cityId', 'admin.city', destinations.map(city => [city.id, t('city.' + city.id + '.name')]))}
      {select('typeId', 'admin.type', stayTypes.map(type => [type.id, t('type.' + type.id + '.title')]))}
      {select('areaKey', 'detail.location', Array.from({ length: 5 }, (_, i) => ['listing.area.' + (i+1), t('listing.area.' + (i+1))]))}
      {number('pricePerNight', 'detail.nightlyPrice', 1, 9999999)}
      {number('guests', 'detail.capacity', 1, 100)}
      {number('bedrooms', 'detail.bedrooms', 0, 50)}
    </div>
    <fieldset><legend>{t('filter.amenities')}</legend><div className="admin-amenities">{AMENITIES.map(a => <label key={a}><input type="checkbox" checked={values.amenities.includes(a)} onChange={e => patch('amenities', e.target.checked ? [...values.amenities, a] : values.amenities.filter(x => x !== a))} /> {t('listing.amenity.' + a)}</label>)}</div></fieldset>
    <div className="admin-photo"><img src={values.image} alt="" /><label className="booking-field">{t('admin.photo')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} /><small>JPEG / PNG / WebP · 220 KB</small></label></div>
    {error && <p role="alert">{t(error)}</p>}
    <div className="admin-editor-actions"><button disabled={reading} className="account-primary" type="submit">{t('admin.save')}</button><button className="account-secondary" type="button" onClick={onClose}>{t('admin.close')}</button></div>
  </form>
}
