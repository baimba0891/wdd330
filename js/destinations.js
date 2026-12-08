// Destinations page - uses Open-Meteo API for live weather
// Features: destination cards, live weather per place, filter by type
import { WeatherService, weatherLabel } from "./api.js";

const service = new WeatherService();
const grid = document.getElementById("destinationGrid");
const statusEl = document.getElementById("destStatus");
const filterSelect = document.getElementById("destFilter");

const destinations = [
  { name: "Lumley Beach, Freetown", type: "Beach", lat: 8.48, lon: -13.23, img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", desc: "Long sandy beach in Lumley, best for sunset, grilled fish, and evening walks." },
  { name: "Banana Islands", type: "Beach", lat: 8.10, lon: -13.20, img: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80", desc: "Three quiet islands off Freetown. Clear water, snorkelling, and old slave history." },
  { name: "Bureh Beach", type: "Beach", lat: 8.30, lon: -13.15, img: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&q=80", desc: "Famous surf beach south of Freetown. Surf lessons and beach huts." },
  { name: "Tacugama Chimpanzee Sanctuary", type: "Nature", lat: 8.38, lon: -13.20, img: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=800&q=80", desc: "Home for rescued chimpanzees in the hills above Freetown. Guided tours daily." },
  { name: "Tiwai Island Wildlife Sanctuary", type: "Nature", lat: 7.55, lon: -11.32, img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80", desc: "Rainforest island with monkeys, birds, and river trips. Best with a local guide." },
  { name: "Bunce Island", type: "History", lat: 8.57, lon: -13.08, img: "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?w=800&q=80", desc: "Historic slave fort in the Sierra Leone River. A moving day trip from Freetown." }
];

function render(list) {
  grid.innerHTML = list.map((d, index) => `
    <article class="card">
      <img src="${d.img}" alt="${d.name}" loading="lazy">
      <div class="card-body">
        <span class="badge">${d.type}</span>
        <h3>${d.name}</h3>
        <p>${d.desc}</p>
        <div class="weather-box" id="weather-${index}">Loading weather...</div>
        <button class="btn btn-small add-dest-btn" data-name="${d.name}" data-type="${d.type}">Add to Planner</button>
      </div>
    </article>
  `).join("");

  // Add to planner buttons
  grid.querySelectorAll(".add-dest-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const saved = JSON.parse(localStorage.getItem("salonePlanner") || "[]");
      saved.push({ type: "Destination", name: btn.dataset.name, detail: btn.dataset.type });
      localStorage.setItem("salonePlanner", JSON.stringify(saved));
      btn.textContent = "Added ✓";
    });
  });

  // Fetch weather for each card
  list.forEach(async (d, index) => {
    const box = document.getElementById(`weather-${index}`);
    try {
      const w = await service.getCurrent(d.lat, d.lon);
      if (box && w) {
        box.innerHTML = `<strong>Live weather (Open-Meteo):</strong><br>${w.temperature_2m}°C • ${weatherLabel(w.weather_code)} • Wind ${w.wind_speed_10m} km/h • Humidity ${w.relative_humidity_2m}%`;
      }
    } catch (error) {
      if (box) box.textContent = "Weather unavailable right now. Please try again later.";
    }
  });
}

function applyFilter() {
  const value = filterSelect.value;
  const filtered = value === "All" ? destinations : destinations.filter((d) => d.type === value);
  render(filtered);
  if (statusEl) statusEl.textContent = `Showing ${filtered.length} destinations. Weather is live from Open-Meteo.`;
}

if (filterSelect) filterSelect.addEventListener("change", applyFilter);
render(destinations);
if (statusEl) statusEl.textContent = "Loading live weather from Open-Meteo for each destination...";
