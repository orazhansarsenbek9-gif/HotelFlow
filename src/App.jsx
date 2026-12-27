import { LanguageProvider } from './i18n/LanguageContext.jsx'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import CatalogPreviewPage from './pages/CatalogPreviewPage.jsx'
import ListingDetailPage from './pages/ListingDetailPage.jsx'
import ComingSoonPage from './pages/ComingSoonPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <LanguageProvider>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="stays" element={<CatalogPreviewPage />} />
        <Route path="stays/:id" element={<ListingDetailPage />} />
        <Route path="map" element={<ComingSoonPage titleKey="nav.map" descriptionKey="map.preview" />} />
        <Route path="favorites" element={<ComingSoonPage titleKey="nav.favorites" descriptionKey="favorites.preview" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </LanguageProvider>
  )
}
