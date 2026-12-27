import { webcrypto, pbkdf2Sync } from 'node:crypto'
import { TextEncoder } from 'node:util'
import { ACCOUNT_STORAGE_KEY } from './features/auth/localAccounts.js'
import { BOOKINGS_STORAGE_KEY } from './features/booking/bookingHistory.js'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, within, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import App from './App.jsx'
import { addDays, availabilityError, isBlockedNight } from './features/booking/availability.js'
import { localDateString } from './features/booking/dateHelpers.js'
import { getSafeReturnPath } from './features/auth/returnPath.js'
import { THEME_STORAGE_KEY } from './context/ThemeContext.jsx'
import { AUTH_STORAGE_KEY } from './context/AuthContext.jsx'
import { LANGUAGE_STORAGE_KEY } from './i18n/LanguageContext.jsx'
import { translations, translate } from './i18n/translations.js'

import { listings } from './data/listings.js'
import { FAVORITES_STORAGE_KEY } from './features/favorites/favoritesState.js'
import { formatListingPrice } from './features/detail/listingFormatting.js'

function apiResponse(items = listings) {
  return { ok: true, json: async () => ({ items, total: items.length }) }
}

const fixtureUsername = 'classroom-user'
const fixturePassword = 'PracticePass!42'
const fixtureSalt = '00112233445566778899aabbccddeeff'
const fixtureAccount = { username: fixtureUsername, salt: fixtureSalt, verifier: pbkdf2Sync(fixturePassword, Buffer.from(fixtureSalt, 'hex'), 210000, 32, 'sha256').toString('hex') }
async function enterCredentials(username = fixtureUsername, password = fixturePassword, language = 'kk') {
  await userEvent.clear(screen.getByLabelText(language === 'en' ? 'Username' : 'Логин'))
  await userEvent.type(screen.getByLabelText(language === 'en' ? 'Username' : 'Логин'), username)
  await userEvent.clear(screen.getByLabelText(language === 'en' ? 'Password' : 'Құпиясөз'))
  await userEvent.type(screen.getByLabelText(language === 'en' ? 'Password' : 'Құпиясөз'), password)
}
beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify([fixtureAccount]))
  vi.stubGlobal('crypto', webcrypto)
  vi.stubGlobal('TextEncoder', TextEncoder)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async url => {
    if (url === '/api/listings') return apiResponse()
    const requested = String(url).replace('/api/listings/', '')
    const item = listings.find(listing => listing.id === requested)
    return item ? { ok: true, json: async () => ({ item }) } : { ok: false, status: 404 }
  }))
})
afterEach(() => vi.unstubAllGlobals())

function show(path = '/') {
  return render(<MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter>)
}

describe('HotelFlow initial routes', () => {
  it('renders the home page and three accommodation types', () => {
    show()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Жолға шық\.\s*Өз орныңды тап\./)
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })
  it('navigates to the catalog', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: 'Каталогқа өту' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Тұратын орындар')
    expect(screen.getByRole('link', { name: 'Тұратын орындар' })).toHaveAttribute('aria-current', 'page')
  })
  it('passes the selected city to the catalog', async () => {
    show()
    await userEvent.selectOptions(screen.getByLabelText('Қай қалаға барасыз?'), 'aktau')
    await userEvent.click(screen.getByRole('button', { name: 'Орындарды көру' }))
    expect(await screen.findByText('Таңдалған қала:', { exact: true })).toHaveTextContent('Ақтау')
  })
  it('opens a city from the five destination cards', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: /Түркістан/ }))
    expect(await screen.findByText('Таңдалған қала:', { exact: true })).toHaveTextContent('Түркістан')
  })
  it('passes the chosen accommodation type', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: 'Коттедждер бөлімін ашу' }))
    expect(await screen.findByText('Таңдалған түрі:', { exact: true })).toHaveTextContent('Коттедждер')
  })
  it('opens the map preview', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: 'Карта бөлімі' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Карта')
  })
  it('offers a way home from an unknown route', async () => {
    show('/unknown')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Бет табылмады')
    await userEvent.click(screen.getByRole('link', { name: 'Басты бетке қайту' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Жолға шық\.\s*Өз орныңды тап\./)
  })
})

describe('HotelFlow localization', () => {
  it('switches UI to Russian and English, including metadata', async () => {
    show()
    const user = userEvent.setup()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Сайт тілі' }), 'ru')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/В путь\.\s*Найди своё место\./)
    expect(screen.getByRole('link', { name: 'Главная' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Коттеджи' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('ru')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Язык сайта' }), 'en')
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Apartments' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe('HotelFlow — stays in Kazakhstan')
  })
  it('preserves the selected city when language changes', async () => {
    show()
    const user = userEvent.setup()
    await user.selectOptions(screen.getByLabelText('Қай қалаға барасыз?'), 'aktau')
    await user.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(screen.getByLabelText('Where are you going?')).toHaveValue('aktau')
    await user.click(screen.getByRole('button', { name: 'Browse stays' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Stays')
    expect(await screen.findByText('Selected city:', { exact: true })).toHaveTextContent('Aktau')
  })
  it('remembers language on remount and translates the 404 page', async () => {
    const current = show()
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'ru')
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ru')
    current.unmount()
    show('/unknown')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Страница не найдена')
    expect(screen.getByRole('link', { name: 'На главную' })).toBeInTheDocument()
  })
  it('falls back to Kazakh if the saved language is unsupported', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'zz')
    show('/favorites')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Таңдаулылар')
    expect(document.documentElement.lang).toBe('kk')
  })
  it('keeps three complete non-empty translation dictionaries', () => {
    const keys = Object.keys(translations.kk)
    for (const locale of ['ru', 'en']) {
      expect(Object.keys(translations[locale])).toEqual(keys)
      expect(Object.values(translations[locale]).every(value => typeof value === 'string' && value.trim())).toBe(true)
    }
    expect(translate('en', 'types.open', { name: 'Hotels' })).toBe('Browse Hotels')
  })
})

