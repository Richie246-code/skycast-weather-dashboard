/**
 * SkyCast — Weather Dashboard
 * Week 2: Dynamic Weather Data Rendering with Vanilla JavaScript.
 *
 * Architecture organized for Week 3 Open-Meteo integration:
 * 1. Sample Data & Application State (temperatures stored in Celsius)
 * 2. Pure Formatting & Conversion Helpers
 * 3. DOM Rendering Functions (renderCurrent, renderForecast)
 * 4. Event Handling & Initialization
 */

'use strict';

/* ==========================================================================
   1. Sample Weather Data & Application State
   ========================================================================== */

const DEFAULT_CITY = 'Kampala';
const DEFAULT_COUNTRY = 'Uganda';

const sampleWeather = {
  current: {
    city: DEFAULT_CITY,
    country: DEFAULT_COUNTRY,
    dateLabel: 'Tuesday, 29 December · Sample Local Observation',
    temperatureC: 30,
    feelsLikeC: 33,
    windSpeedKmh: 130,
    humidityPercent: 68,
    condition: 'partly-cloudy',
    conditionText: 'Partly Cloudy & Windy',
    highlights: {
      uvIndex: '7 · High',
      visibility: '10 km',
      pressure: '1012 hPa',
      daylight: '06:48 – 18:54',
    },
  },
  daily: [
    {
      date: '2026-12-28',
      condition: 'partly-cloudy',
      conditionText: 'Partly Cloudy',
      tempMaxC: 30,
      tempMinC: 20,
    },
    {
      date: '2026-12-29',
      condition: 'sunny',
      conditionText: 'Sunny',
      tempMaxC: 31,
      tempMinC: 21,
    },
    {
      date: '2026-12-30',
      condition: 'rain',
      conditionText: 'Light Rain',
      tempMaxC: 27,
      tempMinC: 19,
    },
    {
      date: '2026-12-31',
      condition: 'storm',
      conditionText: 'Thunderstorm',
      tempMaxC: 26,
      tempMinC: 18,
    },
    {
      date: '2027-01-01',
      condition: 'cloudy',
      conditionText: 'Cloudy',
      tempMaxC: 28,
      tempMinC: 19,
    },
    {
      date: '2027-01-02',
      condition: 'partly-cloudy',
      conditionText: 'Partly Cloudy',
      tempMaxC: 29,
      tempMinC: 20,
    },
    {
      date: '2027-01-03',
      condition: 'sunny',
      conditionText: 'Clear Sky',
      tempMaxC: 31,
      tempMinC: 21,
    },
  ],
};

const appState = {
  unit: 'C',
  weather: {
    current: {
      ...sampleWeather.current,
      highlights: { ...sampleWeather.current.highlights },
    },
    daily: sampleWeather.daily.map((day) => ({ ...day })),
  },
};

/* ==========================================================================
   2. Pure Helpers (Unit Conversion, Date Formatting, Condition Icons)
   ========================================================================== */

const WEATHER_ICON_MAP = {
  sunny: {
    src: 'assets/icons/sun.svg',
    alt: 'Sunny weather icon',
    theme: 'sunny',
  },
  clear: {
    src: 'assets/icons/sun.svg',
    alt: 'Clear sky icon',
    theme: 'sunny',
  },
  'partly-cloudy': {
    src: 'assets/icons/partly-cloudy.svg',
    alt: 'Partly cloudy weather icon',
    theme: 'partly-cloudy',
  },
  cloudy: {
    src: 'assets/icons/cloud.svg',
    alt: 'Cloudy weather icon',
    theme: 'cloudy',
  },
  rain: {
    src: 'assets/icons/rain.svg',
    alt: 'Light rain weather icon',
    theme: 'rain',
  },
  rainy: {
    src: 'assets/icons/rain.svg',
    alt: 'Rainy weather icon',
    theme: 'rain',
  },
  storm: {
    src: 'assets/icons/storm.svg',
    alt: 'Thunderstorm weather icon',
    theme: 'storm',
  },
};

function toFahrenheit(celsius) {
  return Math.round((celsius * 9) / 5 + 32);
}

function convertTemperature(tempC, unit) {
  if (typeof tempC !== 'number' || !Number.isFinite(tempC)) {
    return null;
  }
  return unit === 'F' ? toFahrenheit(tempC) : Math.round(tempC);
}

function formatTemperature(tempC, unit, includeUnitSymbol = true) {
  const converted = convertTemperature(tempC, unit);
  if (converted === null) {
    return '—';
  }
  return includeUnitSymbol ? `${converted}°${unit}` : `${converted}°`;
}

