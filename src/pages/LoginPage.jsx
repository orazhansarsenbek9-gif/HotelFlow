import { LogIn, UserRound } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getSafeReturnPath } from '../features/auth/returnPath.js'

export default function LoginPage() {
  const { t } = useLanguage()
  const { isAuthenticated, login } = useAuth()
  const { state } = useLocation()
  if (isAuthenticated) return <Navigate to={getSafeReturnPath(state?.from)} replace />
  return (
    <section className="account-login">
      <div className="account-panel">
        <div className="account-icon"><UserRound size={30} aria-hidden="true" /></div>
        <h1>{t('auth.loginTitle')}</h1>
        <p>{t('auth.loginDescription')}</p>
        <div className="account-identity">
          <strong>{t('auth.travelerName')}</strong>
          <span>{t('auth.travelerRole')}</span>
        </div>
        <button className="account-primary" type="button" onClick={login}><LogIn size={19} aria-hidden="true" />{t('auth.demoLogin')}</button>
        <Link className="account-back" to="/stays">{t('auth.continueBrowsing')}</Link>
      </div>
    </section>
  )
}
