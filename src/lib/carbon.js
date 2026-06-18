/**
 * carbon.js — Cloud storage carbon footprint calculator
 *
 * Estimates annual CO₂ emissions from files stored in Google Drive,
 * and converts the result into tangible real-world equivalents.
 *
 * Formula:
 *   CO₂ (kg/yr) = Size (GB) × Energy intensity (kWh/GB/yr) × Grid carbon intensity (kg CO₂/kWh)
 *
 * All constants are documented with their source below.
 */

/**
 * Energy consumed per GB of data stored in a hyperscale cloud data centre
 * for one year (storage-only; excludes upload/download transfer energy).
 *
 * Value: 0.06 kWh/GB/year
 * Source: Greenly (2023), derived from Dell PowerEdge server LCAs, cloud
 *         provider PUE disclosures, and NRDC storage-use-rate estimates.
 *         https://greenly.earth/en-gb/blog/industries/what-is-the-carbon-footprint-of-data-storage
 */
const KWH_PER_GB_PER_YEAR = 0.06

/**
 * Global average grid carbon intensity in 2023 — grams of CO₂ emitted
 * per kilowatt-hour of electricity generated worldwide.
 *
 * Value: 481 g CO₂/kWh
 * Source: IEA via Statista (2023), "Carbon intensity of electricity generation
 *         by country".
 *         https://www.statista.com/statistics/943137/global-emissions-intensity-power-sector-by-country/
 */
const CARBON_INTENSITY_G_PER_KWH = 481

/**
 * Average CO₂ emissions per kilometre for a medium passenger car
 * (petrol + diesel blend).
 *
 * Value: 0.170 kg CO₂/km
 * Source: UK Department for Transport, DESNZ Greenhouse Gas Conversion
 *         Factors (2023).
 *         https://www.gov.uk/government/statistics/transport-and-environment-statistics-2023/transport-and-environment-statistics-2023
 */
const KG_CO2_PER_KM_CAR = 0.170

/**
 * Average CO₂e emitted per hour of video streaming, including the end-user
 * device, home router, CDN infrastructure, and data centre.
 *
 * Value: 0.055 kg CO₂e/hour
 * Source: Carbon Trust, "Carbon impact of video streaming" (2021), produced
 *         in collaboration with Netflix, IEA, Lawrence Berkeley National Lab,
 *         and University of Bristol.
 *         https://about.netflix.com/en/news/the-true-climate-impact-of-streaming
 *
 * Note: An older IEA (2019) estimate placed this at 0.036 kg/hr. The Carbon
 *       Trust 2021 figure of 0.055 kg/hr is the current validated reference.
 */
const KG_CO2_PER_HOUR_NETFLIX = 0.055

/**
 * CO₂e per passenger per hour of commercial flight (economy class,
 * short-to-medium haul average, including radiative forcing).
 *
 * Value: 90 kg CO₂e/hour
 * Source: UK Department for Transport, Journey Emissions Comparisons (2023).
 *         https://www.gov.uk/government/publications/transport-energy-and-environment-statistics-notes-and-definitions/journey-emissions-comparisons-methodology-and-guidance
 */
const KG_CO2_PER_FLIGHT_HOUR = 90

// ---------------------------------------------------------------------------
// Exported constants (read-only snapshot for use in tests and documentation)
// ---------------------------------------------------------------------------

export const CARBON_CONSTANTS = Object.freeze({
  KWH_PER_GB_PER_YEAR,
  CARBON_INTENSITY_G_PER_KWH,
  KG_CO2_PER_KM_CAR,
  KG_CO2_PER_HOUR_NETFLIX,
  KG_CO2_PER_FLIGHT_HOUR,
})

// ---------------------------------------------------------------------------
// Core calculation
// ---------------------------------------------------------------------------

/**
 * Calculates the estimated annual CO₂ emissions (in kg) from storing a file
 * of a given size in a hyperscale cloud data centre.
 *
 * @param {number} sizeBytes - File size in bytes
 * @returns {number} Annual CO₂ emissions in kilograms
 *
 * @example
 * calculateCarbonKg(1024 ** 3)  // 1 GB → ~0.02886 kg CO₂/year
 */
export function calculateCarbonKg(sizeBytes) {
  if (!sizeBytes || sizeBytes <= 0) return 0
  const sizeGb = sizeBytes / (1024 ** 3)
  const kWh = sizeGb * KWH_PER_GB_PER_YEAR
  const gCO2 = kWh * CARBON_INTENSITY_G_PER_KWH
  return gCO2 / 1000 // convert g → kg
}

/**
 * Converts a CO₂ mass (kg) into tangible real-world equivalents.
 *
 * @param {number} kgCO2 - CO₂ mass in kilograms
 * @returns {{ kmDriven: number, netflixHours: number, flightMinutes: number }}
 *
 * @example
 * getCarbonEquivalents(1.0)
 * // → { kmDriven: 6, netflixHours: 18, flightMinutes: 1 }
 */
export function getCarbonEquivalents(kgCO2) {
  if (!kgCO2 || kgCO2 <= 0) return { kmDriven: 0, netflixHours: 0, flightMinutes: 0 }
  return {
    kmDriven:      Math.round(kgCO2 / KG_CO2_PER_KM_CAR),
    netflixHours:  Math.round(kgCO2 / KG_CO2_PER_HOUR_NETFLIX),
    flightMinutes: Math.round((kgCO2 / KG_CO2_PER_FLIGHT_HOUR) * 60),
  }
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

/**
 * Formats a byte count into a human-readable string.
 *
 * @param {number} bytes
 * @returns {string} e.g. "4.2 GB", "512 KB"
 */
export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/**
 * Formats a CO₂ mass in kg into a human-readable string, automatically
 * selecting an appropriate unit (mg, g, or kg).
 *
 * @param {number} kg - CO₂ in kilograms
 * @returns {string} e.g. "28.86 g", "1.44 kg", "500 mg"
 */
export function formatCO2(kg) {
  if (!kg || kg <= 0) return '0 g'
  if (kg < 0.001) return `${(kg * 1_000_000).toFixed(0)} mg`
  if (kg < 1)     return `${(kg * 1_000).toFixed(0)} g`
  return `${kg.toFixed(2)} kg`
}