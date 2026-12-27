import { Link, Outlet } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n/LanguageContext.jsx'
export default function OwnerRoute() {
  const { user } = useAuth()
  const { t } = useLanguage()
  if (user?.role === 'owner') return <Outlet />
  return <section className="account-panel admin-denied"><ShieldAlert size={36} aria-hidden="true" /><h1>{t('admin.denied')}</h1><p>{t('admin.deniedDescription')}</p><Link className="account-primary" to="/profile">{t('auth.profile')}</Link></section>
}
