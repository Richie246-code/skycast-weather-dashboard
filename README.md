# SkyCast | Weather Dashboard

A clean, responsive, accessible, and live weather dashboard built progressively across the four-week **SkillMe Full Stack Engineer** internship.

> **Final Milestone (Week 4):** **Weeks 1, 2, and 3 have been completed and approved** by SkillMe. In **Week 4**, SkyCast adds persistent **Saved Cities** (`localStorage`), duplicate-safe city management, automatic restoration of the user's last searched city and preferred temperature unit (`°C` / `°F`), an optional **Today's Hourly Temperature** CSS bar chart (`hourly=temperature_2m`), responsive polish (`1440px` down to `320px`), keyboard accessibility, and static deployment readiness.

---

## Project Overview

**SkyCast** delivers real-time weather and 7-day forecasts for any city worldwide via the free **Open-Meteo APIs**—combining city search, optional browser geolocation, one-click favourite city switching backed by `localStorage`, a Flexbox 7-day forecast strip, a 3-hour daily temperature bar chart, and an atmospheric overview.

---

## Four-Week Progression & Objectives

### Week 1 — Static Layout (Completed & Approved)
- Built semantic HTML5 landmarks, accessible search controls, current-weather layout, 7-card Flexbox forecast row, three-layer CSS custom properties, and custom SVG iconography.

### Week 2 — Dynamic Weather Rendering with Vanilla JavaScript (Completed & Approved)
- Separated weather data from UI rendering (`renderCurrent`, `renderForecast`), added a `°C / °F` temperature conversion toggle (`toFahrenheit`) with Celsius as the single source of truth, and implemented accessible search validation and condition-aware ambient themes.

### Week 3 — Live Weather Integration via Open-Meteo API (Completed & Approved)
- Integrated Open-Meteo **Geocoding** (`getCoordinates(city)`) and **Forecast** (`getWeather(lat, lon)`) endpoints with `fetch` and `async`/`await`, numeric WMO `weather_code` mapping (`0`–`99`), loading indicators, city-not-found clearing, offline error handling, and optional click-only geolocation (`Use my location`).

### Week 4 — Saved Cities, Responsive Polish, Accessibility & Deployment (Current)
- **Save City & Duplicate Prevention**: Added a **Save city** toggle button (`#save-city-button`) next to the active city heading storing `{ name, country, latitude, longitude }` from Open-Meteo coordinates, preventing duplicates via trimmed, case-insensitive `(name, country)` matching.
- **`localStorage` Persistence (`skycast_saved_cities`)**: Implemented safe storage helpers (`saveCitiesToStorage`, `loadCitiesFromStorage`) with `try`/`catch` JSON parsing and schema validation so malformed or unavailable storage never crashes the app.
- **Clickable Saved Cities**: Rendered accessible saved-city chips with separate load and remove `<button>` controls. Selecting a saved city calls `getWeather(latitude, longitude)` directly—**skipping geocoding**—and reuses `transformOpenMeteoWeather`, `renderCurrent`, and `renderForecast`.
- **Last City & Unit Restoration (`skycast_last_city`, `skycast_unit`)**: Persists the last successfully loaded city and active `°C` / `°F` preference, automatically restoring live weather and unit formatting on page reload or browser restart.
- **Optional Stretch Goal — Hourly Temperature Chart**: Fetches `hourly=temperature_2m` on the existing Open-Meteo request and renders an accessible 8-interval (`00:00`–`21:00`) CSS Flexbox bar chart for today's temperatures in the active unit.
- **Responsive & Accessibility Polish**: Verified zero horizontal page overflow across `1440px`, `1024px`, `768px`, `430px`, `390px`, `375px`, and `320px`; `44px+` touch targets; logical keyboard `Tab` order; clear `:focus-visible` outlines; and descriptive `aria-label` / `aria-pressed` attributes.

---

## Technology Stack

