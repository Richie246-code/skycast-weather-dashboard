# SkyCast | Weather Dashboard

A clean, responsive, and accessible weather dashboard built progressively across a four-week **SkillMe Full Stack Engineer** internship.

> **Week 3 Milestone:** **Weeks 1 and 2 have been completed and approved** by SkillMe. In **Week 3**, SkyCast connects directly to the free **Open-Meteo Geocoding and Forecast APIs** (no API key required) using `fetch` and `async`/`await` to display live current weather and 7-day forecasts for any city worldwide, complete with loading, city-not-found, and network error handling.

---

## Project Overview

**SkyCast** presents real-time weather conditions and a 7-day outlook at a glance—combining city search, optional browser geolocation, a prominent current-weather card, a Flexbox 7-day forecast strip, and an atmospheric overview. Its modular JavaScript separates API retrieval, data transformation, WMO weather-code mapping, DOM rendering, and loading/error handling while preserving the approved Week 1 & Week 2 UI architecture.

---

## Progress & Objectives

### Week 1 — Static Layout (Completed & Approved)
- Built semantic HTML5 landmarks, accessible search controls, current-weather layout, 7-card Flexbox forecast row, three-layer CSS custom properties, and custom SVG iconography.

### Week 2 — Dynamic Weather Rendering with Vanilla JavaScript (Completed & Approved)
- Separated weather data from UI rendering (`renderCurrent`, `renderForecast`), added a `°C / °F` temperature conversion toggle (`toFahrenheit`) with Celsius as the single source of truth, and implemented accessible search validation and condition-aware ambient themes.

### Week 3 — Live Weather Integration via Open-Meteo API (Current)
- **City Geocoding (`getCoordinates(city)`)**: Queries Open-Meteo's Geocoding API with `URLSearchParams`, checks `response.ok`, and handles missing or empty `results` gracefully as `"City not found"`.
- **Live Weather Forecast (`getWeather(lat, lon)`)**: Fetches current (`temperature_2m`, `apparent_temperature`, `relative_humidity_2m`, `weather_code`, `wind_speed_10m`, `surface_pressure`) and 7-day daily (`weather_code`, `temperature_2m_max`, `temperature_2m_min`, `sunrise`, `sunset`, `uv_index_max`) forecasts with `timezone=auto`.
- **Data Transformation Layer (`transformOpenMeteoWeather`)**: Maps live Open-Meteo JSON payloads into the exact Week 2 `{ current, daily }` shape so `renderCurrent`, `renderForecast`, and `°C / °F` conversion work seamlessly with live Celsius values.
- **WMO Weather-Code Mapping**: Centralizes numeric Open-Meteo `weather_code` mapping (`0`–`99`) in `WMO_WEATHER_CODE_MAP` with `getWeatherCodeInfo`, `getWeatherIcon` (including `fog.svg` and `snow.svg`), and `getWeatherEmoji`.
- **Loading & Error Handling**: Disables search/location buttons while requests run (`try / catch / finally`), prevents duplicate concurrent requests, clears stale city data on `"City not found"` or network failures (`renderUnavailableState`), and shows user-friendly messages without raw technical errors.
- **Optional Geolocation (`Use my location`)**: Requests `navigator.geolocation` **only on button click**, skips geocoding, and fetches live weather directly from user coordinates.

---

## Technologies Used

- **HTML5** — Semantic landmarks (`header`, `main`, `section`, `article`, `footer`), accessible search controls, and live status regions (`aria-live="polite"`, `aria-pressed`).
- **CSS3** — Three-layer CSS custom properties, Flexbox layout, condition-aware ambient themes (`sunny`, `partly-cloudy`, `cloudy`, `fog`, `rain`, `snow`, `storm`), custom SVG icons, and responsive breakpoints (`1024px`, `900px`, `600px`).
- **Vanilla JavaScript (ES6+)** — `fetch` with `AbortController` timeouts, `async`/`await`, `URLSearchParams`, WMO code mapping, XSS-safe DOM updates (`createElement` / `textContent`), and `navigator.geolocation`.
- **Open-Meteo APIs** — Free public [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) and [Weather Forecast API](https://open-meteo.com/en/docs) (no API key required).

---

## JavaScript Architecture (`js/script.js`)

1. **Configuration & WMO Code Map**: `GEOCODING_API_URL`, `FORECAST_API_URL`, `WEATHER_ICON_MAP`, `WMO_WEATHER_CODE_MAP`, and `appState` (`unit`, `isLoading`, `weather`).
2. **Pure Helpers**: `toFahrenheit`, `convertTemperature`, `formatTemperature`, `formatDayName`, `formatObservationDate`, `formatDaylightWindow`, `formatUvSummary`, `getWeatherCodeInfo`, `getWeatherEmoji`, and `getWeatherIcon`.
3. **API Retrieval Layer**: `fetchJsonWithTimeout`, `getCoordinates(city)`, and `getWeather(lat, lon)`.
4. **Data Transformation Layer**: `transformOpenMeteoWeather(location, apiData)`.
5. **DOM Rendering & State Management**: `setStatusBadge`, `setSearchFeedback`, `setLoadingState`, `renderCurrent`, `renderForecast`, `renderUnavailableState`, `renderUnitToggle`, and `renderDashboard`.
6. **Workflows & Event Handlers**: `loadWeatherByCity`, `loadWeatherByCoordinates`, `handleUnitToggle`, `handleSearchSubmit`, `handleLocationClick`, and `initDashboard`.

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
│       └── week3-mobile-390.png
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
2. Open in your browser:
   - Double-click `index.html`, or
   - Serve the directory locally (for example, VS Code Live Server or `npx serve .`).
   - *(Note: Browser geolocation for **Use my location** requires `localhost` or HTTPS.)*

---

## Screenshots (Week 3 — Live Open-Meteo Integration)

### Live Weather — Kampala, Uganda (`1440px`, °C)
![SkyCast Week 3 Live Kampala](assets/images/week3-kampala-live.png)

### Live Search & °F Conversion — Nairobi, Kenya (`1440px`)
![SkyCast Week 3 Live Nairobi Fahrenheit](assets/images/week3-nairobi-fahrenheit.png)

### Error Handling — Fictional City Not Found (`1440px`)
![SkyCast Week 3 City Not Found](assets/images/week3-city-not-found.png)

### Mobile Responsive Layout (`390px`)
![SkyCast Week 3 Mobile 390px](assets/images/week3-mobile-390.png)

---

## Future Development Roadmap

- **Week 1 (Completed & Approved):** Static weather dashboard layout with semantic HTML5 & CSS3.
- **Week 2 (Completed & Approved):** Dynamic weather data rendering, `°C / °F` conversion toggle, and search form validation with Vanilla JavaScript.
- **Week 3 (Completed):** Live weather & geocoding integration via the **Open-Meteo** API with WMO weather-code mapping, loading/error states, and optional geolocation.
- **Week 4:** Saved cities persistence (`localStorage`), responsive polish, and deployment.

---

## Developer

**Males Richard**  
Full Stack Engineer Intern — SkillMe  
Portfolio: [codewithrichie.online](https://www.codewithrichie.online/)  
Repository: [github.com/Richie246-code/skycast-weather-dashboard](https://github.com/Richie246-code/skycast-weather-dashboard)
