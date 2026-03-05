import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import 'leaflet/dist/leaflet.css'

import { cn } from '../../utils/cn'
import MapPopup from './MapPopup'

// Fix default Leaflet marker icon issue with bundlers (Vite/Webpack)
// The default icon URLs are broken because the bundler rewrites asset paths,
// so we delete the built-in resolver and provide the correct imports.
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const DEFAULT_CENTER = { lat: 6.1725, lng: 1.2314 }
const DEFAULT_ZOOM = 13

export default function MapView({
  properties = [],
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  className,
}) {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      scrollWheelZoom
      className={cn('z-0 h-[500px] w-full rounded-xl', className)}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {properties.map((property) => {
        const { coordinates } = property.location
        if (!coordinates?.lat || !coordinates?.lng) return null

        return (
          <Marker
            key={property.id}
            position={[coordinates.lat, coordinates.lng]}
          >
            <Popup closeButton={false} className="map-popup" minWidth={224}>
              <MapPopup property={property} />
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}
