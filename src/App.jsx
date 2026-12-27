import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import ComingSoonPage from './pages/ComingSoonPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="stays" element={<ComingSoonPage title="Тұратын орындар" description="Қалалар бойынша қонақүйлер, коттедждер және пәтерлер каталогы кейін қосылады." />} />
        <Route path="map" element={<ComingSoonPage title="Карта" description="Бағасы көрсетілген интерактивті карта келесі кезеңдерде жасалады." />} />
        <Route path="favorites" element={<ComingSoonPage title="Таңдаулылар" description="Ұнаған орындарды сақтау функциясы кейін қосылады." />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
