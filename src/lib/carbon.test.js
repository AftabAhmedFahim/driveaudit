/**
 * carbon.test.js — Unit tests for src/lib/carbon.js
 *
 * Run with:  npm test
 * Coverage:  npm run coverage
 */

import { describe, it, expect } from 'vitest'
import {
  calculateCarbonKg,
  getCarbonEquivalents,
  formatBytes,
  formatCO2,
  CARBON_CONSTANTS,
} from './carbon'

// ---------------------------------------------------------------------------
// calculateCarbonKg
// ---------------------------------------------------------------------------

describe('calculateCarbonKg', () => {

  it('returns 0 for zero bytes', () => {
    expect(calculateCarbonKg(0)).toBe(0)
  })

  it('returns 0 for null/undefined input', () => {
    expect(calculateCarbonKg(null)).toBe(0)
    expect(calculateCarbonKg(undefined)).toBe(0)
  })

  it('returns 0 for negative input', () => {
    expect(calculateCarbonKg(-1024)).toBe(0)
  })

  it('calculates correctly for exactly 1 GB', () => {
    // 1 GB = 1024^3 bytes
    // CO₂ = 1 GB × 0.06 kWh/GB × 481 g/kWh / 1000 = 0.02886 kg
    const result = calculateCarbonKg(1024 ** 3)
    expect(result).toBeCloseTo(0.02886, 4)
  })

  it('calculates correctly for 50 GB', () => {
    // CO₂ = 50 × 0.06 × 481 / 1000 = 1.443 kg
    const result = calculateCarbonKg(50 * 1024 ** 3)
    expect(result).toBeCloseTo(1.443, 3)
  })

  it('calculates correctly for 1 TB', () => {
    // CO₂ = 1024 GB × 0.06 kWh/GB × 481 g/kWh / 1000 = 29.549 kg
    const result = calculateCarbonKg(1024 ** 4)
    expect(result).toBeCloseTo(29.549, 2)
  })

  it('calculates correctly for a small file (1 MB)', () => {
    // 1 MB = 1/1024 GB → very small but non-zero
    const result = calculateCarbonKg(1024 ** 2)
    expect(result).toBeGreaterThan(0)
    expect(result).toBeLessThan(0.0001)
  })

  it('scales linearly — 10 GB is exactly 10× the 1 GB result', () => {
    const one = calculateCarbonKg(1024 ** 3)
    const ten = calculateCarbonKg(10 * 1024 ** 3)
    expect(ten).toBeCloseTo(one * 10, 10)
  })

  it('uses the correct published constants', () => {
    const { KWH_PER_GB_PER_YEAR, CARBON_INTENSITY_G_PER_KWH } = CARBON_CONSTANTS
    expect(KWH_PER_GB_PER_YEAR).toBe(0.06)
    expect(CARBON_INTENSITY_G_PER_KWH).toBe(481)
  })

})

// ---------------------------------------------------------------------------
// getCarbonEquivalents
// ---------------------------------------------------------------------------

describe('getCarbonEquivalents', () => {

  it('returns all zeros for zero kg', () => {
    const result = getCarbonEquivalents(0)
    expect(result).toEqual({ kmDriven: 0, netflixHours: 0, flightMinutes: 0 })
  })

  it('returns all zeros for null input', () => {
    const result = getCarbonEquivalents(null)
    expect(result).toEqual({ kmDriven: 0, netflixHours: 0, flightMinutes: 0 })
  })

  it('calculates kmDriven correctly', () => {
    // 1.7 kg ÷ 0.170 kg/km = 10 km
    const { kmDriven } = getCarbonEquivalents(1.7)
    expect(kmDriven).toBe(10)
  })

  it('calculates netflixHours correctly', () => {
    // 0.55 kg ÷ 0.055 kg/hr = 10 hours
    const { netflixHours } = getCarbonEquivalents(0.55)
    expect(netflixHours).toBe(10)
  })

  it('calculates flightMinutes correctly', () => {
    // 90 kg ÷ 90 kg/hr × 60 min = 60 minutes
    const { flightMinutes } = getCarbonEquivalents(90)
    expect(flightMinutes).toBe(60)
  })

  it('returns integer values (Math.round applied)', () => {
    const result = getCarbonEquivalents(1.0)
    expect(Number.isInteger(result.kmDriven)).toBe(true)
    expect(Number.isInteger(result.netflixHours)).toBe(true)
    expect(Number.isInteger(result.flightMinutes)).toBe(true)
  })

  it('returns an object with exactly the expected keys', () => {
    const result = getCarbonEquivalents(1.0)
    expect(Object.keys(result).sort()).toEqual(['flightMinutes', 'kmDriven', 'netflixHours'])
  })

  it('uses the correct published equivalence constants', () => {
    const { KG_CO2_PER_KM_CAR, KG_CO2_PER_HOUR_NETFLIX, KG_CO2_PER_FLIGHT_HOUR } = CARBON_CONSTANTS
    expect(KG_CO2_PER_KM_CAR).toBe(0.170)
    expect(KG_CO2_PER_HOUR_NETFLIX).toBe(0.055)
    expect(KG_CO2_PER_FLIGHT_HOUR).toBe(90)
  })

})

