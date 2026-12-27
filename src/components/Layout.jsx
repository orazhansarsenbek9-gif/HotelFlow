import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  useEffect(() => {
    if (/^\/stays\/[^/]+\/?$/.test(pathname)) return
    const routes = { '/stays': 'nav.stays', '/map': 'nav.map', '/favorites': 'nav.favorites', '/compare': 'nav.compare' }
    document.title = pathname === '/' ? t('app.title') : `${t(routes[pathname.replace(/\/$/, '')] || 'notFound.title')} · HotelFlow`
  }, [pathname, t])
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{t('app.skip')}</a>
      <Header />
      <main id="main-content" className="container main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
