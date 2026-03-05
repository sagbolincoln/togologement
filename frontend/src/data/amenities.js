import {
  Wifi, Wind, Car, Waves, TreePine, Shield,
  Zap, Droplets, Sofa, Fence, CookingPot, WashingMachine
} from 'lucide-react'

export const amenitiesConfig = {
  wifi: { icon: Wifi, labelKey: 'amenities.wifi' },
  ac: { icon: Wind, labelKey: 'amenities.ac' },
  parking: { icon: Car, labelKey: 'amenities.parking' },
  pool: { icon: Waves, labelKey: 'amenities.pool' },
  garden: { icon: TreePine, labelKey: 'amenities.garden' },
  security: { icon: Shield, labelKey: 'amenities.security' },
  generator: { icon: Zap, labelKey: 'amenities.generator' },
  water_tank: { icon: Droplets, labelKey: 'amenities.water_tank' },
  furnished: { icon: Sofa, labelKey: 'amenities.furnished' },
  balcony: { icon: Fence, labelKey: 'amenities.balcony' },
  kitchen: { icon: CookingPot, labelKey: 'amenities.kitchen' },
  laundry: { icon: WashingMachine, labelKey: 'amenities.laundry' },
}

export const amenitiesList = Object.keys(amenitiesConfig)
