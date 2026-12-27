import { LogIn, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function DemoSessionControl() {
  const { t } = useLanguage()
  const { isAuthenticated } = useAuth()
  return <NavLink className={'demo-session-control' + (isAuthenticated ? ' is-signed-in' : '')}
    to={isAuthenticated ? '/profile' : '/login'}>
    {isAuthenticated ? <UserRound size={17} aria-hidden="true" /> : <LogIn size={17} aria-hidden="true" />}
    <span>{t(isAuthenticated ? 'auth.profile' : 'auth.demoLogin')}</span>
  </NavLink>
}
