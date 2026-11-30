interface Window {
  theme?: {
    preference: "system" | "light" | "dark";
    themeValue: "light" | "dark";
    setPreference: () => void;
    reflectPreference: () => void;
    getPreference: () => "system" | "light" | "dark";
    getTheme: () => "light" | "dark";
    setTheme: (val: "system" | "light" | "dark") => void;
    cycleTheme?: () => "system" | "light" | "dark";
  };
}
