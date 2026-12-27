import { ArrowRight, Building2, House, Hotel } from 'lucide-react'
import { Link } from 'react-router-dom'

const types = [
  { title: 'Қонақүйлер', description: 'Қала ішінде ыңғайлы демалыс.', Icon: Hotel },
  { title: 'Коттедждер', description: 'Отбасымен және достармен демалыс.', Icon: House },
  { title: 'Пәтерлер', description: 'Тәуліктік жалға берілетін баспана.', Icon: Building2 }
]

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Қазақстан бойынша саяхат</p>
          <h1>Демалысыңызға лайық орын табыңыз.</h1>
          <p className="hero-description">Қонақүйлерді, коттедждерді және пәтерлерді бір жерден іздеуге арналған HotelFlow платформасы.</p>
          <Link className="primary-link" to="/stays">Каталогқа өту <ArrowRight size={19} aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="types-section" aria-labelledby="type-title">
        <h2 id="type-title">Тұратын орын түрлері</h2>
        <div className="type-grid">
          {types.map(({ title, description, Icon }) => (
            <article className="type-card" key={title}>
              <span className="type-icon"><Icon size={24} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <p className="demo-note">Бұл оқу жобасының бастапқы нұсқасы. Нақты брондау мен төлем қарастырылмаған.</p>
    </>
  )
}
