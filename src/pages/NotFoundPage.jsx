import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return <section className="plain-page"><p className="eyebrow">404</p><h1>Бет табылмады</h1><p>Бұл мекенжай бойынша бет жоқ.</p><Link className="primary-link" to="/">Басты бетке қайту</Link></section>
}
