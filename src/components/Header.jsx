import { useLanguage } from '../i18n/LanguageContext.jsx'
import ThemeSwitcher from './ThemeSwitcher.jsx'
import DemoSessionControl from './DemoSessionControl.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import { NavLink, Link } from 'react-router-dom'
import { MapPin, Heart, Scale } from 'lucide-react'

import { useFavorites } from '../features/favorites/FavoritesContext.jsx'

export default function Header() {
  const { t } = useLanguage()
  const { favoriteIds, compareIds } = useFavorites()
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand"><span className="brand-mark"><MapPin size={22} aria-hidden="true" /></span>Hotel<span>Flow</span></Link>
        <nav aria-label={t('nav.label')}>
          <NavLink to="/" end>{t('nav.home')}</NavLink>
          <NavLink to="/stays">{t('nav.stays')}</NavLink>
          <NavLink to="/map">{t('nav.map')}</NavLink>
          <NavLink to="/favorites"><Heart size={17} aria-hidden="true" /> {t('nav.favorites')}{favoriteIds.length > 0 && <span className="nav-count" aria-hidden="true">{favoriteIds.length}</span>}</NavLink>
          <NavLink to="/compare"><Scale size={17} aria-hidden="true" />{t('nav.compare')}{compareIds.length > 0 && <span className="nav-count" aria-hidden="true">{compareIds.length}</span>}</NavLink>
        </nav>
        <div className="header-tools">
          <LanguageSwitcher />
          <ThemeSwitcher />
          <DemoSessionControl />
        </div>
      </div>
    </header>
  )
}
