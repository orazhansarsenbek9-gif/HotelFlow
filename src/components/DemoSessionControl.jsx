import { LogIn, LogOut } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function DemoSessionControl() {
  const { t } = useLanguage()
  const { isAuthenticated, login, logout } = useAuth()
  return <button type="button" className={'demo-session-control' + (isAuthenticated ? ' is-signed-in' : '')}
    onClick={isAuthenticated ? logout : login}>
    {isAuthenticated ? <LogOut size={17} aria-hidden="true" /> : <LogIn size={17} aria-hidden="true" />}
    <span>{t(isAuthenticated ? 'auth.demoLogout' : 'auth.demoLogin')}</span>
  </button>
}
