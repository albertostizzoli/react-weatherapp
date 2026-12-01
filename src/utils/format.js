let locale = "it-IT";
export const setLocale = (lang) => {
    locale = lang === "en" ? "en-GB" : "it-IT";
};

// Formatta un timestamp UNIX nel fuso orario della città (timezone = offset in secondi da UTC)
export const formatInCityTime = (dt, timezone, options) =>
    new Date((dt + timezone) * 1000).toLocaleString(locale, { ...options, timeZone: "UTC" });

// Chiave "YYYY-MM-DD" del giorno nel fuso orario della città
export const dayKey = (dt, timezone) =>
    new Date((dt + timezone) * 1000).toISOString().slice(0, 10);

export const round = (n) => Math.round(n);

export const tempUnit = (units) => (units === "metric" ? "°C" : "°F");
export const speedUnit = (units) => (units === "metric" ? "m/s" : "mph");

// Gradi → punto cardinale
export const windDirection = (deg) => {
    const dirs = locale.startsWith("en")
        ? ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
        : ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
    return dirs[Math.round(deg / 45) % 8];
};

// Durata del giorno "11h 42m"
export const dayLength = (sunrise, sunset) => {
    const mins = Math.round((sunset - sunrise) / 60);
    return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`;
};

// Fase lunare: frazione 0..1 del ciclo (0 = luna nuova) e indice 0..7
export const moonPhase = (dt) => {
    const days = dt / 86400 + 2440587.5 - 2451550.1;
    return (((days / 29.530588853) % 1) + 1) % 1;
};
export const MOON_EMOJI = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
export const moonIndex = (phase) => Math.round(phase * 8) % 8;
export const moonIllumination = (phase) => Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100);
