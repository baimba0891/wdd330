// Shared code for every page: footer year, mobile menu, active nav link
// This file is loaded as an ES Module on every page.

document.addEventListener("DOMContentLoaded", () => {
  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile menu button
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("mainNav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Mark current page link as active
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === current) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
});

  // Home page Add to Planner buttons - works on home page Salone cards
  // This lets Salone food go from Home -> Planner, not just Recipes -> Planner
  document.querySelectorAll(".add-home-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const saved = JSON.parse(localStorage.getItem("salonePlanner") || "[]");
      saved.push({ type: "Recipe", name: btn.dataset.name, detail: btn.dataset.type || "Sierra Leone" });
      localStorage.setItem("salonePlanner", JSON.stringify(saved));
      btn.textContent = "Added to Planner ✓";
    });
  });
