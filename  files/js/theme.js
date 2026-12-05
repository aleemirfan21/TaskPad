// Shared dark-mode controller for both TaskPad pages.
(() => {
  const themeButton = document.getElementById("themeBtn");
  if (!themeButton) return;

  const STORAGE_KEY = "taskpad-dark";

  function applyTheme(dark) {
    document.body.classList.toggle("dark", dark);
    themeButton.textContent = dark ? "Light mode" : "Dark mode";
    themeButton.setAttribute("aria-pressed", String(dark));
  }

  let savedDark = false;
  try {
    savedDark = localStorage.getItem(STORAGE_KEY) === "1";
  } catch (error) {
    // The page still works if browser storage is unavailable.
  }
  applyTheme(savedDark);

  themeButton.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark");
    applyTheme(dark);
    try {
      localStorage.setItem(STORAGE_KEY, dark ? "1" : "0");
    } catch (error) {
      // Theme remains active for the current page even if it cannot be saved.
    }
  });
})();
