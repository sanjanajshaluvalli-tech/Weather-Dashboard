
// ======================================
// WEATHER DASHBOARD
// ======================================

// Getting HTML elements
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherDisplay = document.getElementById("weatherDisplay");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");

// New element for update time
const lastUpdated = document.getElementById("lastUpdated");


// ======================================
// WEATHER DESCRIPTION FUNCTION
// ======================================

function getWeatherInfo(code, isDay) {

    const weatherConditions = {
        0: ["Clear Sky", isDay ? "☀️" : "🌙"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Depositing Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Dense Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Heavy Freezing Drizzle", "🌧️"],
        61: ["Slight Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Heavy Freezing Rain", "🌧️"],
        71: ["Slight Snow", "🌨️"],
        73: ["Moderate Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Slight Rain Showers", "🌦️"],
        81: ["Moderate Rain Showers", "🌧️"],
        82: ["Violent Rain Showers", "⛈️"],
        85: ["Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm with Hail", "⛈️"]
    };

    return weatherConditions[code] || ["Unknown Weather", "🌡️"];
}


// ======================================
// MAIN WEATHER FUNCTION
// ======================================

async function getWeather(city) {

    try {

        // Show loading message
        message.textContent = "Fetching weather information...";
        weatherDisplay.classList.add("hidden");

        searchBtn.disabled = true;
        searchBtn.textContent = "Searching...";


        // STEP 1: GET CITY COORDINATES

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this location.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please enter a valid city name.");
        }

        // Find exact city match
        const exactMatches = geoData.results.filter(
            place => place.name.toLowerCase() === city.toLowerCase()
        );

        // Prefer Mysuru in Karnataka, India when searching Mysuru
        const location =
            exactMatches.find(
                place =>
                    place.admin1?.toLowerCase() === "karnataka" &&
                    place.country_code === "IN"
            ) ||
            exactMatches[0] ||
            geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const fullCityName = location.name;
        const state = location.admin1 || "";
        const country = location.country || "";


        // STEP 2: FETCH WEATHER INFORMATION

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information. Please try again.");
        }

        const weatherData = await weatherResponse.json();


        // STEP 3: EXTRACT JSON DATA

        const current = weatherData.current;

        if (!current ||
            current.temperature_2m == null ||
            current.relative_humidity_2m == null ||
            current.wind_speed_10m == null ||
            current.apparent_temperature == null ||
            current.weather_code == null) {

            throw new Error("Weather data is incomplete. Please try again.");
        }

        const temp = current.temperature_2m;
        const humidityValue = current.relative_humidity_2m;
        const wind = current.wind_speed_10m;
        const feels = current.apparent_temperature;

        const weatherCode = current.weather_code;
        const isDay = current.is_day === 1;

        const weatherInfo = getWeatherInfo(weatherCode, isDay);


        // STEP 4: DISPLAY WEATHER INFORMATION

        cityName.textContent =
            `${fullCityName}${state ? ", " + state : ""}, ${country}`;

        temperature.textContent = `${temp}°C`;
        humidity.textContent = `${humidityValue}%`;
        windSpeed.textContent = `${wind} km/h`;
        feelsLike.textContent = `${feels}°C`;

        description.textContent = weatherInfo[0];
        weatherIcon.textContent = weatherInfo[1];


        // STEP 5: DISPLAY UPDATE TIME

        if (lastUpdated && current.time) {

            lastUpdated.textContent =
                `Last updated: ${current.time.replace("T", " ")} (${weatherData.timezone || "local time"})`;

        }


        // Show weather card
        weatherDisplay.classList.remove("hidden");

        message.textContent = "";

    }

    catch (error) {

        console.error("Weather Error:", error);

        if (error instanceof TypeError) {
            message.textContent =
                "Network error. Please check your internet connection.";
        } else {
            message.textContent = error.message;
        }

        weatherDisplay.classList.add("hidden");

    }

    finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }

}


// ======================================
// SEARCH BUTTON EVENT
// ======================================

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {

        message.textContent = "Please enter a city name.";
        weatherDisplay.classList.add("hidden");

        return;
    }

    getWeather(city);

});
