import { useLanguage } from '../i18n/LanguageContext.jsx'
import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { t } = useLanguage()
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
