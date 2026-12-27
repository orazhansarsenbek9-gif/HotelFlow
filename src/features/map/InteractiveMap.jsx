import { useEffect, useRef, useState, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Plus, Minus, Maximize } from 'lucide-react'
import { formatListingPrice } from '../detail/listingFormatting.js'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

const countryCenter = [48, 66]
const testMode = import.meta.env.MODE === 'test'

function addMarker(layer, coordinates, label, content, variant, selected, onClick) {
  const element = document.createElement('span')
  element.className = `map-marker-content ${variant}${selected ? ' is-selected' : ''}`
  if (typeof content === 'string') {
    element.textContent = content
  } else {
    const cityName = document.createElement('span')
    cityName.className = 'map-marker-city-name'
    cityName.textContent = content.name
    const cityPrice = document.createElement('strong')
    cityPrice.className = 'map-marker-price'
    cityPrice.textContent = content.price
    element.append(cityName, cityPrice)
  }
  const marker = L.marker(coordinates, {
    icon: L.divIcon({ className: 'hotel-map-marker', html: element, iconSize: [1, 1], iconAnchor: [0, 0] }),
    title: label, alt: label, keyboard: true, riseOnHover: true,
    zIndexOffset: selected ? 1000 : 0,
  }).addTo(layer)
  marker.on('click', onClick)
  const node = marker.getElement()
  node?.setAttribute('aria-label', label)
  node?.setAttribute('aria-pressed', String(selected))
  node?.addEventListener('keydown', event => {
    if (event.key === ' ') { event.preventDefault(); onClick() }
  })
}

export default function InteractiveMap({ cities, stays, cityId, selectedId, onCity, onStay }) {
  const { t, language } = useLanguage()
  const container = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(null)
  const [tileError, setTileError] = useState(false)

  useEffect(() => {
    const map = L.map(container.current, { zoomControl: false, scrollWheelZoom: false, minZoom: 3, maxZoom: 17 })
      .setView(countryCenter, 4)
    mapRef.current = map
    markersRef.current = L.layerGroup().addTo(map)
    // Tests exercise real Leaflet markers without making external tile requests.
    if (!testMode) {
      const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom: 19, updateWhenIdle: true, keepBuffer: 1,
      })
      tiles.on('loading', () => setTileError(false))
      tiles.on('tileerror', () => setTileError(true))
      tiles.addTo(map)
    }
    const resize = () => map.invalidateSize({ pan: false })
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    observer?.observe(container.current)
    window.addEventListener('resize', resize)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', resize)
      map.remove()
      mapRef.current = null
      markersRef.current = null
    }
  }, [])

  const resetView = useCallback(() => {
    const map = mapRef.current
    if (!map) return
    const city = cities.find(item => item.id === cityId)
    const coordinates = cityId
      ? stays.map(item => [item.coordinates.lat, item.coordinates.lng])
      : cities.map(item => item.center)
    if (coordinates.length > 1) map.fitBounds(coordinates, { padding: cityId ? [46, 30] : [55, 65], maxZoom: cityId ? 14 : 5, animate: false })
    else map.setView(coordinates[0] || city?.center || countryCenter, cityId ? 12 : 4, { animate: false })
  }, [cities, stays, cityId])

  useEffect(() => { resetView() }, [resetView])

  useEffect(() => {
    const selected = stays.find(item => item.id === selectedId)
    if (selected && !testMode) mapRef.current?.panInside([selected.coordinates.lat, selected.coordinates.lng], {
      padding: [40, 40], animate: false,
    })
  }, [stays, selectedId])

  useEffect(() => {
    const layer = markersRef.current
    if (!layer) return
    layer.clearLayers()
    if (!cityId) {
      cities.forEach(city => {
        const name = t(`city.${city.id}.name`)
        const price = city.minPrice === null ? t('map.noPrice') : t('map.fromPrice', { price: formatListingPrice(city.minPrice, language) })
        const label = `${name} · ${t('map.count', { count: city.count })} · ${price}`
        addMarker(layer, city.center, label, { name, price }, `map-city-marker map-city-${city.id}${city.count === 0 ? ' map-city-empty' : ''}`, false, () => onCity(city.id))
      })
    } else {
      stays.forEach(stay => {
        const price = `${formatListingPrice(stay.pricePerNight, language)} ₸`
        const label = `${t(stay.nameKey)} · ${t(`listing.type.${stay.typeId}`)} · ${price} ${t('listing.night')}`
        addMarker(layer, [stay.coordinates.lat, stay.coordinates.lng], label, price, `map-stay-marker map-legend-${stay.typeId}`, stay.id === selectedId, () => onStay(stay.id))
      })
    }
  }, [cities, stays, cityId, selectedId, onCity, onStay, t, language])

  return (
    <div className="map-frame">
      <div className="map-canvas" ref={container} role="region" aria-label={t('map.region')} />
      <div className="map-controls">
        <button type="button" aria-label={t('map.zoomIn')} title={t('map.zoomIn')} onClick={() => mapRef.current?.zoomIn()}><Plus size={20} /></button>
        <button type="button" aria-label={t('map.zoomOut')} title={t('map.zoomOut')} onClick={() => mapRef.current?.zoomOut()}><Minus size={20} /></button>
        <button type="button" aria-label={t('map.resetView')} title={t('map.resetView')} onClick={resetView}><Maximize size={18} /></button>
      </div>
      {tileError && <p className="map-tile-error" role="status">{t('map.tileError')}</p>}
    </div>
  )
}
