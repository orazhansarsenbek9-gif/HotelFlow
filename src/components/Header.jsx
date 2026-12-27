import { NavLink, Link } from 'react-router-dom'
import { MapPin, Heart } from 'lucide-react'

export default function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand"><span className="brand-mark"><MapPin size={22} aria-hidden="true" /></span>Hotel<span>Flow</span></Link>
        <nav aria-label="Негізгі мәзір">
          <NavLink to="/" end>Басты бет</NavLink>
          <NavLink to="/stays">Тұратын орындар</NavLink>
          <NavLink to="/map">Карта</NavLink>
          <NavLink to="/favorites"><Heart size={17} aria-hidden="true" /> Таңдаулылар</NavLink>
        </nav>
      </div>
    </header>
  )
}
