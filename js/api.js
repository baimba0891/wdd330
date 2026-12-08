// Salone Taste and Travel - API Services
// WDD 330 - Vanilla JavaScript, ES Modules
// APIs used: TheMealDB (recipes), Open-Meteo (weather), Frankfurter (currency)
// Note: OpenWeatherMap is NOT used, as required by the course.

// Base URLs for the three APIs
const MEALDB_BASE = "https://www.themealdb.com/api/json/v1/1";
const OPENMETEO_BASE = "https://api.open-meteo.com/v1/forecast";
const FRANKFURTER_BASE = "https://api.frankfurter.app/latest";

// Helper: fetch JSON and show a clear error if it fails
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

// RecipeService - handles all TheMealDB calls
export class RecipeService {
  // Get recipes by category, e.g. Beef, Chicken, Seafood, Vegetarian, Dessert
  async getByCategory(category) {
    const data = await fetchJson(`${MEALDB_BASE}/filter.php?c=${encodeURIComponent(category)}`);
    return data.meals || [];
  }
  // Search recipes by name
  async search(query) {
    const data = await fetchJson(`${MEALDB_BASE}/search.php?s=${encodeURIComponent(query)}`);
    return data.meals || [];
  }
  // Get full details for one meal by id
  async getDetails(id) {
    const data = await fetchJson(`${MEALDB_BASE}/lookup.php?i=${encodeURIComponent(id)}`);
    return data.meals ? data.meals[0] : null;
  }
}

// WeatherService - handles Open-Meteo calls
export class WeatherService {
  // Get current weather for one latitude and longitude
  async getCurrent(latitude, longitude) {
    const url = `${OPENMETEO_BASE}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    const data = await fetchJson(url);
    return data.current;
  }
}

// CurrencyService - handles Frankfurter calls
export class CurrencyService {
  // Get latest rate from USD to SLE, GBP, EUR
  async getRates() {
    const data = await fetchJson(`${FRANKFURTER_BASE}?from=USD&to=SLE,GBP,EUR`);
    return data.rates || {};
  }
}

// Small helper to turn Open-Meteo weather code into words
export function weatherLabel(code) {
  if (code === 0) return "Clear sky";
  if (code === 1 || code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code >= 95) return "Thunderstorm";
  return "Changeable";
}
