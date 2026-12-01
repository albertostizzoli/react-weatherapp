import axios from "axios";

export const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY; // Definita in .env.local
// UV e allerte usano la One Call API 3.0 (richiede un'iscrizione a parte): abilitala con VITE_ENABLE_ONECALL=true
export const ONECALL_ENABLED = import.meta.env.VITE_ENABLE_ONECALL === "true";

const BASE = "https://api.openweathermap.org";
const get = (path, params) =>
    axios.get(`${BASE}${path}`, { params: { ...params, appid: API_KEY } }).then((r) => r.data);

export const getWeather = (query, units, lang) => get("/data/2.5/weather", { ...query, units, lang });
export const getForecast = (query, units, lang) => get("/data/2.5/forecast", { ...query, units, lang });
export const getAir = (lat, lon) => get("/data/2.5/air_pollution", { lat, lon });
export const geocode = (q) => get("/geo/1.0/direct", { q, limit: 5 });
export const getOneCall = (lat, lon, units, lang) =>
    get("/data/3.0/onecall", { lat, lon, units, lang, exclude: "minutely,hourly,daily" });

// URL delle tile dei layer meteo per la mappa
export const tileUrl = (layer) => `https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=${API_KEY}`;
