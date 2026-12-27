import { useLanguage } from '../i18n/LanguageContext.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import { NavLink, Link } from 'react-router-dom'
import { MapPin, Heart } from 'lucide-react'

export default function Header() {
  const { t } = useLanguage()
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand"><span className="brand-mark"><MapPin size={22} aria-hidden="true" /></span>Hotel<span>Flow</span></Link>
        <nav aria-label={t('nav.label')}>
          <NavLink to="/" end>{t('nav.home')}</NavLink>
          <NavLink to="/stays">{t('nav.stays')}</NavLink>
          <NavLink to="/map">{t('nav.map')}</NavLink>
          <NavLink to="/favorites"><Heart size={17} aria-hidden="true" /> {t('nav.favorites')}</NavLink>
        </nav>
        <LanguageSwitcher />
      </div>
    </header>
  )
}
