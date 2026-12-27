import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const mainRef = useRef(null)
  const previousPath = useRef(pathname)
  // Route changes should start at the main content; query-only filters must retain focus.
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  useEffect(() => {
    if (/^\/stays\/[^/]+\/?$/.test(pathname)) return
    if (/^\/booking\/[^/]+\/?$/.test(pathname)) { document.title = t('booking.title') + ' · HotelFlow'; return }
    const routes = { '/stays': 'nav.stays', '/map': 'nav.map', '/favorites': 'nav.favorites', '/compare': 'nav.compare', '/login': 'auth.loginTitle', '/register': 'auth.registerTitle', '/profile': 'auth.profile', '/admin': 'admin.title' }
    document.title = pathname === '/' ? t('app.title') : `${t(routes[pathname.replace(/\/$/, '')] || 'notFound.title')} · HotelFlow`
  }, [pathname, t])
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{t('app.skip')}</a>
      <Header />
      <main ref={mainRef} id="main-content" className="container main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
