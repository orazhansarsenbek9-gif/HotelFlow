import { Link } from 'react-router-dom'

export default function ComingSoonPage({ title, description }) {
  return <section className="plain-page"><h1>{title}</h1><p>{description}</p><Link className="primary-link" to="/">Басты бетке қайту</Link></section>
}
