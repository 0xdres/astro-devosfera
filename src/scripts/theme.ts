import {
  THEME_STORAGE_KEY,
  getNextThemePreference,
  normalizeThemePreference,
  resolveTheme,
  type ResolvedTheme,
  type ThemePreference,
} from "@/utils/theme";

const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

// Use existing preference from inline script if available, otherwise detect
let themePreference: ThemePreference = normalizeThemePreference(
  window.theme?.preference ?? localStorage.getItem(THEME_STORAGE_KEY)
);

function getResolvedTheme(): ResolvedTheme {
  return resolveTheme(themePreference, mediaQuery.matches);
}

function setPreference(): void {
  localStorage.setItem(THEME_STORAGE_KEY, themePreference);
  reflectPreference();
}

function reflectPreference(): void {
  const resolvedTheme = getResolvedTheme();

  document.firstElementChild?.setAttribute(
    "data-theme-preference",
    themePreference
  );
  document.firstElementChild?.setAttribute("data-theme", resolvedTheme);

  if (window.theme) {
    window.theme.preference = themePreference;
    window.theme.themeValue = resolvedTheme;
  }

  document.querySelectorAll<HTMLElement>("[data-theme-option]").forEach(btn => {
    const isSelected = btn.dataset.themeOption === themePreference;
    btn.classList.toggle("active", isSelected);
    btn.setAttribute("aria-checked", String(isSelected));
  });

  document
    .querySelector("#theme-btn-mobile")
    ?.setAttribute("aria-label", themePreference);

  const body = document.body;
  if (body) {
    const computedStyles = window.getComputedStyle(body);
    const bgColor = computedStyles.backgroundColor;
    document
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }
}

function applyPreference(nextPreference: ThemePreference): void {
  themePreference = nextPreference;
  setPreference();
}

function cycleTheme(): ThemePreference {
  const nextPreference = getNextThemePreference(themePreference);
  applyPreference(nextPreference);
  return nextPreference;
}

// Update the global theme API
window.theme = {
  preference: themePreference,
  themeValue: getResolvedTheme(),
  setPreference,
  reflectPreference,
  getPreference: () => themePreference,
  getTheme: () => getResolvedTheme(),
  setTheme: (val: string) => {
    applyPreference(normalizeThemePreference(val));
  },
  cycleTheme,
};

// Ensure theme is reflected (in case body wasn't ready when inline script ran)
reflectPreference();

let themeCleanup: AbortController | null = null;

function setThemeFeature(): void {
  reflectPreference();

  if (themeCleanup) themeCleanup.abort();
  themeCleanup = new AbortController();
  const { signal } = themeCleanup;

  document
    .querySelectorAll<HTMLButtonElement>("[data-theme-option]")
    .forEach(btn => {
      btn.addEventListener(
        "click",
        () => {
          applyPreference(normalizeThemePreference(btn.dataset.themeOption));
        },
        { signal }
      );
    });

  const themeBtnMobile = document.querySelector("#theme-btn-mobile");
  if (themeBtnMobile) {
    themeBtnMobile.addEventListener("click", cycleTheme, { signal });
  }
}

// Set up theme features after page load
setThemeFeature();

// Runs on view transitions navigation
document.addEventListener("astro:after-swap", setThemeFeature);

// Set theme attributes & theme-color value before page transition
document.addEventListener("astro:before-swap", event => {
  const astroEvent = event;
  astroEvent.newDocument.documentElement.setAttribute(
    "data-theme-preference",
    themePreference
  );
  astroEvent.newDocument.documentElement.setAttribute(
    "data-theme",
    getResolvedTheme()
  );

  const bgColor = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");

  if (bgColor) {
    astroEvent.newDocument
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }
});

// Sync with OS color scheme changes only when preference is set to "system"
mediaQuery.addEventListener("change", () => {
  if (themePreference === "system") {
    reflectPreference();
  }
});
