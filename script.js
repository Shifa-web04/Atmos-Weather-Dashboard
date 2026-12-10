const API_KEY = "ecdb109d91a6bd18bb342bcc2abde5aa";

let currentUnit = "C";
let currentWeatherData = null;
let currentForecastData = null;

const cityInput = document.getElementById("cityInput");
const searchForm = document.getElementById("searchForm");
const errorMessage = document.getElementById("errorMessage");

const weatherIcons = {
    Clear: "☀️",
    Clouds: "☁️",
    Rain: "🌧️",
    Drizzle: "🌦️",
    Thunderstorm: "⛈️",
    Snow: "❄️",
    Mist: "🌫️",
    Smoke: "🌫️",
    Haze: "🌫️",
    Dust: "🌪️",
    Fog: "🌫️",
    Sand: "🌪️",
    Ash: "🌫️",
    Squall: "💨",
    Tornado: "🌪️"
};

// Display current date and time
function updateDate() {
    const now = new Date();

    document.getElementById("topbarDate").textContent =
        now.toLocaleDateString("en-US", {
            weekday: "short",
            day: "numeric",
            month: "short"
        });

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

// Convert Celsius to Fahrenheit
function convertTemperature(temp) {
    if (currentUnit === "F") {
        return Math.round((temp * 9 / 5) + 32);
    }

    return Math.round(temp);
}

// Get weather data
async function getWeather(city) {
    try {
        errorMessage.style.display = "none";

        const temperatureElement = document.getElementById("temperature");
        temperatureElement.textContent = "...";

        const weatherURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const [weatherResponse, forecastResponse] = await Promise.all([
            fetch(weatherURL),
            fetch(forecastURL)
        ]);

        if (!weatherResponse.ok) {
            if (weatherResponse.status === 404) {
                throw new Error("City not found. Please check the spelling.");
            }

            if (weatherResponse.status === 401) {
                throw new Error("API key is invalid or not active yet. Please check it.");
            }

            throw new Error("Unable to fetch weather. Please try again.");
        }

        if (!forecastResponse.ok) {
            throw new Error("Unable to load the forecast. Please try again.");
        }

        currentWeatherData = await weatherResponse.json();
        currentForecastData = await forecastResponse.json();

        displayWeather();
        displayForecast();

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.style.display = "block";
        document.getElementById("temperature").textContent = "--°";
    }
}

// Display current weather
function displayWeather() {
    const data = currentWeatherData;

    document.getElementById("cityName").textContent = data.name;
    document.getElementById("countryName").textContent = data.sys.country;

    document.getElementById("temperature").textContent =
        `${convertTemperature(data.main.temp)}°`;

    document.getElementById("feelsLike").textContent =
        `${convertTemperature(data.main.feels_like)}°${currentUnit}`;

    document.getElementById("weatherDescription").textContent =
        data.weather[0].description;

    document.getElementById("weatherIcon").textContent =
        weatherIcons[data.weather[0].main] || "🌤️";

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("windSpeed").textContent =
        `${(data.wind.speed * 3.6).toFixed(1)} km/h`;

    document.getElementById("pressure").textContent =
        `${data.main.pressure} hPa`;

    document.getElementById("visibility").textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;
}

// Display 5-day forecast
function displayForecast() {
    const forecastGrid = document.getElementById("forecastGrid");
    forecastGrid.innerHTML = "";

    const dailyForecasts = {};

    currentForecastData.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];

        if (!dailyForecasts[date]) {
            dailyForecasts[date] = item;
        }

        // Prefer the forecast closest to midday
        if (item.dt_txt.includes("12:00:00")) {
            dailyForecasts[date] = item;
        }
    });

    const days = Object.values(dailyForecasts).slice(0, 5);

    days.forEach(item => {
        const date = new Date(item.dt * 1000);

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const icon = weatherIcons[item.weather[0].main] || "🌤️";
        const temp = convertTemperature(item.main.temp);

        const card = document.createElement("article");
        card.className = "forecast-card";

        card.innerHTML = `
            <p class="forecast-day">${dayName}</p>
            <div class="forecast-icon">${icon}</div>
            <p class="forecast-temp">${temp}°${currentUnit}</p>
            <p class="forecast-description">${item.weather[0].description}</p>
        `;

        forecastGrid.appendChild(card);
    });
}

// Search city
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city) {
        getWeather(city);
    }
});

// Celsius button
document.getElementById("celsiusBtn").addEventListener("click", function() {
    currentUnit = "C";

    this.classList.add("active");
    document.getElementById("fahrenheitBtn").classList.remove("active");

    if (currentWeatherData) {
        displayWeather();
        displayForecast();
    }
});

// Fahrenheit button
document.getElementById("fahrenheitBtn").addEventListener("click", function() {
    currentUnit = "F";

    this.classList.add("active");
    document.getElementById("celsiusBtn").classList.remove("active");

    if (currentWeatherData) {
        displayWeather();
        displayForecast();
    }
});

// Start dashboard
updateDate();
getWeather("Karachi");