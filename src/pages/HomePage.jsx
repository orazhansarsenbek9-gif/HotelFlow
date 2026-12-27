import { useLanguage } from '../i18n/LanguageContext.jsx'
import HomeHero from '../features/home/HomeHero.jsx'
import DestinationGrid from '../features/home/DestinationGrid.jsx'
import StayTypes from '../features/home/StayTypes.jsx'
import MapInvitation from '../features/home/MapInvitation.jsx'

export default function HomePage() {
  const { t } = useLanguage()
  return (
    <>
      <HomeHero />
      <DestinationGrid />
      <StayTypes />
      <MapInvitation />
      <p className="demo-note">{t('home.demo')}</p>
    </>
  )
}
