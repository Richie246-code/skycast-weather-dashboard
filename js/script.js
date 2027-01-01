/**
 * SkyCast — Weather Dashboard
 * Week 4: Saved Cities, localStorage Persistence, Responsive Polish,
 * Accessibility, Hourly Temperature Chart & Open-Meteo Live Weather.
 *
 * Architecture:
 * 1. Configuration, Storage Keys, WMO Weather Code Mapping & State
 * 2. localStorage Persistence & Validation Helpers
 * 3. Pure Conversion & Formatting Helpers
 * 4. Open-Meteo API Layer (getCoordinates, getWeather)
 * 5. Data Transformation Layer (transformOpenMeteoWeather)
 * 6. DOM Rendering (Current, Saved Cities, Forecast, Hourly Chart, States)
 * 7. Workflows, Event Handlers & Initialization
 */

'use strict';

/* ==========================================================================
   1. Configuration, Storage Keys & State
   ========================================================================== */

const DEFAULT_CITY = 'Kampala';
const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 12000;

const STORAGE_KEYS = {
  SAVED_CITIES: 'skycast_saved_cities',
  LAST_CITY: 'skycast_last_city',
  UNIT: 'skycast_unit',
};

const WEATHER_ICON_MAP = {
  sunny: {
    src: 'assets/icons/sun.svg',
    alt: 'Clear sky weather icon',
    theme: 'sunny',
    emoji: '☀️',
  },
  'partly-cloudy': {
    src: 'assets/icons/partly-cloudy.svg',
    alt: 'Partly cloudy weather icon',
    theme: 'partly-cloudy',
    emoji: '⛅',
  },
  cloudy: {
    src: 'assets/icons/cloud.svg',
    alt: 'Cloudy weather icon',
    theme: 'cloudy',
    emoji: '☁️',
  },
  fog: {
    src: 'assets/icons/fog.svg',
    alt: 'Foggy weather icon',
    theme: 'fog',
    emoji: '🌫️',
  },
  rain: {
    src: 'assets/icons/rain.svg',
    alt: 'Rain weather icon',
    theme: 'rain',
    emoji: '🌧️',
  },
  snow: {
    src: 'assets/icons/snow.svg',
    alt: 'Snow weather icon',
    theme: 'snow',
    emoji: '❄️',
  },
  storm: {
    src: 'assets/icons/storm.svg',
    alt: 'Thunderstorm weather icon',
    theme: 'storm',
    emoji: '⛈️',
  },
};

const WMO_WEATHER_CODE_MAP = {
  0: { description: 'Clear Sky', icon: 'sunny', emoji: '☀️' },
  1: { description: 'Mainly Clear', icon: 'partly-cloudy', emoji: '🌤️' },
  2: { description: 'Partly Cloudy', icon: 'partly-cloudy', emoji: '⛅' },
  3: { description: 'Overcast', icon: 'cloudy', emoji: '☁️' },
  45: { description: 'Fog', icon: 'fog', emoji: '🌫️' },
  48: { description: 'Rime Fog', icon: 'fog', emoji: '🌫️' },
  51: { description: 'Light Drizzle', icon: 'rain', emoji: '🌦️' },
  53: { description: 'Moderate Drizzle', icon: 'rain', emoji: '🌦️' },
  55: { description: 'Dense Drizzle', icon: 'rain', emoji: '🌧️' },
  56: { description: 'Freezing Drizzle', icon: 'rain', emoji: '🌧️' },
  57: { description: 'Heavy Freezing Drizzle', icon: 'rain', emoji: '🌧️' },
  61: { description: 'Light Rain', icon: 'rain', emoji: '🌧️' },
  63: { description: 'Moderate Rain', icon: 'rain', emoji: '🌧️' },
  65: { description: 'Heavy Rain', icon: 'rain', emoji: '🌧️' },
  66: { description: 'Freezing Rain', icon: 'rain', emoji: '🌧️' },
  67: { description: 'Heavy Freezing Rain', icon: 'rain', emoji: '🌧️' },
  71: { description: 'Light Snow', icon: 'snow', emoji: '❄️' },
  73: { description: 'Moderate Snow', icon: 'snow', emoji: '❄️' },
  75: { description: 'Heavy Snow', icon: 'snow', emoji: '❄️' },
  77: { description: 'Snow Grains', icon: 'snow', emoji: '❄️' },
  80: { description: 'Light Showers', icon: 'rain', emoji: '🌦️' },
  81: { description: 'Rain Showers', icon: 'rain', emoji: '🌧️' },
  82: { description: 'Violent Showers', icon: 'storm', emoji: '⛈️' },
  85: { description: 'Light Snow Showers', icon: 'snow', emoji: '🌨️' },
  86: { description: 'Heavy Snow Showers', icon: 'snow', emoji: '🌨️' },
  95: { description: 'Thunderstorm', icon: 'storm', emoji: '⛈️' },
  96: { description: 'Thunderstorm with Hail', icon: 'storm', emoji: '⛈️' },
  99: { description: 'Severe Thunderstorm', icon: 'storm', emoji: '⛈️' },
};