// ---------------------------------------------------------------------------
// formatBytes
// ---------------------------------------------------------------------------

describe('formatBytes', () => {

  it('formats 0 bytes', () => {
    expect(formatBytes(0)).toBe('0 B')
  })

  it('formats null/undefined as 0 B', () => {
    expect(formatBytes(null)).toBe('0 B')
    expect(formatBytes(undefined)).toBe('0 B')
  })

  it('formats negative bytes as 0 B', () => {
    expect(formatBytes(-1024)).toBe('0 B')
  })

  it('formats bytes (< 1 KB)', () => {
    // parseFloat strips trailing zeros: '512.0' → '512'
    expect(formatBytes(512)).toBe('512 B')
  })

  it('formats kilobytes', () => {
    expect(formatBytes(1024)).toBe('1 KB')
    expect(formatBytes(1536)).toBe('1.5 KB')
  })

  it('formats megabytes', () => {
    expect(formatBytes(1024 ** 2)).toBe('1 MB')
    expect(formatBytes(5.5 * 1024 ** 2)).toBe('5.5 MB')
  })

  it('formats gigabytes', () => {
    expect(formatBytes(1024 ** 3)).toBe('1 GB')
    expect(formatBytes(15 * 1024 ** 3)).toBe('15 GB')
  })

  it('formats terabytes', () => {
    expect(formatBytes(1024 ** 4)).toBe('1 TB')
  })

  it('always returns a string', () => {
    expect(typeof formatBytes(12345)).toBe('string')
  })

})

// ---------------------------------------------------------------------------
// formatCO2
// ---------------------------------------------------------------------------

describe('formatCO2', () => {

  it('formats zero as "0 g"', () => {
    expect(formatCO2(0)).toBe('0 g')
  })

  it('formats null/undefined as "0 g"', () => {
    expect(formatCO2(null)).toBe('0 g')
    expect(formatCO2(undefined)).toBe('0 g')
  })

  it('formats sub-milligram values in mg', () => {
    // 0.0000005 kg = 500 µg → rounds to milligrams display
    const result = formatCO2(0.0000005)
    expect(result).toMatch(/mg$/)
  })

  it('formats values under 1 kg in grams', () => {
    expect(formatCO2(0.5)).toBe('500 g')
    expect(formatCO2(0.001)).toBe('1 g')
  })

  it('formats values of 1 kg and above with 2 decimal places and "kg"', () => {
    expect(formatCO2(1.0)).toBe('1.00 kg')
    expect(formatCO2(14.567)).toBe('14.57 kg')
  })

  it('always returns a string', () => {
    expect(typeof formatCO2(0.029)).toBe('string')
  })

})

// ---------------------------------------------------------------------------
// Integration — end-to-end pipeline
// ---------------------------------------------------------------------------

describe('end-to-end: 50 GB storage pipeline', () => {

  it('produces the expected CO₂, equivalents, and formatted output', () => {
    const sizeBytes = 50 * 1024 ** 3          // 50 GB

    const carbonKg = calculateCarbonKg(sizeBytes)
    expect(carbonKg).toBeCloseTo(1.443, 2)     // ≈ 1.44 kg CO₂/year

    const eq = getCarbonEquivalents(carbonKg)
    expect(eq.kmDriven).toBe(8)                // 1.443 ÷ 0.170 ≈ 8.5 → 9
    expect(eq.netflixHours).toBe(26)           // 1.443 ÷ 0.055 ≈ 26.2 → 26
    expect(eq.flightMinutes).toBe(1)           // 1.443 ÷ 90 × 60 ≈ 0.96 → 1

    const formatted = formatCO2(carbonKg)
    expect(formatted).toBe('1.44 kg')
  })

})