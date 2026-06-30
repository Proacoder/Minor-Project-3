/* ============================================================
   weather.js — Weather App module
   Uses the OpenWeatherMap API to fetch real-time weather.

   ┌──────────────────────────────────────────────────────┐
   │  STEP 1: Get a free API key from:                      │
   │          https://openweathermap.org/api                │
   │  STEP 2: Paste it below in place of YOUR_API_KEY_HERE  │
   └──────────────────────────────────────────────────────┘
   ============================================================ */

const WEATHER_API_KEY = "YOUR_API_KEY_HERE"; // <-- INSERT YOUR OPENWEATHERMAP KEY HERE
const WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// DOM references
const weatherForm = document.querySelector("#weather-form");
const cityInput = document.querySelector("#city-input");
const weatherStatus = document.querySelector("#weather-status");
const weatherResult = document.querySelector("#weather-result");

// Handle the search form submission
weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const city = cityInput.value.trim();

  // Guard: empty input
  if (!city) {
    setStatus(weatherStatus, "Please enter a city name.", "error");
    weatherResult.classList.add("hidden");
    return;
  }

  await getWeather(city);
});

/* ------------------------------------------------------------
   Fetch weather data using async/await + try/catch.
   ------------------------------------------------------------ */
async function getWeather(city) {
  // Show loading state and hide any previous result
  setStatus(weatherStatus, "Loading weather...", "loading");
  weatherResult.classList.add("hidden");

  // units=metric -> temperature in °C
  const url = `${WEATHER_BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${WEATHER_API_KEY}`;

  try {
    const response = await fetch(url);

    // Handle invalid city (404) and other API errors
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("City not found. Please check the spelling.");
      }
      if (response.status === 401) {
        throw new Error("Invalid API key. Add your OpenWeatherMap key in weather.js.");
      }
      throw new Error("Something went wrong while fetching weather data.");
    }

    const data = await response.json();
    displayWeather(data);
    setStatus(weatherStatus, ""); // clear status on success
  } catch (error) {
    // Network failures land here too (fetch throws on no connection)
    const message =
      error instanceof TypeError
        ? "Network error. Please check your internet connection."
        : error.message;
    setStatus(weatherStatus, message, "error");
    weatherResult.classList.add("hidden");
  }
}

/* ------------------------------------------------------------
   Render the weather data into the card using DOM manipulation
   and template literals.
   ------------------------------------------------------------ */
function displayWeather(data) {
  const { name, main, weather, sys } = data;
  const condition = weather[0];
  const iconUrl = `https://openweathermap.org/img/wn/${condition.icon}@2x.png`;

  weatherResult.innerHTML = `
    <div class="city">${name}${sys?.country ? ", " + sys.country : ""}</div>
    <div class="icon">
      <img src="${iconUrl}" alt="${condition.description}" />
    </div>
    <div class="temp">${Math.round(main.temp)}°C</div>
    <div class="condition">${condition.description}</div>
    <div class="details">
      <div>
        <span class="label">Humidity</span>
        <span class="value">${main.humidity}%</span>
      </div>
      <div>
        <span class="label">Feels Like</span>
        <span class="value">${Math.round(main.feels_like)}°C</span>
      </div>
    </div>
  `;

  weatherResult.classList.remove("hidden");
}