describe('Catalog interactions', () => {
  it('renders all 150 listings in pages of 12', async () => {
    show('/stays')
    expect(await screen.findByText('150 орын табылды')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(12)
    expect(screen.getByText('1 / 13 бет')).toBeInTheDocument()
  })
  it('combines city and type navigation', async () => {
    show('/stays?city=astana')
    expect(await screen.findByText('30 орын табылды')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Пәтерлер' }))
    expect(screen.getByText('10 орын табылды')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.getByRole('link', { name: 'Пәтерлер' })).toHaveAttribute('aria-current', 'page')
  })
  it('moves to the next page and shows only remaining results on the last page', async () => {
    const view = show('/stays?city=shymkent')
    await screen.findByText('30 орын табылды')
    const firstTitle = within(screen.getAllByRole('article')[0]).getByRole('heading', { level: 2 }).textContent
    await userEvent.click(screen.getByRole('link', { name: 'Келесі' }))
    expect(screen.getByText('2 / 3 бет')).toBeInTheDocument()
    expect(within(screen.getAllByRole('article')[0]).getByRole('heading', { level: 2 }).textContent).not.toBe(firstTitle)
    await userEvent.click(screen.getByRole('link', { name: 'Келесі' }))
    expect(screen.getAllByRole('article')).toHaveLength(6)
    expect(screen.getByText('3 / 3 бет')).toBeInTheDocument()
    view.unmount()
  })
  it('translates resident catalog content without losing selection', async () => {
    show('/stays?city=turkistan&type=hotel')
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(await screen.findByText('10 stays found')).toBeInTheDocument()
    expect(await screen.findByText('Selected city:', { exact: true })).toHaveTextContent('Turkistan')
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.getAllByText('/ night')).toHaveLength(10)
    expect(screen.getByText('Sample prices')).toBeInTheDocument()
  })
})

describe('REST catalog states', () => {
  it('shows loading while the request is unresolved, then displays results', async () => {
    let resolveRequest
    vi.mocked(fetch).mockImplementationOnce(() => new Promise(resolve => { resolveRequest = resolve }))
    show('/stays')
    expect(screen.getByRole('status')).toHaveTextContent('Орындар жүктелуде')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/listings', expect.objectContaining({ signal: expect.any(AbortSignal) }))
    resolveRequest(apiResponse())
    expect(await screen.findByText('150 орын табылды')).toBeInTheDocument()
  })
  it('shows the API error and retries successfully', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('Network unavailable'))
    show('/stays')
    expect(await screen.findByRole('alert')).toHaveTextContent('Орындарды жүктеу мүмкін болмады')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Қайта жүктеу' }))
    expect(await screen.findByText('150 орын табылды')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(2)
  })
  it('shows the empty state for a valid empty API response', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(apiResponse([]))
    show('/stays')
    expect(await screen.findByRole('heading', { name: 'Орын табылмады' })).toBeInTheDocument()
    expect(screen.getByText('0 орын табылды')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })
  it('aborts a pending request when the page is unmounted', () => {
    let requestSignal
    vi.mocked(fetch).mockImplementationOnce((url, options) => {
      requestSignal = options.signal
      return new Promise(() => {})
    })
    const view = show('/stays')
    expect(requestSignal.aborted).toBe(false)
    view.unmount()
    expect(requestSignal.aborted).toBe(true)
  })
  it('rejects malformed API data instead of falling back to fixtures', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => ({ items: [{}], total: 1 }) })
    show('/stays')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })
  it('keeps the same fetched data while changing language and city filter', async () => {
    show('/stays')
    await screen.findByText('150 орын табылды')
    await userEvent.click(screen.getByRole('link', { name: 'Ақтау' }))
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(screen.getByText('30 stays found')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})

describe('Search, filters and sort UI', () => {
  it('searches by name without another API request and clears all filters', async () => {
    show('/stays')
    await screen.findByText('150 орын табылды')
    await userEvent.type(screen.getByLabelText('Орындарды іздеу'), 'Көкжиек')
    expect(screen.getByText('15 орын табылды')).toBeInTheDocument()
    expect(within(screen.getAllByRole('article')[0]).getByRole('heading', { level: 2 })).toHaveTextContent('Көкжиек')
    expect(fetch).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: 'Сүзгілерді тазарту' }))
    expect(screen.getByText('150 орын табылды')).toBeInTheDocument()
    expect(screen.getByLabelText('Орындарды іздеу')).toHaveValue('')
  })
  it('retains filter parameters while navigating cities and changing language', async () => {
    show('/stays?type=hotel&rating=4.5&sort=priceAsc')
    await screen.findAllByRole('article')
    await userEvent.click(screen.getByRole('link', { name: 'Астана' }))
    expect(screen.getByLabelText('Ең төменгі рейтинг')).toHaveValue('4.5')
    expect(screen.getByLabelText('Сұрыптау')).toHaveValue('priceAsc')
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(screen.getByLabelText('Minimum rating')).toHaveValue('4.5')
    expect(screen.getByLabelText('Sort by')).toHaveValue('priceAsc')
    expect(screen.getByText('Selected city:', { exact: true })).toHaveTextContent('Astana')
    expect(document.title).toBe('Stays · HotelFlow')
    expect(fetch).toHaveBeenCalledTimes(1)
  })
  it('applies price validation and recovers when ranges are corrected', async () => {
    show('/stays?min=90000&max=10000')
    expect(await screen.findByRole('heading', { name: 'Орын табылмады' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Ең төменгі баға ең жоғары бағадан аспауы керек.')
    expect(screen.getByLabelText('Бағасы, ₸ бастап')).toHaveAttribute('aria-invalid', 'true')
    await userEvent.clear(screen.getByLabelText('Бағасы, ₸ бастап'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getAllByRole('article').length).toBeGreaterThan(0)
  })
  it('sorts results and resets to first page when a filter changes', async () => {
    show('/stays?page=4')
    await screen.findByText('4 / 13 бет')
    await userEvent.selectOptions(screen.getByLabelText('Сұрыптау'), 'priceAsc')
    expect(screen.getByText('1 / 13 бет')).toBeInTheDocument()
    const prices = screen.getAllByRole('article').map(card => Number(card.querySelector('.listing-price strong').textContent.replace(/\D/g, '')))
    expect(prices).toEqual([...prices].sort((a,b) => a-b))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Тұрақ' }))
    expect(screen.getByText('50 орын табылды')).toBeInTheDocument()
    expect(screen.getByText('1 / 5 бет')).toBeInTheDocument()
  })
  it('keeps query, amenities, price and sort when moving to a new page', async () => {
    show('/stays?q=hotel&amenity=wifi&max=50000&sort=priceDesc')
    await screen.findByText('50 орын табылды')
    await userEvent.click(screen.getByRole('link', { name: 'Келесі' }))
    expect(screen.getByText('2 / 5 бет')).toBeInTheDocument()
    expect(screen.getByLabelText('Орындарды іздеу')).toHaveValue('hotel')
    expect(screen.getByLabelText('Бағасы, ₸ дейін')).toHaveValue('50000')
    expect(screen.getByRole('checkbox', { name: 'Wi-Fi' })).toBeChecked()
    expect(screen.getByLabelText('Сұрыптау')).toHaveValue('priceDesc')
  })
})

describe('Dynamic accommodation detail', () => {
  it('opens the selected listing from its catalog card and restores filters and page', async () => {
    show('/stays?city=almaty&q=hotel&sort=priceAsc')
    await screen.findByText('10 орын табылды')
    const first = screen.getAllByRole('article')[0]
    const name = within(first).getByRole('heading', { level: 2 }).textContent
    const imagePath = within(first).getByRole('img').getAttribute('src')
    const link = within(first).getByRole('link', { name: /толығырақ/ })
    const path = link.getAttribute('href')
    await userEvent.click(link)
    const heading = await screen.findByRole('heading', { name, level: 1 })
    expect(heading).toBeInTheDocument()
    expect(screen.getByRole('img')).toHaveAttribute('src', imagePath)
    expect(fetch).toHaveBeenCalledWith('/api' + path.replace('/stays/', '/listings/'), expect.objectContaining({ signal: expect.any(AbortSignal) }))
    await userEvent.click(screen.getByRole('link', { name: 'Каталогқа қайту' }))
    expect(await screen.findByText('10 орын табылды')).toBeInTheDocument()
    expect(screen.getByLabelText('Орындарды іздеу')).toHaveValue('hotel')
    expect(screen.getByLabelText('Сұрыптау')).toHaveValue('priceAsc')
  })
  it.each(['almaty-hotel-01', 'aktau-cottage-01', 'astana-apartment-01'])('loads direct URL %s with correct data', async id => {
    const item = listings.find(entry => entry.id === id)
    show('/stays/' + id)
    const title = translate('kk', item.nameKey) + ' · ' + translate('kk', `city.${item.cityId}.name`)
    expect(await screen.findByRole('heading', { name: title, level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('img')).toHaveAttribute('src', item.image)
    expect(screen.getByText(translate('kk', item.descriptionKey))).toBeInTheDocument()
    expect(document.title).toBe(title + ' · HotelFlow')
    expect(screen.getByRole('link', { name: 'Ұқсас орындарды көру' })).toHaveAttribute('href', `/stays?city=${item.cityId}&type=${item.typeId}`)
  })
  it('returns a friendly 404 for a missing listing', async () => {
    show('/stays/not-a-listing')
    expect(await screen.findByRole('heading', { name: 'Нысан табылмады', level: 1 })).toBeInTheDocument()
    expect(document.title).toBe('Нысан табылмады · HotelFlow')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
  it('displays a localized retry state and recovers after API failure', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: false, status: 503 })
    show('/stays/almaty-hotel-01')
    expect(await screen.findByRole('alert')).toHaveTextContent('Нысанды жүктеу мүмкін болмады')
    await userEvent.click(screen.getByRole('button', { name: 'Қайта жүктеу' }))
    expect(await screen.findByRole('heading', { name: 'Таңғы шуақ · Алматы', level: 1 })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(screen.getByRole('heading', { name: 'Morning Light · Almaty', level: 1 })).toBeInTheDocument()
    expect(document.title).toBe('Morning Light · Almaty · HotelFlow')
    expect(fetch).toHaveBeenCalledTimes(2)
  })
  it('rejects an API response for the wrong listing ID', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => ({ item: listings[0] }) })
    show('/stays/aktau-cottage-01')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
  it('aborts an obsolete detail request on URL change without flashing previous data', async () => {
    let firstSignal, resolveFirst
    vi.mocked(fetch).mockImplementationOnce((url, options) => {
      firstSignal = options.signal
      return new Promise(resolve => { resolveFirst = resolve })
    })
    function GoNext() {
      const navigate = useNavigate()
      return <button onClick={() => navigate('/stays/aktau-cottage-01')}>Next listing</button>
    }
    render(<MemoryRouter initialEntries={['/stays/almaty-hotel-01']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><GoNext /><App /></MemoryRouter>)
    expect(screen.getByRole('status')).toHaveTextContent('Нысан жүктелуде')
    await userEvent.click(screen.getByRole('button', { name: 'Next listing' }))
    expect(firstSignal.aborted).toBe(true)
    expect(await screen.findByRole('heading', { name: 'Таңғы шуақ · Ақтау', level: 1 })).toBeInTheDocument()
    await act(async () => resolveFirst({ ok: true, json: async () => ({ item: listings[0] }) }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Таңғы шуақ · Ақтау')
  })
  it('preserves page number on return from a listing', async () => {
    show('/stays?city=almaty&page=2')
    await screen.findByText('2 / 3 бет')
    await userEvent.click(within(screen.getAllByRole('article')[0]).getByRole('link'))
    await screen.findByRole('heading', { name: 'Нысан туралы' })
    await userEvent.click(screen.getByRole('link', { name: 'Каталогқа қайту' }))
    expect(await screen.findByText('2 / 3 бет')).toBeInTheDocument()
  })
})

describe('interactive map', () => {
  it('renders five real Leaflet city markers and opens a city by clicking a marker', async () => {
    show('/map')
    const map = await screen.findByRole('region', { name: 'Интерактивті карта' })
    const marker = within(map).getByRole('button', { name: /^Алматы · 30 орын ·/ })
    expect(map.querySelectorAll('.hotel-map-marker')).toHaveLength(5)
    await userEvent.click(marker)
    expect(screen.getByLabelText('Қаланы таңдау')).toHaveValue('almaty')
    expect(map.querySelectorAll('.map-stay-marker')).toHaveLength(30)
    await userEvent.selectOptions(screen.getByLabelText('Тұратын орын түрі'), 'cottage')
    expect(map.querySelectorAll('.map-stay-marker')).toHaveLength(10)
    await userEvent.selectOptions(screen.getByLabelText('Қаланы таңдау'), '')
    expect(map.querySelectorAll('.map-city-marker')).toHaveLength(5)
    expect(within(map).getByRole('button', { name: /^Алматы · 10 орын ·/ })).toBeInTheDocument()
  })
  it('selects a location from the list and opens its detail page', async () => {
    show('/map?city=aktau&type=apartment')
    const side = await screen.findByRole('complementary', { name: 'Нысанды таңдау' })
    await userEvent.click(within(side).getAllByRole('button')[0])
    const preview = screen.getByRole('article', { name: 'Таңдалған нысан' })
    expect(within(side).getAllByRole('button')[0]).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(within(preview).getByRole('link', { name: 'Толығырақ' }))
    expect(await screen.findByRole('link', { name: 'Картадан көру' })).toHaveAttribute('href', '/map?city=aktau&listing=aktau-apartment-01')
  })
  it('restores a location from a direct link and closes the preview', async () => {
    show('/map?city=astana&listing=astana-hotel-02')
    expect(await screen.findByRole('article', { name: 'Таңдалған нысан' })).toBeInTheDocument()
    expect(document.querySelectorAll('.map-stay-marker.is-selected')).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Таңдауды жабу' }))
    expect(screen.queryByRole('article', { name: 'Таңдалған нысан' })).not.toBeInTheDocument()
  })
  it('localizes the map and keeps the selected city', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en')
    show('/map?city=shymkent')
    expect(await screen.findByRole('region', { name: 'Interactive map' })).toBeInTheDocument()
    expect(screen.getByLabelText('Choose city')).toHaveValue('shymkent')
    expect(screen.getByRole('heading', { name: 'Map', level: 1 })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText(translate('en', 'app.language')), 'ru')
    expect(screen.getByLabelText('Выберите город')).toHaveValue('shymkent')
    expect(screen.getByRole('region', { name: 'Интерактивная карта' })).toBeInTheDocument()
  })
  it('renders an API error and retries', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 500 })
    show('/map')
    expect(await screen.findByRole('alert')).toHaveTextContent('Орындарды жүктеу мүмкін болмады')
    await userEvent.click(screen.getByRole('button', { name: 'Қайта жүктеу' }))
    expect(await screen.findByRole('region', { name: 'Интерактивті карта' })).toBeInTheDocument()
  })
})

describe('map price labels', () => {
  it('displays the minimum of every city on the map and changes it with the category', async () => {
    show('/map')
    const map = await screen.findByRole('region', { name: 'Интерактивті карта' })
    function expectCityPrices(typeId) {
      for (const cityId of ['almaty', 'astana', 'shymkent', 'aktau', 'turkistan']) {
        const price = Math.min(...listings.filter(item => item.cityId === cityId && (!typeId || item.typeId === typeId)).map(item => item.pricePerNight))
        expect(map.querySelector('.map-city-' + cityId + ' .map-marker-price').textContent).toBe(formatListingPrice(price, 'kk') + ' ₸ бастап')
      }
    }
    expectCityPrices('')
    await userEvent.selectOptions(screen.getByLabelText('Тұратын орын түрі'), 'cottage')
    expectCityPrices('cottage')
  })
  it('matches each marker price to its API listing and shows selection price', async () => {
    show('/map?city=aktau&type=hotel')
    const map = await screen.findByRole('region', { name: 'Интерактивті карта' })
    const markerPrices = Array.from(map.querySelectorAll('.map-stay-marker'), marker => marker.textContent)
    const matches = listings.filter(item => item.cityId === 'aktau' && item.typeId === 'hotel')
    expect(markerPrices).toEqual(matches.map(item => formatListingPrice(item.pricePerNight, 'kk') + ' ₸'))
    await userEvent.click(map.querySelector('.map-stay-marker'))
    const preview = screen.getByRole('article', { name: 'Таңдалған нысан' })
    expect(preview.querySelector('.map-preview-price strong').textContent).toBe(markerPrices[0])
    expect(map.querySelector('.map-stay-marker.is-selected').textContent).toBe(markerPrices[0])
  })
  it('filters by URL budget, keeps it when choosing a city and passes it to catalog', async () => {
    show('/map?type=hotel&max=20000')
    const map = await screen.findByRole('region', { name: 'Интерактивті карта' })
    expect(screen.getByLabelText('Тәуліктік бюджет')).toHaveValue('20000')
    await userEvent.selectOptions(screen.getByLabelText('Қаланы таңдау'), 'aktau')
    const count = listings.filter(item => item.cityId === 'aktau' && item.typeId === 'hotel' && item.pricePerNight <= 20000).length
    expect(map.querySelectorAll('.map-stay-marker')).toHaveLength(count)
    expect(screen.getByLabelText('Тәуліктік бюджет')).toHaveValue('20000')
    expect(within(document.querySelector('.map-toolbar')).getByRole('link', { name: 'Тұратын орындар' })).toHaveAttribute('href', '/stays?city=aktau&type=hotel&max=20000')
    await userEvent.selectOptions(screen.getByLabelText('Тәуліктік бюджет'), '')
    expect(map.querySelectorAll('.map-stay-marker')).toHaveLength(10)
  })
  it('displays unavailable city and empty city for a tight budget', async () => {
    show('/map?type=cottage&max=10000')
    const map = await screen.findByRole('region', { name: 'Интерактивті карта' })
    expect(map.querySelectorAll('.map-city-empty')).toHaveLength(5)
    expect(map.querySelector('.map-city-almaty .map-marker-price')).toHaveTextContent('Орын жоқ')
    await userEvent.selectOptions(screen.getByLabelText('Қаланы таңдау'), 'almaty')
    expect(map.querySelectorAll('.map-stay-marker')).toHaveLength(0)
    expect(screen.getByText('Орын табылмады')).toBeInTheDocument()
  })
  it('reformats city price when changing language without refetching', async () => {
    show('/map')
    const map = await screen.findByRole('region', { name: 'Интерактивті карта' })
    const min = Math.min(...listings.filter(item => item.cityId === 'almaty').map(item => item.pricePerNight))
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(map.querySelector('.map-city-almaty .map-marker-price').textContent).toBe('From ' + formatListingPrice(min, 'en') + ' ₸')
    await userEvent.selectOptions(screen.getByLabelText(translate('en', 'app.language')), 'ru')
    expect(map.querySelector('.map-city-almaty .map-marker-price').textContent).toBe('от ' + formatListingPrice(min, 'ru') + ' ₸')
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})

describe('favorites and comparison', () => {
  const getNav = () => screen.getByRole('navigation', { name: 'Негізгі мәзір' })
  it('saves two stays in catalog and removes one from favorites', async () => {
    show('/stays?city=almaty&type=hotel')
    const cards = await screen.findAllByRole('article')
    for (const card of cards.slice(0, 2)) await userEvent.click(within(card).getByRole('button', { name: 'Таңдаулыларға қосу' }))
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)).favoriteIds).toEqual(['almaty-hotel-01', 'almaty-hotel-02'])
    await userEvent.click(within(getNav()).getByRole('link', { name: 'Таңдаулылар' }))
    const saved = await screen.findAllByRole('article')
    expect(saved).toHaveLength(2)
    await userEvent.click(within(saved[0]).getByRole('button', { name: 'Таңдаулылардан алып тастау' }))
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)).favoriteIds).toEqual(['almaty-hotel-02'])
  })
  it('persists favorites across remount and shares state with detail', async () => {
    const first = show('/stays/almaty-hotel-01')
    await userEvent.click(await screen.findByRole('button', { name: 'Таңдаулыларға қосу' }))
    first.unmount()
    show('/favorites')
    const item = await screen.findByRole('article')
    expect(within(item).getByRole('button', { name: 'Таңдаулылардан алып тастау' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(item).getByRole('link')).toHaveAttribute('href', '/stays/almaty-hotel-01')
  })
  it('shares map selection with favorites and comparison', async () => {
    show('/map?city=astana&listing=astana-hotel-02')
    const preview = await screen.findByRole('article', { name: 'Таңдалған нысан' })
    await userEvent.click(within(preview).getByRole('button', { name: 'Таңдаулыларға қосу' }))
    await userEvent.click(within(preview).getByRole('button', { name: 'Салыстыруға қосу' }))
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY))).toEqual({ favoriteIds: ['astana-hotel-02'], compareIds: ['astana-hotel-02'] })
  })
  it('limits comparison to four, opens the table, removes a column and clears it', async () => {
    show('/stays?city=almaty&type=hotel')
    const cards = await screen.findAllByRole('article')
    for (const card of cards.slice(0, 4)) await userEvent.click(within(card).getByRole('button', { name: 'Салыстыруға қосу' }))
    expect(within(cards[4]).getByRole('button', { name: 'Салыстыруға қосу' })).toBeDisabled()
    expect(within(cards[0]).getByRole('button', { name: 'Салыстырудан алып тастау' })).toBeEnabled()
    await userEvent.click(within(getNav()).getByRole('link', { name: 'Салыстыру' }))
    const table = await screen.findByRole('table', { name: 'Нысандарды салыстыру кестесі' })
    expect(within(table).getAllByRole('columnheader')).toHaveLength(5)
    expect(within(table).getAllByRole('rowheader')).toHaveLength(8)
    const price = Math.min(...listings.slice(0, 4).map(item => item.pricePerNight))
    expect(table.querySelector('.compare-best').parentElement.textContent).toContain(formatListingPrice(price, 'kk') + ' ₸')
    await userEvent.click(within(table).getAllByRole('button', { name: 'Салыстырудан алып тастау' })[0])
    expect(within(table).getAllByRole('columnheader')).toHaveLength(4)
    await userEvent.click(screen.getByRole('button', { name: 'Салыстыруды тазарту' }))
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)).compareIds).toEqual([])
  })
  it('restores comparison, changes language and keeps the same IDs', async () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify({ favoriteIds: [], compareIds: ['almaty-hotel-01', 'aktau-apartment-01'] }))
    show('/compare')
    await screen.findByRole('table')
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(screen.getByRole('heading', { name: 'Compare', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Accommodation comparison table' })).toBeInTheDocument()
    expect(document.title).toBe('Compare · HotelFlow')
    await userEvent.selectOptions(screen.getByLabelText('Website language'), 'ru')
    expect(screen.getByRole('heading', { name: 'Сравнение', level: 1 })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)).compareIds).toEqual(['almaty-hotel-01', 'aktau-apartment-01'])
  })
  it('recovers from corrupt saved storage', async () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, '{broken')
    show('/favorites')
    expect(screen.getByRole('heading', { name: 'Әзірге сақталған орындар жоқ' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)).favoriteIds).toEqual([])
  })
})