const appState = {
  unit: 'C',
  isLoading: false,
  weather: null,
  activeLocation: null,
  savedCities: [],
};

/* ==========================================================================
   2. localStorage Persistence & Validation Helpers
   ========================================================================== */

function safeGetStorageItem(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage.getItem(key);
  } catch (error) {
    console.error(`[SkyCast] Failed reading storage key "${key}":`, error);
    return null;
  }
}

function safeSetStorageItem(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.error(`[SkyCast] Failed writing storage key "${key}":`, error);
    return false;
  }
}

function normalizeCityKey(name, country = '') {
  const safeName = typeof name === 'string' ? name.trim().toLowerCase() : '';
  const safeCountry = typeof country === 'string' ? country.trim().toLowerCase() : '';
  return `${safeName}|${safeCountry}`;
}

function isValidCityRecord(city) {
  if (!city || typeof city !== 'object') return false;
  if (typeof city.name !== 'string' || !city.name.trim()) return false;
  if (city.country !== undefined && typeof city.country !== 'string') return false;
  if (
    typeof city.latitude !== 'number' ||
    !Number.isFinite(city.latitude) ||
    city.latitude < -90 ||
    city.latitude > 90
  ) {
    return false;
  }
  if (
    typeof city.longitude !== 'number' ||
    !Number.isFinite(city.longitude) ||
    city.longitude < -180 ||
    city.longitude > 180
  ) {
    return false;
  }
  return true;
}

function sanitizeCityRecord(city) {
  return {
    name: city.name.trim(),
    country: typeof city.country === 'string' ? city.country.trim() : '',
    latitude: city.latitude,
    longitude: city.longitude,
  };
}

function saveCitiesToStorage(cities = appState.savedCities) {
  const validCities = Array.isArray(cities)
    ? cities.filter(isValidCityRecord).map(sanitizeCityRecord)
    : [];
  return safeSetStorageItem(
    STORAGE_KEYS.SAVED_CITIES,
    JSON.stringify(validCities)
  );
}

function loadCitiesFromStorage() {
  const raw = safeGetStorageItem(STORAGE_KEYS.SAVED_CITIES);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seenKeys = new Set();
    const valid = [];

    parsed.forEach((entry) => {
      if (!isValidCityRecord(entry)) return;
      const sanitized = sanitizeCityRecord(entry);
      const key = normalizeCityKey(sanitized.name, sanitized.country);
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        valid.push(sanitized);
      }
    });

    return valid;
  } catch (error) {
    console.error('[SkyCast] Corrupted saved cities in localStorage; resetting fallback.', error);
    return [];
  }
}

function saveLastCityToStorage(city) {
  if (!isValidCityRecord(city)) return false;
  return safeSetStorageItem(
    STORAGE_KEYS.LAST_CITY,
    JSON.stringify(sanitizeCityRecord(city))
  );
}

function loadLastCityFromStorage() {
  const raw = safeGetStorageItem(STORAGE_KEYS.LAST_CITY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (!isValidCityRecord(parsed)) return null;
    return sanitizeCityRecord(parsed);
  } catch (error) {
    console.error('[SkyCast] Corrupted last city in localStorage; using default.', error);
    return null;
  }
}

function saveUnitPreference(unit) {
  const safeUnit = unit === 'F' ? 'F' : 'C';
  return safeSetStorageItem(STORAGE_KEYS.UNIT, safeUnit);
}

function loadUnitPreference() {
  const raw = safeGetStorageItem(STORAGE_KEYS.UNIT);
  return raw === 'F' ? 'F' : 'C';
}

/* ==========================================================================
   3. Pure Helpers (Unit Conversion, Date Formatting, Weather Codes)
   ========================================================================== */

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

function formatObservationDate(isoTime) {
  if (typeof isoTime === 'string' && isoTime.includes('T')) {
    const [datePart, timePart] = isoTime.split('T');
    const parsedDate = new Date(`${datePart}T00:00:00`);
    if (!Number.isNaN(parsedDate.getTime())) {
      const formattedDate = parsedDate.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
      const localClock = timePart ? timePart.slice(0, 5) : '';
      return localClock
        ? `${formattedDate} · ${localClock} local`
        : `${formattedDate} · Live Open-Meteo`;
    }
  }
  return 'Live Open-Meteo Observation';
}

function formatDaylightWindow(sunriseIso, sunsetIso) {
  const extractTime = (iso) => {
    if (typeof iso !== 'string' || !iso.includes('T')) return null;
    const timePart = iso.split('T')[1];
    return timePart ? timePart.slice(0, 5) : null;
  };
  const sunrise = extractTime(sunriseIso);
  const sunset = extractTime(sunsetIso);
  if (!sunrise || !sunset) return '—';
  return `${sunrise} – ${sunset}`;
}

function formatUvSummary(uvValue) {
  if (typeof uvValue !== 'number' || !Number.isFinite(uvValue)) {
    return '—';
  }
  const rounded = Math.round(uvValue);
  let level = 'Low';
  if (rounded >= 11) level = 'Extreme';
  else if (rounded >= 8) level = 'Very High';
  else if (rounded >= 6) level = 'High';
  else if (rounded >= 3) level = 'Moderate';
  return `${rounded} · ${level}`;
}

