import { useState } from 'react'
import { LogIn, UserRound, UserPlus } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getSafeReturnPath } from '../features/auth/returnPath.js'
import { normalizeUsername } from '../features/auth/localAccounts.js'

export default function LoginPage({ registering = false }) {
  const { t } = useLanguage()
  const { isAuthenticated, login, register } = useAuth()
  const { state } = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [role, setRole] = useState('traveler')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  if (isAuthenticated) return <Navigate to={getSafeReturnPath(state?.from)} replace />
  const submit = async event => {
    event.preventDefault()
    if (busy) return
    if (registering && password !== confirmation) { setError('auth.passwordMismatch'); return }
    setBusy(true)
    const result = await (registering ? register(normalizeUsername(username), password, role) : login(normalizeUsername(username), password))
    setError(result)
    setBusy(false)
  }
  return (
    <section className="account-login">
      <form className="account-panel auth-form" aria-label={t(registering ? 'auth.registerTitle' : 'auth.loginTitle')} onSubmit={submit} noValidate autoComplete="off">
        <div className="account-icon"><UserRound size={30} aria-hidden="true" /></div>
        <h1>{t(registering ? 'auth.registerTitle' : 'auth.loginTitle')}</h1>
        <p>{t(registering ? 'auth.registerDescription' : 'auth.loginDescription')}</p>
        <div className="booking-field"><label htmlFor="auth-username">{t('auth.username')}</label><input id="auth-username" name="username" value={username} onChange={e => { setUsername(e.target.value); setError(null) }} maxLength={32} autoComplete="off" required /></div>
        <div className="booking-field"><label htmlFor="auth-password">{t('auth.password')}</label><input id="auth-password" name="password" type="password" value={password} onChange={e => { setPassword(e.target.value); setError(null) }} maxLength={64} autoComplete="new-password" required /></div>
        {registering && <div className="booking-field"><label htmlFor="auth-confirmation">{t('auth.confirmPassword')}</label><input id="auth-confirmation" name="confirmation" type="password" value={confirmation} onChange={e => { setConfirmation(e.target.value); setError(null) }} maxLength={64} autoComplete="new-password" required /></div>}
        {registering && <div className="booking-field"><label htmlFor="auth-role">{t('auth.accountRole')}</label><select id="auth-role" value={role} onChange={event => setRole(event.target.value)}><option value="traveler">{t('auth.travelerRole')}</option><option value="owner">{t('auth.ownerRole')}</option></select><p>{t('auth.roleNote')}</p></div>}
        {error && <span role="alert" className="booking-error">{t(error)}</span>}
        <button className="account-primary" type="submit" disabled={busy}>{registering ? <UserPlus size={19} aria-hidden="true" /> : <LogIn size={19} aria-hidden="true" />}{t(registering ? 'auth.register' : 'auth.demoLogin')}</button>
        <Link className="account-back" to={registering ? '/login' : '/register'} state={state}>{t(registering ? 'auth.demoLogin' : 'auth.register')}</Link>
        <Link className="account-back" to="/stays">{t('auth.continueBrowsing')}</Link>
      </form>
    </section>
  )
}
