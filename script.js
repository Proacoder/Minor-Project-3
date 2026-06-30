/* ============================================================
   script.js — Shared logic
   Handles tab switching between the Weather and Movie modules.
   ============================================================ */

// Grab all tab buttons and panels
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

// Add a click listener to each tab button
tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetTab = button.dataset.tab; // "weather" or "movies"

    // Update active state on buttons
    tabButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    // Show the matching panel, hide the rest
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === targetTab);
    });
  });
});

/* ------------------------------------------------------------
   Small shared helper used by both modules to update the
   status line (loading / error / cleared).
   ------------------------------------------------------------ */
function setStatus(element, message, type = "") {
  element.textContent = message;
  element.className = "status" + (type ? " " + type : "");
}