describe('route accessibility', () => {
  it('moves focus to main content when navigating between routes', async () => {
    show('/')
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Негізгі мазмұнға өту' })).toHaveFocus()
    await userEvent.click(screen.getByRole('link', { name: 'Каталогқа өту' }))
    expect(screen.getByRole('main')).toHaveFocus()
    expect(scrollTo).toHaveBeenCalled()
  })
  it('does not steal focus when editing a query filter', async () => {
    show('/stays')
    await screen.findAllByRole('article')
    const input = screen.getByRole('searchbox')
    await userEvent.type(input, 'Алматы')
    expect(input).toHaveFocus()
    expect(input).toHaveValue('Алматы')
  })
})

describe('compound filter tabs', () => {
  it('keeps the two controlled groups independent while composing child links', async () => {
    show('/stays?city=aktau&type=hotel')
    const cities = screen.getByRole('navigation', { name: translate('kk', 'catalog.cityFilter') })
    const types = screen.getByRole('navigation', { name: translate('kk', 'catalog.typeFilter') })
    expect(within(cities).getByRole('link', { name: 'Ақтау' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(within(types).getByRole('link', { name: translate('kk', 'type.cottage.title') }))
    expect(within(cities).getByRole('link', { name: 'Ақтау' })).toHaveAttribute('aria-current', 'page')
    expect(within(types).getByRole('link', { name: 'Коттедждер' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('theme and demo session contexts', () => {
  it('switches theme, updates the root and restores it after a remount', async () => {
    const first = show('/')
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    await userEvent.click(screen.getByRole('button', { name: 'Қараңғы режим' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(screen.getByRole('button', { name: 'Жарық режим' })).toHaveAttribute('aria-pressed', 'true')
    first.unmount()
    show('/stays')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    await userEvent.click(screen.getByRole('button', { name: 'Жарық режим' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })
  it('retains theme through navigation and language changes', async () => {
    show('/')
    await userEvent.click(screen.getByRole('button', { name: 'Қараңғы режим' }))
    await userEvent.click(screen.getByRole('link', { name: 'Каталогқа өту' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(screen.getByRole('button', { name: 'Light mode' })).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })
  it('creates a fictional session, restores it and clears it on logout', async () => {
    const first = show('/')
    await userEvent.click(screen.getByRole('link', { name: 'Кіру' }))
    await enterCredentials()
    await userEvent.click(screen.getByRole('button', { name: 'Кіру' }))
    expect(await screen.findByRole('heading', { name: 'Жеке кабинет', level: 1 })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY))).toEqual({ id: fixtureUsername, role: 'traveler' })
    first.unmount()
    show('/profile')
    await userEvent.click(screen.getByRole('button', { name: 'Шығу' }))
    expect(screen.getByRole('button', { name: 'Кіру' })).toBeInTheDocument()
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull()
  })
  it('recovers invalid theme and rejects a forged or malformed session', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'invalid')
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'admin', password: 'not-real' }))
    show('/')
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(screen.getByRole('link', { name: 'Кіру' })).toBeInTheDocument()
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull()
  })
  it('does not change existing favorites or language when signing out', async () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify({ favoriteIds: ['almaty-hotel-01'], compareIds: [] }))
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en')
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    show('/')
    await userEvent.click(screen.getByRole('link', { name: 'Sign in' }))
    await enterCredentials(fixtureUsername, fixturePassword, 'en')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }))
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)).favoriteIds).toEqual(['almaty-hotel-01'])
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })
})

describe('protected profile pages', () => {
  it('redirects a guest to sign in and restores the requested profile', async () => {
    show('/profile?view=saved')
    expect(await screen.findByRole('heading', { name: 'HotelFlow жүйесіне кіру' })).toBeInTheDocument()
    await enterCredentials()
    await userEvent.click(screen.getByRole('button', { name: 'Кіру' }))
    expect(await screen.findByRole('heading', { name: 'Жеке кабинет', level: 1 })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Жеке кабинет · HotelFlow'))
  })
  it('redirects signed-in visitors away from login and shows saved counts', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify({ favoriteIds: ['almaty-hotel-01'], compareIds: ['almaty-hotel-01', 'astana-hotel-01'] }))
    show('/login')
    expect(await screen.findByRole('heading', { name: 'Жеке кабинет', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Таңдаулылар 1' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Салыстыру 2' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'ru')
    expect(screen.getByRole('heading', { name: 'Личный кабинет', level: 1 })).toBeInTheDocument()
  })
  it('permits only internal protected return paths', () => {
    expect(getSafeReturnPath('/profile?view=saved#top')).toBe('/profile?view=saved#top')
    for (const invalid of ['https://example.com', '//example.com', '/login', '/profile/other', null, {}]) {
      expect(getSafeReturnPath(invalid)).toBe('/profile')
    }
  })
})

describe('demo booking form', () => {
  it('opens booking from details and returns after demo login', async () => {
    show('/stays/almaty-hotel-01')
    await userEvent.click(await screen.findByRole('link', { name: 'Брондау' }))
    expect(await screen.findByRole('heading', { name: 'HotelFlow жүйесіне кіру' })).toBeInTheDocument()
    await enterCredentials()
    await userEvent.click(screen.getByRole('button', { name: 'Кіру' }))
    expect(await screen.findByRole('form', { name: 'Брондау деректері' })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Брондау · HotelFlow'))
  })
  it('validates inline, clears corrected errors, accepts demo and resets', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    show('/booking/almaty-hotel-01')
    const form = await screen.findByRole('form')
    await userEvent.click(within(form).getByRole('button', { name: 'Брондауды растау' }))
    expect(within(form).getByLabelText('Үлгі аты')).toHaveAttribute('aria-invalid', 'true')
    expect(within(form).getByLabelText('Үлгі аты')).toHaveFocus()
    await userEvent.click(within(form).getByRole('button', { name: 'Үлгіні толтыру' }))
    expect(within(form).getByLabelText('Үлгі email')).toHaveAttribute('aria-invalid', 'false')
    const today = localDateString()
    let arrival = today
    while (availabilityError('almaty-hotel-01', arrival, addDays(arrival, 2), today)) arrival = addDays(arrival, 1)
    await userEvent.type(within(form).getByLabelText('Келу күні'), arrival)
    await userEvent.type(within(form).getByLabelText('Кету күні'), addDays(arrival, 2))
    expect(screen.getByTestId('booking-total').textContent).toBe(formatListingPrice(listings[0].pricePerNight * 2, 'kk') + ' ₸')
    await userEvent.selectOptions(within(form).getByLabelText('Қонақ саны'), '2')
    await userEvent.click(within(form).getByRole('checkbox'))
    await userEvent.click(within(form).getByRole('button', { name: 'Брондауды растау' }))
    expect(within(form).getByRole('status')).toHaveTextContent('Өтінім сәтті сақталды')
    expect(Object.values(localStorage).join(' ')).not.toContain('traveler@example.com')
    await userEvent.click(within(form).getByRole('button', { name: 'Тазарту' }))
    expect(within(form).getByLabelText('Үлгі аты')).toHaveValue('')
    expect(screen.getByTestId('booking-total')).toHaveTextContent('—')
    expect(within(form).queryByRole('status')).not.toBeInTheDocument()
  })
  it('localizes the booking form and handles missing listings', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    const first = show('/booking/almaty-hotel-01')
    await screen.findByRole('form')
    await userEvent.selectOptions(screen.getByLabelText('Сайт тілі'), 'en')
    expect(screen.getByRole('form', { name: 'Booking details' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Website language'), 'ru')
    expect(screen.getByRole('form', { name: 'Данные бронирования' })).toBeInTheDocument()
    first.unmount()
    show('/booking/invalid')
    expect(await screen.findByRole('heading', { name: translate('ru', 'detail.notFound') })).toBeInTheDocument()
  })
})


describe('demo availability calendar', () => {
  it('shows blocked nights, selects a valid range and rejects crossing a blocked night', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    show('/booking/almaty-hotel-01')
    const calendar = await screen.findByRole('region', { name: 'Бос күндер күнтізбесі' })
    await userEvent.click(within(calendar).getByRole('button', { name: 'Келесі ай' }))
    const blocked = calendar.querySelector('button[data-blocked="true"]')
    expect(blocked).toBeDisabled()
    const blockedDay = blocked.dataset.date
    const start = addDays(blockedDay, -1)
    const findDay = day => calendar.querySelector(`button[data-date="${day}"]`)
    expect(findDay(start)).not.toBeDisabled()
    await userEvent.click(findDay(start))
    expect(screen.getByLabelText('Келу күні')).toHaveValue(start)
    await userEvent.click(findDay(addDays(blockedDay, 1)))
    expect(within(calendar).getByRole('alert')).toHaveTextContent(translate('kk', 'booking.errorUnavailable'))
    expect(screen.getByLabelText('Кету күні')).toHaveValue('')
    await userEvent.click(findDay(blockedDay))
    expect(screen.getByLabelText('Кету күні')).toHaveValue(blockedDay)
    expect(within(calendar).queryByRole('alert')).not.toBeInTheDocument()
    expect(findDay(start)).toHaveAttribute('aria-pressed', 'true')
    expect(findDay(blockedDay)).toHaveAttribute('aria-pressed', 'true')
  })
  it('rejects a blocked night typed into the native date fields', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    show('/booking/almaty-hotel-01')
    const form = await screen.findByRole('form')
    let day = localDateString()
    while (!isBlockedNight('almaty-hotel-01', day)) day = addDays(day, 1)
    await userEvent.click(within(form).getByRole('button', { name: 'Үлгіні толтыру' }))
    await userEvent.type(within(form).getByLabelText('Келу күні'), day)
    await userEvent.type(within(form).getByLabelText('Кету күні'), addDays(day, 1))
    await userEvent.click(within(form).getByRole('checkbox'))
    await userEvent.click(within(form).getByRole('button', { name: 'Брондауды растау' }))
    expect(within(form).getByLabelText('Кету күні')).toHaveAttribute('aria-invalid', 'true')
    expect(within(form).getByText(translate('kk', 'booking.errorUnavailable'))).toBeInTheDocument()
    expect(within(form).queryByRole('status')).not.toBeInTheDocument()
  })
})


describe('local login and registration', () => {
  it('rejects wrong password and accepts the registered credentials', async () => {
    show('/login')
    expect(screen.queryByRole('button', { name: 'Үлгіні толтыру' })).not.toBeInTheDocument()
    await enterCredentials(fixtureUsername, 'incorrect')
    await userEvent.click(screen.getByRole('button', { name: 'Кіру' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Логин немесе құпиясөз дұрыс емес.')
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull()
    await enterCredentials()
    await userEvent.click(screen.getByRole('button', { name: 'Кіру' }))
    expect(await screen.findByRole('heading', { name: 'Жеке кабинет', level: 1 })).toBeInTheDocument()
  })
  it('registers custom credentials, signs out and signs in after remount without storing password', async () => {
    const first = show('/register')
    const username = 'sapar2027'
    const password = 'Fictional!72'
    await enterCredentials(username, password)
    await userEvent.type(screen.getByLabelText('Құпиясөзді қайталаңыз'), password)
    await userEvent.click(screen.getByRole('button', { name: 'Тіркелу' }))
    expect(await screen.findByRole('heading', { name: username })).toBeInTheDocument()
    expect(Object.values(localStorage).join(' ')).not.toContain(password)
    await userEvent.click(screen.getByRole('button', { name: 'Шығу' }))
    first.unmount()
    show('/login')
    await enterCredentials(username, password)
    await userEvent.click(screen.getByRole('button', { name: 'Кіру' }))
    expect(await screen.findByRole('heading', { name: username })).toBeInTheDocument()
  })
  it('rejects duplicate username and mismatched password confirmation', async () => {
    show('/register')
    await enterCredentials()
    await userEvent.click(screen.getByRole('button', { name: 'Тіркелу' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Құпиясөздер сәйкес келмейді.')
    await userEvent.type(screen.getByLabelText('Құпиясөзді қайталаңыз'), fixturePassword)
    await userEvent.click(screen.getByRole('button', { name: 'Тіркелу' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Бұл логин бұрын тіркелген.')
  })
})

describe('local booking history', () => {
  it('stores a booking, reloads history, cancels and releases occupied nights', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    const first = show('/booking/almaty-hotel-01')
    const form = await screen.findByRole('form')
    const today = localDateString()
    let arrival = today
    while (availabilityError('almaty-hotel-01', arrival, addDays(arrival, 1), today)) arrival = addDays(arrival, 1)
    await userEvent.click(within(form).getByRole('button', { name: 'Үлгіні толтыру' }))
    await userEvent.type(within(form).getByLabelText('Келу күні'), arrival)
    await userEvent.type(within(form).getByLabelText('Кету күні'), addDays(arrival, 1))
    await userEvent.click(within(form).getByRole('checkbox'))
    await userEvent.click(within(form).getByRole('button', { name: 'Брондауды растау' }))
    expect(await within(form).findByRole('status')).toHaveTextContent('Өтінім сәтті сақталды')
    expect(JSON.parse(localStorage.getItem(BOOKINGS_STORAGE_KEY))).toHaveLength(1)
    await userEvent.click(within(form).getByRole('link', { name: 'Брондау тарихы' }))
    expect(await screen.findByText('Белсенді')).toBeInTheDocument()
    first.unmount()
    const second = show('/profile')
    expect(screen.getByText('Белсенді')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Брондаудан бас тарту' }))
    await userEvent.click(screen.getByRole('button', { name: 'Иә, бас тарту' }))
    expect(screen.getByText('Бас тартылды')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(BOOKINGS_STORAGE_KEY))[0].status).toBe('cancelled')
    second.unmount()
    show('/booking/almaty-hotel-01')
    await screen.findByRole('form')
    const input = screen.getByLabelText('Келу күні')
    await userEvent.type(input, arrival)
    expect(screen.getByLabelText('Кету күні')).toHaveValue('')
  })
  it('does not show records belonging to another account', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([{ id: 'other-id', ownerId: 'someone-else', listingId: 'almaty-hotel-01', arrival: '2027-01-01', departure: '2027-01-02', nights: 1, nightlyRate: 10000, total: 10000, guests: 1, status: 'confirmed' }]))
    show('/profile')
    expect(screen.getByText('Әзірге брондаулар жоқ.')).toBeInTheDocument()
  })
})

describe('owner management panel', () => {
  it('redirects guest and denies traveler access', async () => {
    const guest = show('/admin')
    expect(await screen.findByRole('heading', { name: 'HotelFlow жүйесіне кіру' })).toBeInTheDocument()
    guest.unmount()
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'traveler' }))
    show('/admin')
    expect(screen.getByRole('heading', { name: 'Қолжетімділік шектелген' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Нысандар' })).not.toBeInTheDocument()
  })
  it('rejects a role in session that differs from account role', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'owner' }))
    show('/admin')
    expect(await screen.findByRole('heading', { name: 'HotelFlow жүйесіне кіру' })).toBeInTheDocument()
  })
  it('registers an owner and opens the panel from profile', async () => {
    show('/register')
    await enterCredentials('practice-owner', 'Fictional!72')
    await userEvent.type(screen.getByLabelText('Құпиясөзді қайталаңыз'), 'Fictional!72')
    await userEvent.selectOptions(screen.getByLabelText('Аккаунт түрі'), 'owner')
    await userEvent.click(screen.getByRole('button', { name: 'Тіркелу' }))
    expect(await screen.findByRole('heading', { name: 'practice-owner' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY)).role).toBe('owner')
    await userEvent.click(screen.getByRole('link', { name: 'Басқару панелі' }))
    expect(await screen.findByRole('heading', { name: 'Басқару панелі' })).toBeInTheDocument()
    expect(await screen.findByText('Нәтиже саны: 150')).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Қала'), 'almaty')
    await userEvent.selectOptions(screen.getByLabelText('Нысан түрі'), 'hotel')
    expect(screen.getByText('Нәтиже саны: 10')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Нысанды іздеу'), 'almaty-hotel-01')
    expect(screen.getByText('Нәтиже саны: 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })
  it('shows anonymized booking records to owner and cancels local request', async () => {
    localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify([{ ...fixtureAccount, role: 'owner' }]))
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: fixtureUsername, role: 'owner' }))
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([{ id: 'other-id', ownerId: 'another-user', listingId: 'almaty-hotel-01', arrival: '2027-01-01', departure: '2027-01-02', nights: 1, nightlyRate: 10000, total: 10000, guests: 1, status: 'confirmed' }]))
    show('/admin')
    await userEvent.click(await screen.findByRole('button', { name: 'Брондау тарихы' }))
    expect(await within(await screen.findByRole('article')).findByText('Белсенді')).toBeInTheDocument()
    expect(screen.queryByText('another-user')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Брондаудан бас тарту' }))
    await userEvent.click(screen.getByRole('button', { name: 'Иә, бас тарту' }))
    expect(within(screen.getByRole('article')).getByText('Бас тартылды')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(BOOKINGS_STORAGE_KEY))[0].status).toBe('cancelled')
    await userEvent.selectOptions(screen.getByLabelText('Өтінім күйі'), 'confirmed')
    expect(screen.getByText('Нәтиже табылмады.')).toBeInTheDocument()
  })
})
