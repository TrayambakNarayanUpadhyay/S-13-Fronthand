(() => {
  "use strict";

  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-btn");
  const layoutBtn = document.getElementById("layout-btn");
  const grid = document.getElementById("grid");
  const urgentToggle = document.getElementById("urgent-toggle");
  const urgentBadge = document.querySelector(".urgent");
  const itemChecks = document.querySelectorAll(".item-check");
  const clockTime = document.getElementById("clock-time");
  const clockDate = document.getElementById("clock-date");

  if (clockTime && clockDate) {
    const timeFormatter = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    });
    const dateFormatter = new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    const updateClock = () => {
      const now = new Date();
      const timestamp = now.toISOString();
      clockTime.textContent = timeFormatter.format(now);
      clockTime.dateTime = timestamp;
      clockDate.textContent = dateFormatter.format(now);
      clockDate.dateTime = timestamp;
    };

    updateClock();
    window.setInterval(updateClock, 1000);
  }

  const storage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        // The dashboard remains usable if browser storage is unavailable.
      }
    }
  };

  function updateThemeButton(theme) {
    if (!themeBtn) return;

    const dark = theme === "dark";
    themeBtn.textContent = dark ? "Light Mode" : "Dark Mode";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    themeBtn.setAttribute("aria-pressed", String(dark));
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
    updateThemeButton(theme);
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  const savedTheme = storage.get("theme");
  const initialTheme =
    savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : prefersDark.matches ? "dark" : "light";

  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      storage.set("theme", nextTheme);
    });
  }

  if (grid && layoutBtn) {
    const wideLayout = storage.get("wideLayout") === "true";
    grid.classList.toggle("wide", wideLayout);
    layoutBtn.setAttribute("aria-pressed", String(wideLayout));

    layoutBtn.addEventListener("click", () => {
      const isWide = grid.classList.toggle("wide");
      layoutBtn.setAttribute("aria-pressed", String(isWide));
      storage.set("wideLayout", String(isWide));
    });
  }

  if (urgentToggle && urgentBadge) {
    const savedUrgent = storage.get("announcementUrgent");
    if (savedUrgent !== null) {
      urgentToggle.checked = savedUrgent === "true";
    }

    const updateUrgentBadge = () => {
      urgentBadge.classList.toggle("hide", !urgentToggle.checked);
      urgentBadge.setAttribute("aria-hidden", String(!urgentToggle.checked));
    };

    updateUrgentBadge();
    urgentToggle.addEventListener("change", () => {
      updateUrgentBadge();
      storage.set("announcementUrgent", String(urgentToggle.checked));
    });
  }

  itemChecks.forEach((check) => {
    const card = check.closest(".card-box");
    const key = card?.id ? `campusItem:${card.id}` : null;
    if (!key) return;

    const stored = storage.get(key);
    if (stored !== null) check.checked = stored === "true";

    check.addEventListener("change", () => {
      storage.set(key, String(check.checked));
    });
  });
})();