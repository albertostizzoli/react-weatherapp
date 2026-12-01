import React, { useEffect, useRef, useState } from "react";
import { useWeather } from "../context/WeatherContext";
import { geocode } from "../api";

// Barra di ricerca con autocompletamento e ricerche recenti
const SearchBar = () => {
    const { city, setCity, fetchWeatherData, selectPlace, recent, t } = useWeather();
    const [open, setOpen] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const wrapper = useRef(null);

    const query = city.trim();
    const searching = query.length >= 2;

    // Suggerimenti con debounce di 300 ms
    useEffect(() => {
        if (!open || !searching) {
            setSuggestions([]);
            return;
        }
        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const places = await geocode(query);
                if (!cancelled) setSuggestions(places);
            } catch {
                if (!cancelled) setSuggestions([]);
            }
        }, 300);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [query, open, searching]);

    // Chiude il menu cliccando fuori
    useEffect(() => {
        const onClick = (e) => wrapper.current && !wrapper.current.contains(e.target) && setOpen(false);
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        setOpen(false);
        fetchWeatherData(city);
    };

    const pickPlace = (place) => {
        setOpen(false);
        selectPlace(place);
    };

    const pickRecent = (name) => {
        setOpen(false);
        setCity(name);
        fetchWeatherData(name);
    };

    const showRecent = !searching && recent.length > 0;
    const showMenu = open && (showRecent || suggestions.length > 0);

    return (
        <form onSubmit={handleSearch} className="flex w-full max-w-md gap-2">
            <div className="relative flex-grow" ref={wrapper}>
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/70">
                    <i className="fas fa-search"></i>
                </span>
                <input
                    type="text"
                    placeholder={t("search.placeholder")}
                    value={city}
                    onChange={(e) => { setCity(e.target.value); setOpen(true); }}
                    onFocus={() => setOpen(true)}
                    autoComplete="off"
                    className="w-full rounded-full border border-white/25 bg-white/15 py-2 pl-10 pr-4 text-white placeholder-white/60 backdrop-blur focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-white/40"
                    aria-label={t("search.aria")}
                />

                {showMenu && (
                    <ul className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-sky-900/95 py-1 text-white shadow-2xl backdrop-blur-xl dark:bg-slate-900/95">
                        {showRecent && <li className="px-4 py-1 text-xs uppercase tracking-wide text-white/50">{t("search.recent")}</li>}
                        {showRecent && recent.map((name) => (
                            <li key={name}>
                                <button type="button" onClick={() => pickRecent(name)} className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-white/10">
                                    <i className="fa-solid fa-clock-rotate-left text-white/50"></i>{name}
                                </button>
                            </li>
                        ))}
                        {!showRecent && suggestions.map((p) => (
                            <li key={`${p.lat},${p.lon}`}>
                                <button type="button" onClick={() => pickPlace(p)} className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-white/10">
                                    <i className="fa-solid fa-location-dot text-white/50"></i>
                                    <span>{p.name}{p.state ? `, ${p.state}` : ""} <span className="text-white/60">{p.country}</span></span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <button
                type="submit"
                className="rounded-full bg-accent px-5 py-2 font-semibold text-slate-900 shadow transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
                {t("search.btn")}
            </button>
        </form>
    );
};

export default SearchBar;