function getWeatherCodeInfo(codeOrCondition) {
  if (typeof codeOrCondition === 'number' && Number.isFinite(codeOrCondition)) {
    return (
      WMO_WEATHER_CODE_MAP[codeOrCondition] || {
        description: 'Partly Cloudy',
        icon: 'partly-cloudy',
        emoji: '⛅',
      }
    );
  }

  const normalized =
    typeof codeOrCondition === 'string' ? codeOrCondition.trim().toLowerCase() : '';
  const iconEntry = WEATHER_ICON_MAP[normalized] || WEATHER_ICON_MAP['partly-cloudy'];
  return {
    description: 'Partly Cloudy',
    icon: normalized in WEATHER_ICON_MAP ? normalized : 'partly-cloudy',
    emoji: iconEntry.emoji,
  };
}

function getWeatherEmoji(conditionOrCode) {
  return getWeatherCodeInfo(conditionOrCode).emoji;
}

function getWeatherIcon(conditionOrCode) {
  const codeInfo = getWeatherCodeInfo(conditionOrCode);
  return WEATHER_ICON_MAP[codeInfo.icon] || WEATHER_ICON_MAP['partly-cloudy'];
}

/* ==========================================================================
   4. Open-Meteo API Retrieval Layer
   ========================================================================== */

async function fetchJsonWithTimeout(url, label) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`${label} failed (HTTP ${response.status})`);
    }
    return await response.json();
  } finally {
    clearTimeout(timerId);
  }
}

async function getCoordinates(city) {
  const trimmedCity = typeof city === 'string' ? city.trim() : '';
  if (!trimmedCity) {
    throw new Error('Please enter a city name.');
  }

  const params = new URLSearchParams({
    name: trimmedCity,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const data = await fetchJsonWithTimeout(
    `${GEOCODING_API_URL}?${params.toString()}`,
    'Geocoding lookup'
  );

  if (!data || !Array.isArray(data.results) || data.results.length === 0) {
    return { found: false };
  }

  const match = data.results[0];
  if (!Number.isFinite(match.latitude) || !Number.isFinite(match.longitude)) {
    return { found: false };
  }

  return {
    found: true,
    name: match.name || trimmedCity,
    country: match.country || '',
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

async function getWeather(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error('Invalid coordinates supplied for weather lookup.');
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'weather_code',
      'wind_speed_10m',
      'surface_pressure',
    ].join(','),
    hourly: 'temperature_2m',
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
    ].join(','),
    timezone: 'auto',
  });

  const data = await fetchJsonWithTimeout(
    `${FORECAST_API_URL}?${params.toString()}`,
    'Weather forecast lookup'
  );

  if (!data || !data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw new Error('Open-Meteo returned an incomplete forecast payload.');
  }

  return data;
}

/* ==========================================================================
   5. Data Transformation Layer (Open-Meteo -> Dashboard Shape)
   ========================================================================== */

function extractTodayHourlyPoints(apiData) {
  const hourlyApi = apiData.hourly;
  if (
    !hourlyApi ||
    !Array.isArray(hourlyApi.time) ||
    !Array.isArray(hourlyApi.temperature_2m)
  ) {
    return [];
  }

  const currentIso =
    typeof apiData.current.time === 'string' ? apiData.current.time : '';
  const todayDate = currentIso.includes('T')
    ? currentIso.split('T')[0]
    : (apiData.daily.time[0] || '');
  const currentHour = currentIso.includes('T')
    ? Number(currentIso.split('T')[1].slice(0, 2))
    : -1;

  const todayAllHours = [];
  for (let i = 0; i < hourlyApi.time.length; i++) {
    const timeStr = hourlyApi.time[i];
    const tempVal = hourlyApi.temperature_2m[i];
    if (typeof timeStr !== 'string' || !timeStr.startsWith(todayDate)) continue;
    if (typeof tempVal !== 'number' || !Number.isFinite(tempVal)) continue;

    const hourNum = Number(timeStr.split('T')[1]?.slice(0, 2));
    if (!Number.isFinite(hourNum)) continue;

    todayAllHours.push({
      hour: hourNum,
      timeLabel: `${String(hourNum).padStart(2, '0')}:00`,
      tempC: tempVal,
    });
  }

  // Sample every 3 hours (00:00 .. 21:00 -> 8 points) for clean readability on all screens.
  const sampled = todayAllHours.filter((point) => point.hour % 3 === 0);
  const points = sampled.length > 0 ? sampled : todayAllHours.slice(0, 8);

  let closestHour = null;
  if (Number.isFinite(currentHour) && currentHour >= 0 && points.length > 0) {
    closestHour = points.reduce((best, item) =>
      Math.abs(item.hour - currentHour) < Math.abs(best.hour - currentHour)
        ? item
        : best
    ).hour;
  }

  return points.map((point) => ({
    ...point,
    isCurrentHour: closestHour !== null && point.hour === closestHour,
  }));
}

