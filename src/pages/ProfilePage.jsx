import BookingHistory from '../features/booking/BookingHistory.jsx'
import { LayoutDashboard, Heart, Scale, UserRound, LogOut, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavorites } from '../features/favorites/FavoritesContext.jsx'

export default function ProfilePage() {
  const { t } = useLanguage()
  const { user, logout } = useAuth()
  const { favoriteIds, compareIds } = useFavorites()
  return (
    <section className="account-profile">
      <h1>{t('auth.profile')}</h1>
      <div className="account-panel profile-identity">
        <div className="account-icon"><UserRound size={30} aria-hidden="true" /></div>
        <div><h2>{user.id}</h2><p>{t(user.role === 'owner' ? 'auth.ownerRole' : 'auth.travelerRole')}</p></div>
        <button type="button" className="account-secondary" onClick={logout}><LogOut size={18} aria-hidden="true" />{t('auth.demoLogout')}</button>
      </div>
      <div className="profile-links">
        <Link to="/favorites" className="account-panel profile-shortcut">
          <Heart size={24} aria-hidden="true" />
          <span>{t('nav.favorites')}</span><strong>{favoriteIds.length}</strong>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <Link to="/compare" className="account-panel profile-shortcut">
          <Scale size={24} aria-hidden="true" />
          <span>{t('nav.compare')}</span><strong>{compareIds.length}</strong>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      {user.role === 'owner' && <Link className="account-primary" to="/admin"><LayoutDashboard size={18} aria-hidden="true" />{t('admin.title')}<ArrowRight size={18} aria-hidden="true" /></Link>}
      <BookingHistory />
      <Link to="/stays" className="account-primary">{t('auth.continueBrowsing')}<ArrowRight size={18} aria-hidden="true" /></Link>
    </section>
  )
}
