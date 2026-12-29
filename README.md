# SkyCast — Weather Dashboard

A clean, responsive, and accessible weather dashboard built progressively across a four-week **SkillMe Full Stack Engineer** internship.

> **Week 2 Milestone Notice:** Week 1 (Static HTML5 & CSS3 layout) has been **completed and approved** by SkillMe. In **Week 2**, all current-weather readings and 7-day forecast cards are rendered **dynamically with Vanilla JavaScript** from structured sample data (`sampleWeather`), with a working **°C / °F** toggle and city search validation. Live **Open-Meteo** API integration is scheduled for Week 3.

---

## Project Overview

**SkyCast** presents essential weather conditions at a glance—combining a city search bar, a prominent current-weather card, a 7-day forecast strip, and a compact atmospheric overview. Its modular JavaScript separates sample weather data, unit conversion/formatting helpers, DOM rendering, and event handling so Week 3 live API integration plugs in cleanly without rebuilding the UI.

---

## Progress & Objectives

### Week 1 — Static Layout (Completed & Approved)
- Built semantic HTML5 landmarks, accessible search controls, current-weather layout, 7-card Flexbox forecast row, three-layer CSS custom properties, and custom SVG iconography.

### Week 2 — Dynamic Weather Rendering with Vanilla JavaScript (Current)
- Represent current and 7-day forecast data in a structured `sampleWeather` JavaScript object (with temperatures stored in Celsius as the single source of truth).
- Remove hard-coded forecast cards from `index.html` and generate all 7 `.forecast-card` elements dynamically via `renderForecast(days)`.
- Populate the current-weather card and atmospheric overview dynamically via `renderCurrent(data)`.
- Implement a working **°C / °F** unit toggle (`toFahrenheit(celsius)`) that re-renders every temperature across the page without rounding drift.
- Handle search form submission: prevent full-page reload, validate against empty input with an accessible status message, and safely update the displayed city name (`textContent` / DOM nodes).
- Apply subtle condition-aware atmospheric background gradients (`body[data-condition]`) while preserving high contrast and Week 1's visual identity.

---

## Technologies Used

- **HTML5** — Semantic landmarks (`header`, `main`, `section`, `article`, `footer`), logical heading hierarchy, and accessible form & live-status attributes (`aria-pressed`, `aria-live="polite"`).
- **CSS3** — Three-layer CSS custom properties, Flexbox layout, condition-aware ambient themes, custom SVG icons, and responsive media queries (`1024px`, `900px`, `600px`).
- **Vanilla JavaScript (ES6+)** — Structured state/data objects, pure conversion & formatting helpers, XSS-safe DOM rendering (`createElement` / `textContent`), and event handling in `js/script.js`.

---

## JavaScript Architecture (`js/script.js`)

1. **Sample Weather Data & State (`sampleWeather`, `appState`)**: Holds the default Kampala, Uganda sample readings (`30°C`, `130 km/h`, `68%`), a 7-day daily forecast array (`YYYY-MM-DD`, condition, max/min °C), and active `unit` (`'C'` or `'F'`).
2. **Pure Helpers**: `toFahrenheit(celsius)`, `convertTemperature(tempC, unit)`, `formatTemperature(...)`, `formatDayName(dateString)`, and `getWeatherIcon(condition)` (mapping conditions to local SVG icons).
3. **DOM Renderers**: `renderCurrent(data)`, `createForecastCard(day, unit)`, `renderForecast(days)`, `renderUnitToggle(unit)`, and `renderDashboard()`.
4. **Event Handlers**: `handleUnitToggle()` for `°C ↔ °F` conversion and `handleSearchSubmit(event)` for empty-input validation and city name updates.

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
│   │   ├── logo-skycast.svg
│   │   ├── partly-cloudy.svg
│   │   ├── rain.svg
│   │   ├── search.svg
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
│       └── week2-mobile-390.png
├── .gitignore
└── README.md
```

---

## Running Locally

No build step or package installation is required:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Richie246-code/skycast-weather-dashboard.git
   cd skycast-weather-dashboard
   ```
2. **Open in your browser:**
   - Double-click `index.html`, **or**
   - Serve the directory with any local static server (for example, VS Code Live Server or `npx serve .`).

---

## Screenshots (Week 2)

### Desktop — Dynamic JavaScript Render (`1440px`, °C)
![SkyCast Week 2 Desktop 1440px](assets/images/week2-desktop-1440.png)

### Interactive State — °F Unit Toggle & City Search (`1440px`)
![SkyCast Week 2 Fahrenheit and City Search](assets/images/week2-fahrenheit-search.png)

### Mobile — Responsive Layout & Horizontal Forecast Strip (`390px`)
![SkyCast Week 2 Mobile 390px](assets/images/week2-mobile-390.png)

---

## Future Development Roadmap

- **Week 1 (Completed & Approved):** Static weather dashboard layout with semantic HTML5 & CSS3.
- **Week 2 (Completed):** Dynamic weather data rendering, `°C / °F` conversion toggle, and search form validation with Vanilla JavaScript.
- **Week 3:** Live weather & geocoding integration via the **Open-Meteo** API with clean separation of retrieval, transformation, rendering, and loading/error states.
- **Week 4:** Saved cities persistence (`localStorage`), responsive polish, and deployment.

---

## Developer

**Males Richard**  
Full Stack Engineer Intern — SkillMe  
Portfolio: [codewithrichie.online](https://www.codewithrichie.online/)  
Repository: [github.com/Richie246-code/skycast-weather-dashboard](https://github.com/Richie246-code/skycast-weather-dashboard)