function transformOpenMeteoWeather(location, apiData) {
  const currentApi = apiData.current;
  const dailyApi = apiData.daily;

  const currentCode = Number(currentApi.weather_code);
  const currentInfo = getWeatherCodeInfo(
    Number.isFinite(currentCode) ? currentCode : null
  );

  const sunriseList = Array.isArray(dailyApi.sunrise) ? dailyApi.sunrise : [];
  const sunsetList = Array.isArray(dailyApi.sunset) ? dailyApi.sunset : [];
  const uvList = Array.isArray(dailyApi.uv_index_max) ? dailyApi.uv_index_max : [];
  const dailyCodes = Array.isArray(dailyApi.weather_code) ? dailyApi.weather_code : [];
  const dailyMax = Array.isArray(dailyApi.temperature_2m_max)
    ? dailyApi.temperature_2m_max
    : [];
  const dailyMin = Array.isArray(dailyApi.temperature_2m_min)
    ? dailyApi.temperature_2m_min
    : [];

  const pressureValue =
    typeof currentApi.surface_pressure === 'number' &&
    Number.isFinite(currentApi.surface_pressure)
      ? `${Math.round(currentApi.surface_pressure)} hPa`
      : '—';

  const elevationValue =
    typeof apiData.elevation === 'number' && Number.isFinite(apiData.elevation)
      ? `${Math.round(apiData.elevation)} m`
      : '—';

  const daily = dailyApi.time.slice(0, 7).map((dateStr, index) => {
    const dayCode = Number(dailyCodes[index]);
    const dayInfo = getWeatherCodeInfo(Number.isFinite(dayCode) ? dayCode : null);

    return {
      date: dateStr,
      weatherCode: Number.isFinite(dayCode) ? dayCode : null,
      condition: dayInfo.icon,
      conditionText: dayInfo.description,
      tempMaxC: dailyMax[index],
      tempMinC: dailyMin[index],
    };
  });

  return {
    current: {
      city: location.name,
      country: location.country || '',
      dateLabel: formatObservationDate(currentApi.time),
      temperatureC: currentApi.temperature_2m,
      feelsLikeC: currentApi.apparent_temperature,
      windSpeedKmh: currentApi.wind_speed_10m,
      humidityPercent: currentApi.relative_humidity_2m,
      weatherCode: Number.isFinite(currentCode) ? currentCode : null,
      condition: currentInfo.icon,
      conditionText: currentInfo.description,
      highlights: {
        uvIndex: formatUvSummary(uvList[0]),
        elevation: elevationValue,
        pressure: pressureValue,
        daylight: formatDaylightWindow(sunriseList[0], sunsetList[0]),
      },
    },
    daily,
    hourly: extractTodayHourlyPoints(apiData),
  };
}

/* ==========================================================================
   6. DOM Rendering & Loading/Error State Management
   ========================================================================== */

const dom = {
  statusBadge: document.getElementById('status-badge'),
  statusText: document.getElementById('status-text'),
  currentSection: document.getElementById('current-weather'),
  currentEyebrow: document.getElementById('current-eyebrow'),
  cityHeading: document.getElementById('current-city'),
  saveCityButton: document.getElementById('save-city-button'),
  saveCityLabel: document.getElementById('save-city-label'),
  dateLabel: document.getElementById('current-date'),
  currentIcon: document.getElementById('current-icon'),
  currentTemp: document.getElementById('current-temp'),
  currentCondition: document.getElementById('current-condition'),
  feelsLike: document.getElementById('feels-like'),
  windSpeed: document.getElementById('wind-speed'),
  humidity: document.getElementById('humidity'),
  uvIndex: document.getElementById('uv-index'),
  elevation: document.getElementById('elevation'),
  pressure: document.getElementById('pressure'),
  daylight: document.getElementById('daylight'),
  forecastUnitNote: document.getElementById('forecast-unit-note'),
  forecastRow: document.getElementById('forecast-row'),
  hourlyChart: document.getElementById('hourly-chart'),
  hourlySummary: document.getElementById('hourly-summary'),
  savedCitiesList: document.getElementById('saved-cities-list'),
  savedCitiesCount: document.getElementById('saved-cities-count'),
  unitToggle: document.getElementById('unit-toggle'),
  searchForm: document.getElementById('weather-search-form'),
  searchInput: document.getElementById('city-search'),
  searchButton: document.getElementById('search-button'),
  locationButton: document.getElementById('location-button'),
  searchFeedback: document.getElementById('search-feedback'),
};

function isCitySaved(city) {
  if (!isValidCityRecord(city)) return false;
  const targetKey = normalizeCityKey(city.name, city.country);
  return appState.savedCities.some(
    (saved) => normalizeCityKey(saved.name, saved.country) === targetKey
  );
}