- **HTML5** — Semantic landmarks (`header`, `main`, `section`, `article`, `footer`), logical heading hierarchy (`h1` → `h2` → `h3`), accessible `<button>` controls, and `aria-live="polite"` status feedback.
- **CSS3** — Three-layer CSS custom properties, Flexbox layouts, CSS-driven hourly temperature bar chart, condition-aware ambient themes, custom SVG icons, and responsive media queries (`1024px`, `900px`, `600px`).
- **Vanilla JavaScript (ES6+)** — `fetch` with `AbortController` timeouts, `async`/`await`, `URLSearchParams`, `localStorage` persistence with safe fallbacks, XSS-safe DOM rendering (`createElement` / `textContent`), and `navigator.geolocation`.
- **Open-Meteo APIs** — Free public [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) and [Weather Forecast API](https://open-meteo.com/en/docs) (no API key required).

---

## JavaScript Architecture (`js/script.js`)

1. **Configuration & WMO Mapping**: `STORAGE_KEYS` (`skycast_saved_cities`, `skycast_last_city`, `skycast_unit`), `WMO_WEATHER_CODE_MAP`, `WEATHER_ICON_MAP`, and `appState`.
2. **`localStorage` Persistence Layer**: `safeGetStorageItem`, `safeSetStorageItem`, `normalizeCityKey`, `isValidCityRecord`, `saveCitiesToStorage`, `loadCitiesFromStorage`, `saveLastCityToStorage`, `loadLastCityFromStorage`, `saveUnitPreference`, `loadUnitPreference`.
3. **Pure Helpers**: `toFahrenheit`, `convertTemperature`, `formatTemperature`, `formatDayName`, `formatObservationDate`, `formatDaylightWindow`, `formatUvSummary`, `getWeatherCodeInfo`, `getWeatherEmoji`, `getWeatherIcon`.
4. **Open-Meteo API & Transformation**: `fetchJsonWithTimeout`, `getCoordinates(city)`, `getWeather(lat, lon)`, `extractTodayHourlyPoints`, `transformOpenMeteoWeather(location, apiData)`.
5. **DOM Rendering**: `renderCurrent`, `renderSaveButton`, `renderSavedCities`, `renderForecast`, `renderHourlyChart`, `renderUnavailableState`, `renderUnitToggle`, `renderDashboard`.
6. **Event Handlers & Initialization**: `loadWeatherForLocation`, `loadWeatherByCity`, `handleSaveCurrentCity`, `handleSavedCitiesClick`, `handleUnitToggle`, `handleSearchSubmit`, `handleLocationClick`, `initDashboard`.

---

## Project Folder Structure

```text
skycast-weather-dashboard/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── icons/
│   │   ├── bookmark.svg
│   │   ├── cloud.svg
│   │   ├── droplet.svg
│   │   ├── fog.svg
│   │   ├── location.svg
│   │   ├── logo-skycast.svg
│   │   ├── partly-cloudy.svg
│   │   ├── rain.svg
│   │   ├── search.svg
│   │   ├── snow.svg
│   │   ├── storm.svg
│   │   ├── sun.svg
│   │   ├── thermometer.svg
│   │   └── wind.svg
│   └── images/
│       ├── desktop-1440.png
│       ├── tablet-768.png
│       ├── mobile-390.png
│       ├── week2-desktop-1440.png
│       ├── week2-fahrenheit-search.png
│       ├── week2-mobile-390.png
│       ├── week3-kampala-live.png
│       ├── week3-nairobi-fahrenheit.png
│       ├── week3-city-not-found.png
│       ├── week3-mobile-390.png
│       ├── week4-desktop-1440.png
│       ├── week4-saved-fahrenheit-1440.png
│       ├── week4-tablet-768.png
│       └── week4-mobile-390.png
├── .gitignore
└── README.md
```

---

## Running Locally

No build step, API key, or package installation is required:

1. Clone the repository:
   ```bash
   git clone https://github.com/Richie246-code/skycast-weather-dashboard.git
   cd skycast-weather-dashboard
   ```
2. Serve locally (recommended so `localStorage` and browser geolocation work consistently):
   ```bash
   npx serve .
   ```
   Or open `index.html` with VS Code Live Server.

---

## Deployment

SkyCast is structured as a zero-build static site (`index.html` at the repository root with relative `css/`, `js/`, and `assets/` paths) ready for **GitHub Pages** or **Vercel**:

- **GitHub Pages**: Push `main`, open repository **Settings → Pages**, select **Deploy from a branch** → `main` / `/ (root)`, and save.
  - Expected GitHub Pages URL: `https://richie246-code.github.io/skycast-weather-dashboard/` *(pending final GitHub Pages activation/verification)*.

---

## Project Demonstration & Screenshots (Week 4)

### Desktop — Saved Cities, Live Forecast & Hourly Temperature Chart (`1440px`, °C)
![SkyCast Week 4 Desktop](assets/images/week4-desktop-1440.png)

### Interactive State — City Search, Saved Chips & °F Conversion (`1440px`)
![SkyCast Week 4 Saved Cities Fahrenheit](assets/images/week4-saved-fahrenheit-1440.png)

### Tablet Responsive Layout (`768px`)
![SkyCast Week 4 Tablet](assets/images/week4-tablet-768.png)

### Mobile Responsive Layout (`390px`)
![SkyCast Week 4 Mobile](assets/images/week4-mobile-390.png)

---

## Links & Developer Attribution

- **Developer**: **Males Richard** — Full Stack Engineer Intern (SkillMe)
- **Portfolio**: [codewithrichie.online](https://www.codewithrichie.online/)
- **GitHub Repository**: [github.com/Richie246-code/skycast-weather-dashboard](https://github.com/Richie246-code/skycast-weather-dashboard)
- **Live Application URL**: Pending deployment confirmation (see **Deployment** above)
