// Sceglie tinta di sfondo, colore d'accento ("r g b") ed effetto in base a condizioni meteo e giorno/notte
export const getTheme = (weather) => {
    if (!weather) return { tint: "bg-sky-400/30", accent: "125 211 252", accentRgb: "125, 211, 252", fx: null };
    const { id, icon } = weather.weather[0];
    const night = icon.endsWith("n");

    const make = (tint, accent, fx = null) => ({ tint, accent, accentRgb: accent.replaceAll(" ", ", "), fx });

    if (id >= 200 && id < 300) return make("bg-purple-950/60", "216 180 254", "rain"); // temporale
    if (id >= 300 && id < 600) return make("bg-slate-700/55", "125 211 252", "rain"); // pioggia
    if (id >= 600 && id < 700) return make("bg-slate-200/30", "186 230 253", "snow"); // neve
    if (id >= 700 && id < 800) return make("bg-stone-500/40", "214 211 209"); // nebbia
    if (id === 800) return night ? make("bg-indigo-950/60", "165 180 252") : make("bg-sky-400/30", "251 191 36");
    return night ? make("bg-slate-900/60", "148 163 184") : make("bg-slate-500/40", "203 213 225"); // nuvoloso
};

// Codice icona OpenWeather → nome icona animata (set Meteocons di Bas Milius)
export const animatedIconName = (code) => {
    const night = code.endsWith("n");
    switch (code.slice(0, 2)) {
        case "01": return night ? "clear-night" : "clear-day";
        case "02": return night ? "partly-cloudy-night" : "partly-cloudy-day";
        case "03": return "cloudy";
        case "04": return "overcast";
        case "09": return "drizzle";
        case "10": return night ? "partly-cloudy-night-rain" : "partly-cloudy-day-rain";
        case "11": return night ? "thunderstorms-night" : "thunderstorms-day";
        case "13": return "snow";
        default: return "mist";
    }
};
