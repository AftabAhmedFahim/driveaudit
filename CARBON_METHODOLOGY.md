# Carbon Methodology

This document explains how DriveAudit estimates annual carbon emissions from stored files.

## 1) Scope

DriveAudit estimates **storage-at-rest emissions** only.

Included:
- Electricity used by cloud storage infrastructure to keep data stored over one year.

Excluded:
- Upload/download transfer emissions.
- End-user device energy for non-streaming file access.
- Embodied emissions from hardware manufacturing.

## 2) Core Model

We use:

```text
CO2 (kg/year) = Size (GB) x Energy intensity (kWh/GB/year) x Grid carbon intensity (kg CO2/kWh)
```

With constants used in the app:

- `KWH_PER_GB_PER_YEAR = 0.06`
- `CARBON_INTENSITY_G_PER_KWH = 481`

Where:

- `481 g/kWh = 0.481 kg/kWh`

So:

```text
CO2 (kg/year) = Size (GB) x 0.06 x 0.481
              = Size (GB) x 0.02886
```

Meaning: each 1 GB stored for a year is estimated at **0.02886 kg CO2/year**.

## 3) Byte-Level Derivation

The implementation starts from bytes:

```text
Size (GB) = Size (bytes) / 1024^3
CO2 (kg/year) = (Size (bytes) / 1024^3) x 0.02886
```

Combined byte coefficient:

```text
0.02886 / 1,073,741,824 = 2.687e-11 kg CO2 per byte per year (approx)
```

## 4) Worked Example (50 GB)

```text
Energy = 50 x 0.06 = 3.00 kWh/year
CO2    = 3.00 x 0.481 = 1.443 kg CO2/year
```

This matches the app output logic in `src/lib/carbon.js`.

## 5) Equivalents Model

DriveAudit translates CO2 into intuitive equivalents:

- `KG_CO2_PER_KM_CAR = 0.170`
- `KG_CO2_PER_HOUR_NETFLIX = 0.055`
- `KG_CO2_PER_FLIGHT_HOUR = 90`

Conversions:

```text
km driven      = kgCO2 / 0.170
streaming hrs  = kgCO2 / 0.055
flight minutes = (kgCO2 / 90) x 60
```

Example for `1.443 kg`:

- km driven: `1.443 / 0.170 = 8.49` (rounded in UI)
- streaming: `1.443 / 0.055 = 26.24` (rounded in UI)
- flight: `(1.443 / 90) x 60 = 0.96 min` (rounded in UI)

## 6) Assumptions and Limitations

1. Global-average grid intensity is used; regional electricity mix may be cleaner or dirtier.
2. Storage energy intensity varies by provider architecture, utilization, cooling, and storage tier.
3. This model is intentionally simple and transparent; it is best used for relative comparison and awareness.
4. Results are annualized and should be interpreted as estimates, not audited lifecycle footprints.

## 7) Source References (Live Links)

Energy per GB/year:
- Greenly: https://greenly.earth/en-gb/blog/industries/what-is-the-carbon-footprint-of-data-storage

Grid carbon intensity:
- Statista (IEA-derived dataset summary): https://www.statista.com/statistics/943137/global-emissions-intensity-power-sector-by-country/

Car emissions factor:
- UK Government transport and environment statistics: https://www.gov.uk/government/statistics/transport-and-environment-statistics-2023/transport-and-environment-statistics-2023

Streaming emissions context:
- Netflix / Carbon Trust collaboration summary: https://about.netflix.com/en/news/the-true-climate-impact-of-streaming

Flight emissions comparison methodology:
- UK Government journey emissions guidance: https://www.gov.uk/government/publications/transport-energy-and-environment-statistics-notes-and-definitions/journey-emissions-comparisons-methodology-and-guidance

## 8) Traceability to Code

Primary implementation:
- `src/lib/carbon.js`

Related tests:
- `src/lib/carbon.test.js`

If constants are changed in code, this document and the README methodology section should be updated in the same PR.