function setStatusBadge(mode, text) {
  if (!dom.statusBadge || !dom.statusText) return;
  dom.statusBadge.classList.remove('is-loading', 'is-live', 'is-error');
  if (mode === 'loading') dom.statusBadge.classList.add('is-loading');
  else if (mode === 'live') dom.statusBadge.classList.add('is-live');
  else if (mode === 'error') dom.statusBadge.classList.add('is-error');
  dom.statusText.textContent = text;
}

function setSearchFeedback(message, type = 'info') {
  if (!dom.searchFeedback) return;
  dom.searchFeedback.textContent = message;
  dom.searchFeedback.classList.remove('is-error', 'is-info');
  if (message) {
    dom.searchFeedback.classList.add(type === 'error' ? 'is-error' : 'is-info');
  }
}

function setLoadingState(isLoading, feedbackMessage = '') {
  appState.isLoading = isLoading;

  if (dom.searchButton) {
    dom.searchButton.disabled = isLoading;
    dom.searchButton.textContent = isLoading ? 'Loading...' : 'Search';
  }

  if (dom.locationButton) {
    dom.locationButton.disabled = isLoading;
  }

  if (dom.currentSection) {
    dom.currentSection.classList.toggle('is-loading', isLoading);
  }
  if (dom.forecastRow) {
    dom.forecastRow.classList.toggle('is-loading', isLoading);
  }
  if (dom.hourlyChart) {
    dom.hourlyChart.classList.toggle('is-loading', isLoading);
  }

  renderSaveButton();
  renderSavedCities();

  if (isLoading) {
    setStatusBadge('loading', 'Loading · Open-Meteo');
    setSearchFeedback(feedbackMessage || 'Loading live weather data...', 'info');
  }
}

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

function renderSaveButton() {
  if (!dom.saveCityButton || !dom.saveCityLabel) return;

  const active = appState.activeLocation;
  const canSaveLocation =
    !appState.isLoading &&
    appState.weather !== null &&
    isValidCityRecord(active) &&
    !active.isRawCoordinates;

  dom.saveCityButton.disabled = !canSaveLocation;

  if (!canSaveLocation && (!active || active.isRawCoordinates)) {
    dom.saveCityButton.classList.remove('is-saved');
    dom.saveCityButton.setAttribute('aria-pressed', 'false');
    dom.saveCityLabel.textContent = 'Save city';
    dom.saveCityButton.setAttribute('aria-label', 'Save current city to favourites');
    return;
  }

  const alreadySaved = isCitySaved(active);
  dom.saveCityButton.classList.toggle('is-saved', alreadySaved);
  dom.saveCityButton.setAttribute('aria-pressed', alreadySaved ? 'true' : 'false');
  dom.saveCityLabel.textContent = alreadySaved ? 'Saved' : 'Save city';
  const cityLabel = active.country
    ? `${active.name}, ${active.country}`
    : active.name;
  dom.saveCityButton.setAttribute(
    'aria-label',
    alreadySaved
      ? `${cityLabel} is saved in your favourites`
      : `Save ${cityLabel} to favourites`
  );
}

function renderSavedCities() {
  if (!dom.savedCitiesList) return;
  dom.savedCitiesList.textContent = '';

  const count = appState.savedCities.length;
  if (dom.savedCitiesCount) {
    dom.savedCitiesCount.textContent = `${count} saved`;
  }

  if (count === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'saved-cities-empty';
    emptyMsg.textContent =
      'No saved cities yet. Search for a city and click Save city for quick one-click access.';
    dom.savedCitiesList.appendChild(emptyMsg);
    return;
  }

  const activeKey = appState.activeLocation
    ? normalizeCityKey(appState.activeLocation.name, appState.activeLocation.country)
    : '';

  const fragment = document.createDocumentFragment();

  appState.savedCities.forEach((city) => {
    const cityKey = normalizeCityKey(city.name, city.country);
    const isActive = Boolean(activeKey) && cityKey === activeKey;
    const cityLabel = city.country ? `${city.name}, ${city.country}` : city.name;

    const chip = document.createElement('div');
    chip.className = `saved-city-chip${isActive ? ' is-active' : ''}`;
    chip.setAttribute('role', 'listitem');

    const loadButton = document.createElement('button');
    loadButton.type = 'button';
    loadButton.className = 'saved-city-load';
    loadButton.disabled = appState.isLoading;
    loadButton.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    loadButton.setAttribute('aria-label', `Load live weather for ${cityLabel}`);
    loadButton.dataset.cityKey = cityKey;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'saved-city-name';
    nameSpan.textContent = city.name;
    loadButton.appendChild(nameSpan);

    if (city.country) {
      const countrySpan = document.createElement('span');
      countrySpan.className = 'saved-city-country';
      countrySpan.textContent = city.country;
      loadButton.appendChild(countrySpan);
    }

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'saved-city-remove';
    removeButton.disabled = appState.isLoading;
    removeButton.setAttribute('aria-label', `Remove ${cityLabel} from saved cities`);
    removeButton.title = `Remove ${cityLabel}`;
    removeButton.textContent = '×';
    removeButton.dataset.removeKey = cityKey;

    chip.append(loadButton, removeButton);
    fragment.appendChild(chip);
  });

  dom.savedCitiesList.appendChild(fragment);
}

