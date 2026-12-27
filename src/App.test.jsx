import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'

function show(path = '/') {
  return render(<MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter>)
}

describe('HotelFlow initial routes', () => {
  it('renders the home page and three accommodation types', () => {
    show()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Демалысыңызға лайық орын табыңыз.')
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })
  it('navigates to the catalogue placeholder', async () => {
    show()
    await userEvent.click(screen.getByRole('link', { name: 'Каталогқа өту' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Тұратын орындар')
    expect(screen.getByRole('link', { name: 'Тұратын орындар' })).toHaveAttribute('aria-current', 'page')
  })
  it('offers a way home from an unknown route', async () => {
    show('/unknown')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Бет табылмады')
    await userEvent.click(screen.getByRole('link', { name: 'Басты бетке қайту' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Демалысыңызға лайық орын табыңыз.')
  })
})
