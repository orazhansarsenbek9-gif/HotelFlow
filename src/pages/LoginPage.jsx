import { useState } from 'react'
import { LogIn, UserRound, UserPlus } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getSafeReturnPath } from '../features/auth/returnPath.js'
import { TEST_USERNAME, TEST_PASSWORD } from '../features/auth/testAccounts.js'

export default function LoginPage({ registering = false }) {
  const { t } = useLanguage()
  const { isAuthenticated, login, register } = useAuth()
  const { state } = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState(null)
  if (isAuthenticated) return <Navigate to={getSafeReturnPath(state?.from)} replace />
  const submit = event => {
    event.preventDefault()
    if (registering) {
      if (password !== confirmation) { setError('auth.passwordMismatch'); return }
      setError(register(username.trim().toLowerCase(), password))
    } else if (!login(username.trim().toLowerCase(), password)) setError('auth.invalidCredentials')
  }
  return (
    <section className="account-login">
      <form className="account-panel auth-form" aria-label={t(registering ? 'auth.registerTitle' : 'auth.loginTitle')} onSubmit={submit} noValidate autoComplete="off">
        <div className="account-icon"><UserRound size={30} aria-hidden="true" /></div>
        <h1>{t(registering ? 'auth.registerTitle' : 'auth.loginTitle')}</h1>
        <p>{t(registering ? 'auth.registerDescription' : 'auth.loginDescription')}</p>
        <div className="account-identity auth-fixture">
          <span>{t('auth.username')}: <strong>{registering ? 'test-traveler2' : TEST_USERNAME}</strong></span>
          <span>{t('auth.password')}: <strong>{TEST_PASSWORD}</strong></span>
          <button type="button" className="account-secondary" onClick={() => { setUsername(registering ? 'test-traveler2' : TEST_USERNAME); setPassword(TEST_PASSWORD); setConfirmation(TEST_PASSWORD); setError(null) }}>{t('booking.fillSample')}</button>
        </div>
        <div className="booking-field"><label htmlFor="auth-username">{t('auth.username')}</label><input id="auth-username" name="username" value={username} onChange={e => { setUsername(e.target.value); setError(null) }} maxLength={29} autoComplete="off" required /></div>
        <div className="booking-field"><label htmlFor="auth-password">{t('auth.password')}</label><input id="auth-password" name="password" type="password" value={password} onChange={e => { setPassword(e.target.value); setError(null) }} maxLength={64} autoComplete="new-password" required /></div>
        {registering && <div className="booking-field"><label htmlFor="auth-confirmation">{t('auth.confirmPassword')}</label><input id="auth-confirmation" name="confirmation" type="password" value={confirmation} onChange={e => { setConfirmation(e.target.value); setError(null) }} maxLength={64} autoComplete="new-password" required /></div>}
        {error && <span role="alert" className="booking-error">{t(error)}</span>}
        <button className="account-primary" type="submit">{registering ? <UserPlus size={19} aria-hidden="true" /> : <LogIn size={19} aria-hidden="true" />}{t(registering ? 'auth.register' : 'auth.demoLogin')}</button>
        <Link className="account-back" to={registering ? '/login' : '/register'} state={state}>{t(registering ? 'auth.demoLogin' : 'auth.register')}</Link>
        <Link className="account-back" to="/stays">{t('auth.continueBrowsing')}</Link>
      </form>
    </section>
  )
}