function renderCurrent(data) {
  if (!data || typeof data !== 'object') return;

  const iconKey =
    typeof data.weatherCode === 'number' ? data.weatherCode : data.condition;
  const iconInfo = getWeatherIcon(iconKey);
  const unit = appState.unit;

  if (dom.currentEyebrow) {
    dom.currentEyebrow.textContent = 'Current Weather · Live Open-Meteo';
  }

  renderCityHeading(data.city, data.country);

  if (dom.dateLabel) {
    dom.dateLabel.textContent = data.dateLabel || 'Live Open-Meteo Observation';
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
  if (dom.elevation) dom.elevation.textContent = highlights.elevation || '—';
  if (dom.pressure) dom.pressure.textContent = highlights.pressure || '—';
  if (dom.daylight) dom.daylight.textContent = highlights.daylight || '—';

  if (dom.forecastUnitNote) {
    dom.forecastUnitNote.textContent = `7-day live forecast (°${unit})`;
  }

  document.body.dataset.condition = iconInfo.theme;
  renderSaveButton();
}

function createForecastCard(day, unit) {
  const card = document.createElement('article');
  card.className = 'forecast-card';
  card.setAttribute('role', 'listitem');

  const dayHeading = document.createElement('h3');
  dayHeading.className = 'forecast-day';
  dayHeading.textContent = formatDayName(day.date);

  const iconKey =
    typeof day.weatherCode === 'number' ? day.weatherCode : day.condition;
  const iconInfo = getWeatherIcon(iconKey);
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

function renderHourlyChart(hourlyPoints) {
  if (!dom.hourlyChart) return;
  dom.hourlyChart.textContent = '';

  const unit = appState.unit;

  if (!Array.isArray(hourlyPoints) || hourlyPoints.length === 0) {
    if (dom.hourlySummary) {
      dom.hourlySummary.textContent = `3-hour intervals (°${unit})`;
    }
    const emptyState = document.createElement('p');
    emptyState.className = 'forecast-empty';
    emptyState.textContent = 'Hourly temperature readings are currently unavailable.';
    dom.hourlyChart.appendChild(emptyState);
    return;
  }

  const tempsC = hourlyPoints.map((pt) => pt.tempC);
  const minC = Math.min(...tempsC);
  const maxC = Math.max(...tempsC);
  const spanC = Math.max(maxC - minC, 1);

  if (dom.hourlySummary) {
    const minStr = formatTemperature(minC, unit, false);
    const maxStr = formatTemperature(maxC, unit, true);
    dom.hourlySummary.textContent = `Today's range: ${minStr} – ${maxStr}`;
  }

  const unitLabel = unit === 'F' ? 'Fahrenheit' : 'Celsius';
  const fragment = document.createDocumentFragment();

  hourlyPoints.forEach((pt) => {
    const item = document.createElement('div');
    item.className = `hourly-bar-item${pt.isCurrentHour ? ' is-current-hour' : ''}`;
    item.setAttribute('role', 'listitem');

    const convertedVal = convertTemperature(pt.tempC, unit);
    item.setAttribute(
      'aria-label',
      `${pt.timeLabel}: ${convertedVal !== null ? `${convertedVal} degrees ${unitLabel}` : 'unavailable'}`
    );

    const tempLabel = document.createElement('span');
    tempLabel.className = 'hourly-bar-temp';
    tempLabel.textContent = formatTemperature(pt.tempC, unit, false);

    const track = document.createElement('div');
    track.className = 'hourly-bar-track';
    track.setAttribute('aria-hidden', 'true');

    const fill = document.createElement('div');
    fill.className = 'hourly-bar-fill';
    const ratio = (pt.tempC - minC) / spanC;
    const heightPct = Math.round(28 + ratio * 72);
    fill.style.setProperty('--bar-height', `${heightPct}%`);
    track.appendChild(fill);

    const timeLabel = document.createElement('span');
    timeLabel.className = 'hourly-bar-time';
    timeLabel.textContent = pt.timeLabel;

    item.append(tempLabel, track, timeLabel);
    fragment.appendChild(item);
  });

  dom.hourlyChart.appendChild(fragment);
}

function renderUnavailableState(headingTitle, detailMessage) {
  appState.weather = null;
  appState.activeLocation = null;

  if (dom.currentEyebrow) {
    dom.currentEyebrow.textContent = 'Weather Status';
  }
  if (dom.cityHeading) {
    dom.cityHeading.textContent = headingTitle;
  }
  if (dom.dateLabel) {
    dom.dateLabel.textContent = detailMessage;
  }
  if (dom.currentIcon) {
    dom.currentIcon.src = WEATHER_ICON_MAP.cloudy.src;
    dom.currentIcon.alt = 'Weather data unavailable';
  }
  if (dom.currentTemp) dom.currentTemp.textContent = '—';
  if (dom.currentCondition) dom.currentCondition.textContent = 'Unavailable';
  if (dom.feelsLike) dom.feelsLike.textContent = '—';
  if (dom.windSpeed) dom.windSpeed.textContent = '—';
  if (dom.humidity) dom.humidity.textContent = '—';
  if (dom.uvIndex) dom.uvIndex.textContent = '—';
  if (dom.elevation) dom.elevation.textContent = '—';
  if (dom.pressure) dom.pressure.textContent = '—';
  if (dom.daylight) dom.daylight.textContent = '—';

  if (dom.forecastRow) {
    dom.forecastRow.textContent = '';
    const emptyState = document.createElement('p');
    emptyState.className = 'forecast-empty';
    emptyState.textContent = detailMessage;
    dom.forecastRow.appendChild(emptyState);
  }

  if (dom.hourlyChart) {
    dom.hourlyChart.textContent = '';
    const emptyHourly = document.createElement('p');
    emptyHourly.className = 'forecast-empty';
    emptyHourly.textContent = detailMessage;
    dom.hourlyChart.appendChild(emptyHourly);
  }

  delete document.body.dataset.condition;
  renderSaveButton();
  renderSavedCities();
}

function renderUnitToggle(unit) {
  if (!dom.unitToggle) return;
  dom.unitToggle.setAttribute('aria-pressed', unit === 'F' ? 'true' : 'false');

  const options = dom.unitToggle.querySelectorAll('.unit-option');
  options.forEach((option) => {
    option.classList.toggle('is-active', option.dataset.unit === unit);
  });
}

function renderDashboard() {
  renderUnitToggle(appState.unit);
  renderSavedCities();
  if (!appState.weather) {
    renderSaveButton();
    return;
  }
  renderCurrent(appState.weather.current);
  renderForecast(appState.weather.daily);
  renderHourlyChart(appState.weather.hourly);
}

/* ==========================================================================
   7. Weather Workflows, Saved City Actions & Event Handlers
   ========================================================================== */

function getFriendlyErrorMessage(error) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'Unable to retrieve weather data. Please check your internet connection and try again.';
  }
  if (error && (error.name === 'AbortError' || error instanceof TypeError)) {
    return 'Unable to retrieve weather data. Please check your internet connection and try again.';
  }
  return 'Weather service is temporarily unavailable. Please try again shortly.';
}

