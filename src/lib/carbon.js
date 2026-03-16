// Carbon calculation constants
// Source: IEA / Greenpeace Cloud Storage Estimates
const KWH_PER_GB_PER_YEAR = 0.0175       // kWh per GB stored per year (cloud avg)
const CARBON_INTENSITY_G_PER_KWH = 475   // gCO2 per kWh (global average grid)
const KG_CO2_PER_KM_CAR = 0.170          // kg CO2 per km (avg petrol car)
const KG_CO2_PER_HOUR_NETFLIX = 0.036    // kg CO2 per hour of HD streaming
const KG_CO2_PER_FLIGHT_HOUR = 90        // kg CO2 per hour of flight (per passenger)

export function calculateCarbonKg(sizeBytes) {
  const sizeGb = sizeBytes / (1024 ** 3)
  const kWh = sizeGb * KWH_PER_GB_PER_YEAR
  const gCO2 = kWh * CARBON_INTENSITY_G_PER_KWH
  return gCO2 / 1000 // return in kg
}

export function getCarbonEquivalents(kgCO2) {
  return {
    kmDriven: Math.round(kgCO2 / KG_CO2_PER_KM_CAR),
    netflixHours: Math.round(kgCO2 / KG_CO2_PER_HOUR_NETFLIX),
    flightMinutes: Math.round((kgCO2 / KG_CO2_PER_FLIGHT_HOUR) * 60),
  }
}

export function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function formatCO2(kg) {
  if (kg < 0.001) return `${(kg * 1000000).toFixed(0)} mg`
  if (kg < 1) return `${(kg * 1000).toFixed(0)} g`
  return `${kg.toFixed(2)} kg`
}
