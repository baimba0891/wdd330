// Planner page - uses localStorage + Frankfurter API for currency
// Features: add/remove items, clear all, currency converter
import { CurrencyService } from "./api.js";

const listEl = document.getElementById("plannerList");
const emptyEl = document.getElementById("plannerEmpty");
const clearBtn = document.getElementById("clearPlanner");
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("fromCurrency");
const convertBtn = document.getElementById("convertBtn");
const resultEl = document.getElementById("convertResult");
const rateEl = document.getElementById("rateInfo");
const service = new CurrencyService();

function getPlanner() {
  return JSON.parse(localStorage.getItem("salonePlanner") || "[]");
}
function savePlanner(items) {
  localStorage.setItem("salonePlanner", JSON.stringify(items));
}

function renderPlanner() {
  const items = getPlanner();
  if (items.length === 0) {
    listEl.innerHTML = "";
    emptyEl.style.display = "block";
    return;
  }
  emptyEl.style.display = "none";
  listEl.innerHTML = items.map((item, index) => `
    <li>
      <span><strong>${item.name}</strong><br><small>${item.type} • ${item.detail || ""}</small></span>
      <button class="btn btn-small" data-index="${index}">Remove</button>
    </li>
  `).join("");
  listEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const updated = getPlanner();
      updated.splice(Number(btn.dataset.index), 1);
      savePlanner(updated);
      renderPlanner();
    });
  });
}

async function loadRates() {
  try {
    const rates = await service.getRates();
    if (rateEl) {
      rateEl.textContent = `Live rates from Frankfurter: 1 USD = ${rates.SLE ? rates.SLE.toFixed(0) : "—"} SLE • ${rates.GBP ? rates.GBP.toFixed(2) : "—"} GBP • ${rates.EUR ? rates.EUR.toFixed(2) : "—"} EUR`;
    }
  } catch (error) {
    if (rateEl) rateEl.textContent = "Live rates unavailable. Using example rate: 1 USD = 22,500 SLE.";
  }
}

async function convert() {
  const amount = Number(amountInput.value);
  const from = fromSelect.value;
  if (!amount || amount <= 0) {
    resultEl.textContent = "Please enter an amount more than 0.";
    return;
  }
  try {
    const rates = await service.getRates();
    // Frankfurter gives rates from USD. For simplicity we convert via USD.
    // If user chose USD, use SLE rate directly. If GBP/EUR, use cross-rate.
    let result = 0;
    if (from === "USD") result = amount * (rates.SLE || 22500);
    if (from === "GBP") result = (amount / (rates.GBP || 0.79)) * (rates.SLE || 22500);
    if (from === "EUR") result = (amount / (rates.EUR || 0.92)) * (rates.SLE || 22500);
    resultEl.textContent = `${amount} ${from} = ${result.toLocaleString()} SLE (Leones)`;
  } catch (error) {
    // Fallback if API is down
    const fallback = from === "USD" ? 22500 : from === "GBP" ? 28500 : 24500;
    resultEl.textContent = `${amount} ${from} = ${(amount * fallback).toLocaleString()} SLE (example rate, API offline)`;
  }
}

if (clearBtn) clearBtn.addEventListener("click", () => { savePlanner([]); renderPlanner(); });
if (convertBtn) convertBtn.addEventListener("click", convert);
renderPlanner();
loadRates();