async function loadWeatherForLocation(location, options = { showSuccessFeedback: true, persistLastCity: true }) {
  if (appState.isLoading || !isValidCityRecord(location)) return;

  const cityLabel = location.country
    ? `${location.name}, ${location.country}`
    : location.name;
  setLoadingState(true, `Loading live weather for ${cityLabel}...`);

  try {
    const rawForecast = await getWeather(location.latitude, location.longitude);
    appState.activeLocation = location;
    appState.weather = transformOpenMeteoWeather(location, rawForecast);

    if (options.persistLastCity && !location.isRawCoordinates) {
      saveLastCityToStorage(location);
    }

    renderDashboard();
    setStatusBadge('live', 'Live Data · Open-Meteo');

    if (options.showSuccessFeedback) {
      setSearchFeedback(`Showing live weather for ${cityLabel}.`, 'info');
    } else {
      setSearchFeedback('');
    }
  } catch (error) {
    console.error('[SkyCast] Failed to load location weather:', error);
    const friendlyMessage = getFriendlyErrorMessage(error);
    setStatusBadge('error', 'Connection error');
    setSearchFeedback(friendlyMessage, 'error');
    renderUnavailableState('Weather unavailable', friendlyMessage);
  } finally {
    setLoadingState(false);
  }
}

async function loadWeatherByCity(city, options = { showSuccessFeedback: true }) {
  if (appState.isLoading) return;

  setLoadingState(true, `Loading live weather for "${city}"...`);

  try {
    const location = await getCoordinates(city);
    if (!location.found) {
      setStatusBadge('error', 'City not found');
      setSearchFeedback(`City not found: "${city}". Try another city name.`, 'error');
      renderUnavailableState(
        'City not found',
        `No matching location was found for "${city}".`
      );
      return;
    }

    const rawForecast = await getWeather(location.latitude, location.longitude);
    appState.activeLocation = {
      name: location.name,
      country: location.country || '',
      latitude: location.latitude,
      longitude: location.longitude,
      isRawCoordinates: false,
    };
    appState.weather = transformOpenMeteoWeather(appState.activeLocation, rawForecast);
    saveLastCityToStorage(appState.activeLocation);

    renderDashboard();
    setStatusBadge('live', 'Live Data · Open-Meteo');

    if (options.showSuccessFeedback) {
      const locationLabel = location.country
        ? `${location.name}, ${location.country}`
        : location.name;
      setSearchFeedback(`Showing live weather for ${locationLabel}.`, 'info');
    } else {
      setSearchFeedback('');
    }
  } catch (error) {
    console.error('[SkyCast] Failed to load city weather:', error);
    const friendlyMessage = getFriendlyErrorMessage(error);
    setStatusBadge('error', 'Connection error');
    setSearchFeedback(friendlyMessage, 'error');
    renderUnavailableState('Weather unavailable', friendlyMessage);
  } finally {
    setLoadingState(false);
  }
}

