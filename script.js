(() => {
  const languageToggle = document.getElementById("language-toggle");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-navigation");
  const supportedLanguages = ["en", "hi"];
  function setLanguage(nextLanguage) {
    if (!supportedLanguages.includes(nextLanguage)) return;
    document.documentElement.lang = nextLanguage;
    document.body.classList.toggle("hindi", nextLanguage === "hi");
    document.querySelectorAll("[data-en][data-hi]").forEach((element) => {
      element.textContent = element.dataset[nextLanguage] || element.dataset.en || "";
    });
    if (languageToggle) {
      languageToggle.textContent = nextLanguage === "en" ? "हिन्दी" : "English";
      languageToggle.setAttribute("aria-label", nextLanguage === "en" ? "Switch language to Hindi" : "Switch language to English");
    }
    try { localStorage.setItem("vgm-language", nextLanguage); } catch (error) {}
  }
  let savedLanguage = "en";
  try {
    const storedLanguage = localStorage.getItem("vgm-language");
    if (supportedLanguages.includes(storedLanguage)) savedLanguage = storedLanguage;
  } catch (error) {}
  setLanguage(savedLanguage);
  if (languageToggle) languageToggle.addEventListener("click", () => setLanguage(document.documentElement.lang === "en" ? "hi" : "en"));
  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
    document.addEventListener("click", (event) => { if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu(); });
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();