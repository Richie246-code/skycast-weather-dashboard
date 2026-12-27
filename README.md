# SkyCast — Weather Dashboard

A clean, responsive, and accessible weather dashboard built progressively across a four-week **SkillMe Full Stack Engineer** internship.

> **Week 1 Milestone Notice:** This initial release is a **static HTML5 & CSS3 layout** populated with realistic **sample weather data** (Kampala, Uganda). Dynamic JavaScript rendering, live Open-Meteo data fetching, and saved cities are scheduled for Weeks 2–4.

---

## Project Overview

**SkyCast** presents essential weather conditions at a glance—combining a city search bar, a prominent current-weather card, a 7-day forecast strip, and a compact atmospheric overview—structured from day one so future JavaScript data binding and API integration plug in without reworking the UI architecture.

---

## Week 1 Objectives

- Design and build a static weather dashboard layout using semantic **HTML5** and modern **CSS3**.
- Implement an accessible city search form (`<label>` and `aria-label` support) with comfortable touch targets.
- Build a prominent current-weather card displaying city, country, temperature, condition, icon, feels-like temperature, wind speed, and humidity.
- Display **7 forecast cards** sharing a consistent `.forecast-card` CSS class inside a **Flexbox** layout.
- Use **CSS custom properties (variables)** for a cohesive navy and sky-blue design system with zero inline styles.
- Verify responsive behavior across desktop, laptop, tablet, and mobile viewports with no horizontal page overflow.
- Reserve `js/script.js` as a clean integration layer for Week 2 and beyond.

---

## Technologies Used

- **HTML5** — Semantic landmarks (`header`, `main`, `section`, `article`, `footer`), logical heading hierarchy, and accessible form controls.
- **CSS3** — Three-layer CSS custom properties, Flexbox layout, `gap`-based spacing, custom SVG iconography, and responsive media queries (`1024px`, `900px`, `600px`).
- **Vanilla JavaScript** — `js/script.js` reserved as the future Week 2–4 integration entry point (no premature API or DOM logic in Week 1).

---

## Features Implemented (Week 1)

- **Header & Honest Status Indicator**: SkyCast SVG brand mark, dashboard title, and a `"Sample Data · Week 1"` badge.
- **Accessible Search Section**: Visible `"Search city"` label, search input (`48px` height), and high-contrast submit button.
- **Current Weather Card**: Sample readings for **Kampala, Uganda** (`30°C`, `Partly Cloudy & Windy`, Feels Like `33°C`, Wind Speed `130 km/h`, Humidity `68%`).
- **7-Day Forecast Row**: Seven `.forecast-card` components in a Flexbox row (single 7-column row on desktop/laptop, centered multi-row wrap on tablet, and smooth horizontal scroll with `overflow-x: auto` on mobile).
- **Atmospheric Overview**: Compact supporting cards for UV Index, Visibility, Pressure, and Daylight hours.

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
│       └── mobile-390.png
├── .gitignore
└── README.md
```

---

## Running Locally

Because Week 1 uses pure static HTML, CSS, and local SVG assets, no build step or package installation is required:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Richie246-code/skycast-weather-dashboard.git
   cd skycast-weather-dashboard
   ```
2. **Open in your browser:**
   - Double-click `index.html`, **or**
   - Serve the directory with any local static server (for example, VS Code Live Server or `npx serve .`).

---

## Screenshots

### Desktop (`1440px`)
![SkyCast Desktop 1440px](assets/images/desktop-1440.png)

### Tablet (`768px`)
![SkyCast Tablet 768px](assets/images/tablet-768.png)

### Mobile (`390px`)
![SkyCast Mobile 390px](assets/images/mobile-390.png)

---

## Future Development Roadmap

- **Week 1 (Completed):** Static weather dashboard layout with semantic HTML5 & CSS3.
- **Week 2:** Dynamic weather data rendering with vanilla JavaScript.
- **Week 3:** Live weather & geocoding integration via the **Open-Meteo** API with clean separation of retrieval, transformation, rendering, and loading/error states.
- **Week 4:** Saved cities persistence and responsive polish.

---

## Developer

**Males Richard**  
Full Stack Engineer Intern — SkillMe  
Portfolio: [codewithrichie.online](https://www.codewithrichie.online/)  
Repository: [github.com/Richie246-code/skycast-weather-dashboard](https://github.com/Richie246-code/skycast-weather-dashboard)
