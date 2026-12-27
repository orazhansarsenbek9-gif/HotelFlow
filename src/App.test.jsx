import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { LANGUAGE_STORAGE_KEY } from './i18n/LanguageContext.jsx'
import { translations, translate } from './i18n/translations.js'

beforeEach(() => localStorage.clear())

function show(path = '/') {
  return render(<MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter>)
}

describe('HotelFlow initial routes', () => {
  it('renders the home page and three accommodation types', () => {
    show()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Жолға шық\.\s*Өз орныңды тап\./)
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })
  it('navigates to the catalogue placeholder', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: 'Каталогқа өту' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Тұратын орындар')
    expect(screen.getByRole('link', { name: 'Тұратын орындар' })).toHaveAttribute('aria-current', 'page')
  })
  it('passes the selected city to the catalogue preview', async () => {
    show()
    await userEvent.selectOptions(screen.getByLabelText('Қай қалаға барасыз?'), 'aktau')
    await userEvent.click(screen.getByRole('button', { name: 'Орындарды көру' }))
    expect(screen.getByText('Ақтау', { exact: true })).toBeInTheDocument()
  })
  it('opens a city from the five destination cards', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: /Түркістан/ }))
    expect(screen.getByText('Түркістан', { exact: true })).toBeInTheDocument()
  })
  it('passes the chosen accommodation type', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: 'Коттедждер бөлімін ашу' }))
    expect(screen.getByText('Коттедждер', { exact: true })).toBeInTheDocument()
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
    expect(screen.getByText('Aktau', { exact: true })).toBeInTheDocument()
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