function formatDayName(dateString) {
  if (typeof dateString !== 'string' || !dateString.trim()) {
    return '—';
  }
  const parsedDate = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    return dateString;
  }
  return parsedDate.toLocaleDateString('en-US', { weekday: 'short' });
}

function getWeatherIcon(condition) {
  const normalized =
    typeof condition === 'string' ? condition.trim().toLowerCase() : '';
  return WEATHER_ICON_MAP[normalized] || WEATHER_ICON_MAP['partly-cloudy'];
}

/* ==========================================================================
   3. DOM Rendering Functions
   ========================================================================== */

const dom = {
  cityHeading: document.getElementById('current-city'),
  dateLabel: document.getElementById('current-date'),
  currentIcon: document.getElementById('current-icon'),
  currentTemp: document.getElementById('current-temp'),
  currentCondition: document.getElementById('current-condition'),
  feelsLike: document.getElementById('feels-like'),
  windSpeed: document.getElementById('wind-speed'),
  humidity: document.getElementById('humidity'),
  uvIndex: document.getElementById('uv-index'),
  visibility: document.getElementById('visibility'),
  pressure: document.getElementById('pressure'),
  daylight: document.getElementById('daylight'),
  forecastUnitNote: document.getElementById('forecast-unit-note'),
  forecastRow: document.getElementById('forecast-row'),
  unitToggle: document.getElementById('unit-toggle'),
  searchForm: document.getElementById('weather-search-form'),
  searchInput: document.getElementById('city-search'),
  searchFeedback: document.getElementById('search-feedback'),
};

function renderCityHeading(city, country) {
  if (!dom.cityHeading) return;
  dom.cityHeading.textContent = '';

  const safeCity = typeof city === 'string' && city.trim() ? city.trim() : 'Unknown City';
  const safeCountry = typeof country === 'string' ? country.trim() : '';

  if (safeCountry) {
    dom.cityHeading.append(`${safeCity}, `);
    const countrySpan = document.createElement('span');
    countrySpan.className = 'current-country';
    countrySpan.textContent = safeCountry;
    dom.cityHeading.appendChild(countrySpan);
  } else {
    dom.cityHeading.textContent = safeCity;
  }
}

function renderCurrent(data) {
  if (!data || typeof data !== 'object') return;

  const iconInfo = getWeatherIcon(data.condition);
  const unit = appState.unit;

  renderCityHeading(data.city, data.country);

  if (dom.dateLabel) {
    dom.dateLabel.textContent =
      data.dateLabel || 'Sample Local Observation';
  }

  if (dom.currentIcon) {
    dom.currentIcon.src = iconInfo.src;
    dom.currentIcon.alt = data.conditionText
      ? `${data.conditionText} weather icon`
      : iconInfo.alt;
  }

  if (dom.currentTemp) {
    dom.currentTemp.textContent = formatTemperature(data.temperatureC, unit, true);
  }

  if (dom.currentCondition) {
    dom.currentCondition.textContent = data.conditionText || 'Conditions unavailable';
  }

  if (dom.feelsLike) {
    dom.feelsLike.textContent = formatTemperature(data.feelsLikeC, unit, true);
  }

  if (dom.windSpeed) {
    const hasWind =
      typeof data.windSpeedKmh === 'number' && Number.isFinite(data.windSpeedKmh);
    dom.windSpeed.textContent = hasWind ? `${Math.round(data.windSpeedKmh)} km/h` : '—';
  }

  if (dom.humidity) {
    const hasHumidity =
      typeof data.humidityPercent === 'number' && Number.isFinite(data.humidityPercent);
    dom.humidity.textContent = hasHumidity ? `${Math.round(data.humidityPercent)}%` : '—';
  }

  const highlights = data.highlights || {};
  if (dom.uvIndex) dom.uvIndex.textContent = highlights.uvIndex || '—';
  if (dom.visibility) dom.visibility.textContent = highlights.visibility || '—';
  if (dom.pressure) dom.pressure.textContent = highlights.pressure || '—';
  if (dom.daylight) dom.daylight.textContent = highlights.daylight || '—';

  if (dom.forecastUnitNote) {
    dom.forecastUnitNote.textContent = `Weekly sample outlook (°${unit})`;
  }

  document.body.dataset.condition = iconInfo.theme;
}

