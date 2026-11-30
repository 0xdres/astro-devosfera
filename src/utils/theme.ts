export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
export const DEFAULT_THEME_PREFERENCE: ThemePreference = "system";

const THEME_CYCLE: readonly ThemePreference[] = ["system", "light", "dark"];

/**
 * Normalizes a persisted or attribute theme string into a valid preference,
 * defaulting to "system".
 */
export function normalizeThemePreference(
  value: string | null | undefined
): ThemePreference {
  if (value === "light" || value === "dark" || value === "system") {
    return value;
  }
  return DEFAULT_THEME_PREFERENCE;
}

/**
 * Resolves a user theme preference into a concrete palette ("light" | "dark").
 */
export function resolveTheme(
  preference: ThemePreference,
  prefersDark: boolean
): ResolvedTheme {
  if (preference === "system") {
    return prefersDark ? "dark" : "light";
  }
  return preference;
}

/**
 * Cycles through theme preferences: system -> light -> dark -> system.
 */
export function getNextThemePreference(
  current: ThemePreference
): ThemePreference {
  const index = THEME_CYCLE.indexOf(current);
  return THEME_CYCLE[(index + 1) % THEME_CYCLE.length];
}
