# MSolutions — Solar Calculator Methodology (`/solar-calculator`)

## Inputs
- **Required / Core:** State, City/Location (optional), Monthly Electricity Bill (INR), Property Type (`residential | commercial | industrial`), Installation Preference (`on-grid | off-grid | hybrid | not-sure`).
- **Optional (never forced):** Monthly Consumption (kWh), Tariff (₹/kWh), Available Rooftop Area (sq ft), Roof Shading/Orientation, Frequent Outage flag, Optional Custom Cost Assumption (₹/kW).

## Transparent Formulas
1. **Monthly Demand (kWh):**
   - If user supplies `monthlyKwh`: use directly.
   - Else if `bill > 0` and `tariff > 0`: `bill / tariff`.
   - Else if only `bill > 0`: provisional `bill / 8` (explicitly flagged in the UI as a provisional ratio).
2. **Generation Factor:**
   - `dailyGenPerKw = BASE_PEAK_SUN_HOURS (4.2) × BASE_SYSTEM_PR (0.78) × shadeFactor (1.0 | 0.9 | 0.85)`
   - `monthlyGenPerKw = dailyGenPerKw × 30`
3. **Recommended Size (kW):**
   - `requiredKw = max(1, demandKwh / monthlyGenPerKw)`
   - Capped by `roofArea / 95` when rooftop area is provided; rounded to nearest `0.5 kW`.
4. **Generation Output (separate from savings!):**
   - `daily = recommendedKw × dailyGenPerKw`, `monthly = daily × 30`, `annual = daily × 365`.
5. **Estimated Bill Offset (INR):**
   - Computed separately using user tariff (or flagged provisional ₹8/kWh ratio) and capped at the entered monthly bill.
6. **Optional Cost & Simple Payback:**
   - **Never computed from invented default pricing or subsidies.** Rendered *only* when the user explicitly supplies their own planning rate (`₹/kW`).

## Limitations
Irradiance placeholders do not replace site-specific PVsyst / shading studies, DISCOM net-metering rules, slab tariffs, or financing costs. Results are preliminary estimates, never guaranteed savings.
