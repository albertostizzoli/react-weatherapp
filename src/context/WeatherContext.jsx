import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from "react";
import { API_KEY, ONECALL_ENABLED, getWeather, getForecast, getAir, getOneCall } from "../api";
import { translate } from "../utils/i18n";
import { setLocale } from "../utils/format";

// Con createContext condivido i dati del meteo tra i componenti senza passare props
const WeatherContext = createContext();

const DEFAULT_CITY = "Roma";

// Legge in sicurezza un valore JSON da localStorage
const readStorage = (key, fallback) => {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch {
        return fallback;
    }
};
const writeStorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const WeatherProvider = ({ children }) => {
    const [city, setCity] = useState(""); // Testo digitato nella barra di ricerca
    const [weatherData, setWeatherData] = useState(null); // Meteo corrente
    const [forecastData, setForecastData] = useState([]); // Previsioni ogni 3 ore (5 giorni)
    const [airData, setAirData] = useState(null); // Qualità dell'aria
    const [oneCall, setOneCall] = useState(null); // UV e allerte (opzionale)
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [units, setUnits] = useState(() => readStorage("units", "metric")); // "metric" | "imperial"
    const [lang, setLang] = useState(() => readStorage("lang", "it")); // "it" | "en"
    const [effects, setEffects] = useState(() => readStorage("effects", true)); // Animazioni pioggia/neve
    const [recent, setRecent] = useState(() => readStorage("recent", [])); // Ricerche recenti

    setLocale(lang);
    const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);

    // Ultima ricerca effettuata: serve per ricaricare i dati quando cambiano unità o lingua
    const lastQuery = useRef(readStorage("lastQuery", { q: DEFAULT_CITY }));
    // Identifica l'ultima richiesta, così le risposte "vecchie" vengono ignorate
    const requestId = useRef(0);

    const addRecent = (name) => {
        setRecent((prev) => {
            const next = [name, ...prev.filter((c) => c !== name)].slice(0, 5);
            writeStorage("recent", next);
            return next;
        });
    };

    // Recupera meteo attuale e previsioni; qualità dell'aria e UV arrivano subito dopo
    const load = useCallback(async (query, unitSystem, language) => {
        const id = ++requestId.current;
        setLoading(true);
        setError(null);
        try {
            if (!API_KEY) throw new Error("missing key");
            const [weather, forecast] = await Promise.all([
                getWeather(query, unitSystem, language),
                getForecast(query, unitSystem, language),
            ]);
            if (id !== requestId.current) return;
            setWeatherData(weather);
            setForecastData(forecast.list);
            lastQuery.current = query;
            writeStorage("lastQuery", query);
            writeStorage("lastData", { weather, forecast: forecast.list }); // Per l'uso offline
            addRecent(weather.name);

            const { lat, lon } = weather.coord;
            const [air, oc] = await Promise.allSettled([
                getAir(lat, lon),
                ONECALL_ENABLED ? getOneCall(lat, lon, unitSystem, language) : Promise.reject(),
            ]);
            if (id !== requestId.current) return;
            setAirData(air.status === "fulfilled" ? air.value.list?.[0] : null);
            setOneCall(oc.status === "fulfilled" ? oc.value : null);
        } catch (err) {
            if (id !== requestId.current) return;
            const status = err?.response?.status;
            const tr = (k) => translate(language, k);
            if (!API_KEY) setError(tr("err.nokey"));
            else if (status === 404) setError(tr("err.404"));
            else if (status === 401) setError(tr("err.401"));
            else if (status === 429) setError(tr("err.429"));
            else {
                // Errore di rete: se ho un salvataggio lo mostro
                const cached = readStorage("lastData", null);
                if (!status && cached && !weatherDataRef.current) {
                    setWeatherData(cached.weather);
                    setForecastData(cached.forecast);
                    setError(tr("err.offline"));
                } else setError(tr("err.net"));
            }
        } finally {
            if (id === requestId.current) setLoading(false);
        }
    }, []);

    // Riferimento al meteo attuale per usarlo dentro load senza dipendenze
    const weatherDataRef = useRef(null);
    useEffect(() => {
        weatherDataRef.current = weatherData;
    }, [weatherData]);

    // Carica i dati all'avvio e ogni volta che cambia unità o lingua
    useEffect(() => {
        load(lastQuery.current, units, lang);
    }, [units, lang, load]);

    // Cerca per nome di città
    const fetchWeatherData = (cityName = city) => {
        const name = (cityName || "").trim();
        if (!name) {
            setError(t("err.empty"));
            return;
        }
        load({ q: name }, units, lang);
    };

    // Cerca per coordinate
    const fetchWeatherDataByLocation = (lat, lon) => load({ lat, lon }, units, lang);

    // Sceglie un suggerimento dell'autocompletamento
    const selectPlace = (place) => {
        setCity(place.name);
        load({ lat: place.lat, lon: place.lon }, units, lang);
    };

    // Chiede la posizione al browser e carica il meteo di quel punto
    const locateMe = () => {
        if (!navigator.geolocation) {
            setError(t("err.geoUnsupported"));
            return;
        }
        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => fetchWeatherDataByLocation(coords.latitude, coords.longitude),
            () => {
                setLoading(false);
                setError(t("err.geo"));
            },
            { timeout: 15000, maximumAge: 60000 }
        );
    };

    const toggleUnits = () =>
        setUnits((prev) => {
            const next = prev === "metric" ? "imperial" : "metric";
            writeStorage("units", next);
            return next;
        });

    const changeLang = (value) => {
        writeStorage("lang", value);
        setLang(value);
    };

    const toggleEffects = () =>
        setEffects((prev) => {
            writeStorage("effects", !prev);
            return !prev;
        });

    return (
        <WeatherContext.Provider
            value={{
                city,
                setCity,
                weatherData,
                forecastData,
                airData,
                oneCall,
                loading,
                error,
                setError,
                units,
                toggleUnits,
                lang,
                changeLang,
                t,
                effects,
                toggleEffects,
                recent,
                fetchWeatherData,
                fetchWeatherDataByLocation,
                selectPlace,
                locateMe,
            }}
        >
            {children}
        </WeatherContext.Provider>
    );
};

// Hook personalizzato per accedere facilmente al contesto del meteo
export const useWeather = () => useContext(WeatherContext);
