import HomeHero from '../features/home/HomeHero.jsx'
import DestinationGrid from '../features/home/DestinationGrid.jsx'
import StayTypes from '../features/home/StayTypes.jsx'
import MapInvitation from '../features/home/MapInvitation.jsx'

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <DestinationGrid />
      <StayTypes />
      <MapInvitation />
    </>
  )
}