function handleSaveCurrentCity() {
  const active = appState.activeLocation;
  if (
    appState.isLoading ||
    appState.weather === null ||
    !isValidCityRecord(active) ||
    active.isRawCoordinates
  ) {
    return;
  }

  const cityLabel = active.country ? `${active.name}, ${active.country}` : active.name;

  if (isCitySaved(active)) {
    setSearchFeedback(`${cityLabel} is already in your Saved Cities.`, 'info');
    return;
  }

  const newEntry = sanitizeCityRecord(active);
  appState.savedCities = [...appState.savedCities, newEntry];
  saveCitiesToStorage(appState.savedCities);

  renderSavedCities();
  renderSaveButton();
  setSearchFeedback(`Saved ${cityLabel} to your Saved Cities.`, 'info');
}

function handleSavedCitiesClick(event) {
  if (appState.isLoading) return;

  const removeBtn = event.target.closest('.saved-city-remove');
  if (removeBtn) {
    const targetKey = removeBtn.dataset.removeKey;
    const removedCity = appState.savedCities.find(
      (city) => normalizeCityKey(city.name, city.country) === targetKey
    );
    if (!removedCity) return;

    appState.savedCities = appState.savedCities.filter(
      (city) => normalizeCityKey(city.name, city.country) !== targetKey
    );
    saveCitiesToStorage(appState.savedCities);
    renderSavedCities();
    renderSaveButton();

    const removedLabel = removedCity.country
      ? `${removedCity.name}, ${removedCity.country}`
      : removedCity.name;
    setSearchFeedback(`Removed ${removedLabel} from Saved Cities.`, 'info');
    return;
  }

  const loadBtn = event.target.closest('.saved-city-load');
  if (loadBtn) {
    const targetKey = loadBtn.dataset.cityKey;
    const selectedCity = appState.savedCities.find(
      (city) => normalizeCityKey(city.name, city.country) === targetKey
    );
    if (!selectedCity) return;

    loadWeatherForLocation(
      { ...selectedCity, isRawCoordinates: false },
      { showSuccessFeedback: true, persistLastCity: true }
    );
  }
}

function handleUnitToggle() {
  appState.unit = appState.unit === 'C' ? 'F' : 'C';
  saveUnitPreference(appState.unit);
  renderDashboard();
}

function handleSearchSubmit(event) {
  event.preventDefault();
  if (!dom.searchInput || appState.isLoading) return;

  const query = dom.searchInput.value.trim();
  if (!query) {
    setSearchFeedback('Please enter a city name before searching.', 'error');
    dom.searchInput.focus();
    return;
  }

  loadWeatherByCity(query, { showSuccessFeedback: true });
}

function handleLocationClick() {
  if (appState.isLoading) return;

  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    setSearchFeedback('Geolocation is not supported by your browser.', 'error');
    return;
  }

  setLoadingState(true, 'Requesting your current location...');

  navigator.geolocation.getCurrentPosition(
    (position) => {
      appState.isLoading = false;
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const latLabel = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}`;
      const lonLabel = `${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;

      loadWeatherForLocation(
        {
          name: 'Your Location',
          country: `${latLabel}, ${lonLabel}`,
          latitude: lat,
          longitude: lon,
          isRawCoordinates: true,
        },
        { showSuccessFeedback: true, persistLastCity: false }
      );
    },
    (geoError) => {
      console.error('[SkyCast] Geolocation error:', geoError);
      setLoadingState(false);
      setStatusBadge(
        appState.weather ? 'live' : 'error',
        appState.weather ? 'Live Data · Open-Meteo' : 'Location unavailable'
      );

      let msg =
        'Unable to retrieve your current location. You can search for a city instead.';
      if (geoError && geoError.code === geoError.PERMISSION_DENIED) {
        msg = 'Location permission was denied. Please search for a city instead.';
      }
      setSearchFeedback(msg, 'error');
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}

function initDashboard() {
  appState.unit = loadUnitPreference();
  appState.savedCities = loadCitiesFromStorage();

  renderUnitToggle(appState.unit);
  renderSavedCities();
  renderSaveButton();

  if (dom.unitToggle) {
    dom.unitToggle.addEventListener('click', handleUnitToggle);
  }

  if (dom.searchForm) {
    dom.searchForm.addEventListener('submit', handleSearchSubmit);
  }

  if (dom.locationButton) {
    dom.locationButton.addEventListener('click', handleLocationClick);
  }

  if (dom.saveCityButton) {
    dom.saveCityButton.addEventListener('click', handleSaveCurrentCity);
  }

  if (dom.savedCitiesList) {
    dom.savedCitiesList.addEventListener('click', handleSavedCitiesClick);
  }

  const lastCity = loadLastCityFromStorage();
  if (lastCity) {
    loadWeatherForLocation(
      { ...lastCity, isRawCoordinates: false },
      { showSuccessFeedback: false, persistLastCity: false }
    );
  } else {
    loadWeatherByCity(DEFAULT_CITY, { showSuccessFeedback: false });
  }
}

initDashboard();
