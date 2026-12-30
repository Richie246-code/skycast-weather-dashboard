/**
 * SkyCast — Weather Dashboard
 * Week 3: Live Weather Integration using the Open-Meteo API.
 *
 * Architecture:
 * 1. Configuration, WMO Weather Code Mapping & State
 * 2. Pure Conversion & Formatting Helpers (preserving Week 2 unit logic)
 * 3. Open-Meteo API Layer (getCoordinates, getWeather)
 * 4. Data Transformation Layer (transformOpenMeteoWeather -> Week 2 shape)
 * 5. DOM Rendering & Loading/Error State Management
 * 6. Event Handlers (Search, Unit Toggle, Geolocation) & Initialization
 */

'use strict';

/* ==========================================================================
   1. Configuration, WMO Weather Code Mapping & State
   ========================================================================== */

const DEFAULT_CITY = 'Kampala';
const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 12000;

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
};

/* ==========================================================================
   2. Pure Helpers (Unit Conversion, Date Formatting, Weather Codes)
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
   3. Open-Meteo API Retrieval Layer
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

  // Logged for transparent field verification of the Open-Meteo geocoding payload.
  console.debug('[SkyCast] Geocoding response:', data);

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

  console.debug('[SkyCast] Forecast response:', data);

  if (!data || !data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw new Error('Open-Meteo returned an incomplete forecast payload.');
  }

  return data;
}

/* ==========================================================================
   4. Data Transformation Layer (Open-Meteo -> Week 2 Dashboard Shape)
   ========================================================================== */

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
  };
}

/* ==========================================================================
   5. DOM Rendering & Loading/Error States
   ========================================================================== */

const dom = {
  statusBadge: document.getElementById('status-badge'),
  statusText: document.getElementById('status-text'),
  currentSection: document.getElementById('current-weather'),
  currentEyebrow: document.getElementById('current-eyebrow'),
  cityHeading: document.getElementById('current-city'),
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
  unitToggle: document.getElementById('unit-toggle'),
  searchForm: document.getElementById('weather-search-form'),
  searchInput: document.getElementById('city-search'),
  searchButton: document.getElementById('search-button'),
  locationButton: document.getElementById('location-button'),
  searchFeedback: document.getElementById('search-feedback'),
};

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

function renderUnavailableState(headingTitle, detailMessage) {
  appState.weather = null;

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

  delete document.body.dataset.condition;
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
  if (!appState.weather) return;
  renderCurrent(appState.weather.current);
  renderForecast(appState.weather.daily);
}

/* ==========================================================================
   6. Weather Workflows, Event Handlers & Initialization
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
    appState.weather = transformOpenMeteoWeather(location, rawForecast);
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

async function loadWeatherByCoordinates(lat, lon) {
  if (appState.isLoading) return;

  setLoadingState(true, 'Loading live weather for your current location...');

  try {
    const rawForecast = await getWeather(lat, lon);
    const latLabel = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}`;
    const lonLabel = `${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;
    const location = {
      name: 'Your Location',
      country: `${latLabel}, ${lonLabel}`,
      latitude: lat,
      longitude: lon,
    };

    appState.weather = transformOpenMeteoWeather(location, rawForecast);
    renderDashboard();
    setStatusBadge('live', 'Live Data · Open-Meteo');
    setSearchFeedback('Showing live weather for your current coordinates.', 'info');
  } catch (error) {
    console.error('[SkyCast] Failed to load coordinate weather:', error);
    const friendlyMessage = getFriendlyErrorMessage(error);
    setStatusBadge('error', 'Connection error');
    setSearchFeedback(friendlyMessage, 'error');
    renderUnavailableState('Weather unavailable', friendlyMessage);
  } finally {
    setLoadingState(false);
  }
}

function handleUnitToggle() {
  appState.unit = appState.unit === 'C' ? 'F' : 'C';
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
      loadWeatherByCoordinates(
        position.coords.latitude,
        position.coords.longitude
      );
    },
    (geoError) => {
      console.error('[SkyCast] Geolocation error:', geoError);
      setLoadingState(false);
      setStatusBadge(appState.weather ? 'live' : 'error', appState.weather ? 'Live Data · Open-Meteo' : 'Location unavailable');

      let msg = 'Unable to retrieve your current location. You can search by city instead.';
      if (geoError && geoError.code === geoError.PERMISSION_DENIED) {
        msg = 'Location permission was denied. Please search for a city instead.';
      }
      setSearchFeedback(msg, 'error');
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}

function initDashboard() {
  renderUnitToggle(appState.unit);

  if (dom.unitToggle) {
    dom.unitToggle.addEventListener('click', handleUnitToggle);
  }

  if (dom.searchForm) {
    dom.searchForm.addEventListener('submit', handleSearchSubmit);
  }

  if (dom.locationButton) {
    dom.locationButton.addEventListener('click', handleLocationClick);
  }

  loadWeatherByCity(DEFAULT_CITY, { showSuccessFeedback: false });
}

initDashboard();
