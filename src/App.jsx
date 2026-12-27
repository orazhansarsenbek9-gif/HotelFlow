import { ReviewsProvider } from './features/reviews/ReviewsContext.jsx'
import { CatalogOverridesProvider } from './features/admin/CatalogOverridesContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { BookingsProvider } from './features/booking/BookingsContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { LanguageProvider } from './i18n/LanguageContext.jsx'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import CatalogPreviewPage from './pages/CatalogPreviewPage.jsx'
import ListingDetailPage from './pages/ListingDetailPage.jsx'
import MapPage from './pages/MapPage.jsx'
import FavoritesPage from './pages/FavoritesPage.jsx'
import ComparePage from './pages/ComparePage.jsx'
import { FavoritesProvider } from './features/favorites/FavoritesContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import BookingPage from './pages/BookingPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import OwnerRoute from './components/OwnerRoute.jsx'
import AdminPage from './pages/AdminPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <BookingsProvider>
            <FavoritesProvider>
              <CatalogOverridesProvider>
                <ReviewsProvider>
                  <Routes>
                    <Route element={<Layout />}>
                      <Route index element={<HomePage />} />
                      <Route path="stays" element={<CatalogPreviewPage />} />
                      <Route path="stays/:id" element={<ListingDetailPage />} />
                      <Route path="map" element={<MapPage />} />
                      <Route path="favorites" element={<FavoritesPage />} />
                      <Route path="compare" element={<ComparePage />} />
                      <Route path="login" element={<LoginPage key="login" />} />
                      <Route path="register" element={<LoginPage key="register" registering />} />
                      <Route element={<ProtectedRoute />}>
                        <Route path="profile" element={<ProfilePage />} />
                        <Route path="booking/:id" element={<BookingPage />} />
                        <Route element={<OwnerRoute />}>
                          <Route path="admin" element={<AdminPage />} />
                        </Route>
                      </Route>
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Routes>
                </ReviewsProvider>
              </CatalogOverridesProvider>
            </FavoritesProvider>
          </BookingsProvider>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  )
}