function createForecastCard(day, unit) {
  const card = document.createElement('article');
  card.className = 'forecast-card';
  card.setAttribute('role', 'listitem');

  const dayHeading = document.createElement('h3');
  dayHeading.className = 'forecast-day';
  dayHeading.textContent = formatDayName(day.date);

  const iconInfo = getWeatherIcon(day.condition);
  const iconImg = document.createElement('img');
  iconImg.className = 'forecast-icon';
  iconImg.src = iconInfo.src;
  iconImg.alt = day.conditionText || iconInfo.alt;
  iconImg.width = 44;
  iconImg.height = 44;

  const conditionText = document.createElement('p');
  conditionText.className = 'forecast-condition';
  conditionText.textContent = day.conditionText || '—';

  const unitLabel = unit === 'F' ? 'Fahrenheit' : 'Celsius';
  const maxConverted = convertTemperature(day.tempMaxC, unit);
  const minConverted = convertTemperature(day.tempMinC, unit);

  const tempsParagraph = document.createElement('p');
  tempsParagraph.className = 'forecast-temps';

  const maxSpan = document.createElement('span');
  maxSpan.className = 'forecast-temp-max';
  maxSpan.textContent = formatTemperature(day.tempMaxC, unit, false);
  if (maxConverted !== null) {
    maxSpan.setAttribute('aria-label', `High ${maxConverted} degrees ${unitLabel}`);
  }

  const sepSpan = document.createElement('span');
  sepSpan.className = 'forecast-temp-sep';
  sepSpan.setAttribute('aria-hidden', 'true');
  sepSpan.textContent = '/';

  const minSpan = document.createElement('span');
  minSpan.className = 'forecast-temp-min';
  minSpan.textContent = formatTemperature(day.tempMinC, unit, false);
  if (minConverted !== null) {
    minSpan.setAttribute('aria-label', `Low ${minConverted} degrees ${unitLabel}`);
  }

  tempsParagraph.append(maxSpan, ' ', sepSpan, ' ', minSpan);
  card.append(dayHeading, iconImg, conditionText, tempsParagraph);

  return card;
}

function renderForecast(days) {
  if (!dom.forecastRow) return;
  dom.forecastRow.textContent = '';

  if (!Array.isArray(days) || days.length === 0) {
    const emptyState = document.createElement('p');
    emptyState.className = 'forecast-empty';
    emptyState.textContent = 'Forecast data is currently unavailable.';
    dom.forecastRow.appendChild(emptyState);
    return;
  }

  const fragment = document.createDocumentFragment();
  days.forEach((day) => {
    fragment.appendChild(createForecastCard(day, appState.unit));
  });
  dom.forecastRow.appendChild(fragment);
}

function renderUnitToggle(unit) {
  if (!dom.unitToggle) return;
  dom.unitToggle.setAttribute('aria-pressed', unit === 'F' ? 'true' : 'false');

  const options = dom.unitToggle.querySelectorAll('.unit-option');
  options.forEach((option) => {
    option.classList.toggle('is-active', option.dataset.unit === unit);
  });
}

function setSearchFeedback(message, type = 'info') {
  if (!dom.searchFeedback) return;
  dom.searchFeedback.textContent = message;
  dom.searchFeedback.classList.remove('is-error', 'is-info');
  if (message) {
    dom.searchFeedback.classList.add(type === 'error' ? 'is-error' : 'is-info');
  }
}

function renderDashboard() {
  renderCurrent(appState.weather.current);
  renderForecast(appState.weather.daily);
  renderUnitToggle(appState.unit);
}

/* ==========================================================================
   4. Event Handlers & Initialization
   ========================================================================== */

function handleUnitToggle() {
  appState.unit = appState.unit === 'C' ? 'F' : 'C';
  renderDashboard();
}

function handleSearchSubmit(event) {
  event.preventDefault();
  if (!dom.searchInput) return;

  const query = dom.searchInput.value.trim();
  if (!query) {
    setSearchFeedback('Please enter a city name before searching.', 'error');
    dom.searchInput.focus();
    return;
  }

  const isDefaultCity = query.toLowerCase() === DEFAULT_CITY.toLowerCase();
  appState.weather.current.city = isDefaultCity ? DEFAULT_CITY : query;
  appState.weather.current.country = isDefaultCity ? DEFAULT_COUNTRY : '';

  renderCurrent(appState.weather.current);
  setSearchFeedback(
    `Showing Week 2 sample weather for "${appState.weather.current.city}". Live Open-Meteo search will be added in Week 3.`,
    'info'
  );
}

function initDashboard() {
  renderDashboard();

  if (dom.unitToggle) {
    dom.unitToggle.addEventListener('click', handleUnitToggle);
  }

  if (dom.searchForm) {
    dom.searchForm.addEventListener('submit', handleSearchSubmit);
  }
}

initDashboard();
