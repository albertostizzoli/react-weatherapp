import React, { useState, useEffect } from "react";
import WeatherIcon from "./WeatherIcon";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import SearchBar from "./SearchBar";
import Modal from "./Modal";
import WeatherMap from "./WeatherMap";
import Compare from "./Compare";
import { useWeather } from "../context/WeatherContext";
import { getWeather } from "../api";
import { round, tempUnit } from "../utils/format";

// Legge in sicurezza un valore JSON da localStorage
const readStorage = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

// Pulsante quadrato della sidebar
const SideAction = ({ icon, label, onClick, disabled, iconClass = "" }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="flex flex-col items-center gap-2 rounded-xl bg-white/10 p-3 text-center transition hover:bg-white/20 disabled:opacity-40"
    >
        <i className={`${icon} text-2xl ${iconClass}`}></i>
        <span className="text-sm">{label}</span>
    </button>
);

const Header = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [modal, setModal] = useState(null); // "map" | "compare" | null
    const [savedCities, setSavedCities] = useState(() => readStorage("savedCities", []));
    const [mini, setMini] = useState({}); // Meteo in miniatura delle città salvate
    const [isDarkMode, setIsDarkMode] = useState(() => readStorage("isDarkMode", false));
    const {
        weatherData, setCity, fetchWeatherData, locateMe, units, toggleUnits,
        lang, changeLang, effects, toggleEffects, t,
    } = useWeather();

    // Applica la classe "dark" e salva la preferenza
    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDarkMode);
        localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    }, [isDarkMode]);

    // Salva le città ad ogni modifica (anche quando la lista diventa vuota)
    useEffect(() => {
        localStorage.setItem("savedCities", JSON.stringify(savedCities));
    }, [savedCities]);

    // Chiude la sidebar con il tasto Esc
    useEffect(() => {
        if (!isSidebarOpen) return;
        const onKey = (e) => e.key === "Escape" && setSidebarOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isSidebarOpen]);

    // Quando la sidebar è aperta carica il meteo in miniatura delle città salvate
    useEffect(() => {
        if (!isSidebarOpen || savedCities.length === 0) return;
        let cancelled = false;
        Promise.allSettled(savedCities.map((c) => getWeather({ q: c }, units, lang))).then((results) => {
            if (cancelled) return;
            const next = {};
            results.forEach((r, i) => r.status === "fulfilled" && (next[savedCities[i]] = r.value));
            setMini(next);
        });
        return () => { cancelled = true; };
    }, [isSidebarOpen, savedCities, units, lang]);

    const currentName = weatherData?.name;
    const isSaved = currentName && savedCities.includes(currentName);

    // Salva (o rimuove) la città attualmente visualizzata
    const handleSaveCity = () => {
        if (!currentName) return;
        setSavedCities((prev) => (prev.includes(currentName) ? prev.filter((c) => c !== currentName) : [...prev, currentName]));
    };

    const handleRemoveCity = (cityToRemove) => {
        setSavedCities((prev) => prev.filter((c) => c !== cityToRemove));
    };

    const handleSelectCity = (selectedCity) => {
        setCity(selectedCity);
        fetchWeatherData(selectedCity);
        setSidebarOpen(false);
    };

    const openModal = (name) => {
        setSidebarOpen(false);
        setModal(name);
    };

    return (
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/15 bg-white/10 px-4 py-3 shadow-md backdrop-blur-xl dark:bg-slate-900/60">
            <SearchBar />

            <div className="flex items-center gap-1">
                <button onClick={toggleUnits} aria-label={t("units.title")} title={t("units.title")} className="icon-btn text-sm font-bold">
                    {units === "metric" ? "°C" : "°F"}
                </button>
                <button onClick={() => setIsDarkMode((v) => !v)} aria-label={t("theme.aria")} className="icon-btn text-lg">
                    {isDarkMode ? "☀️" : "🌙"}
                </button>
                <button onClick={() => setSidebarOpen(true)} aria-label={t("menu.open")} className="icon-btn text-xl">
                    <i className="fa-solid fa-bars"></i>
                </button>
            </div>

            {/* Sidebar e modali sono nel body: backdrop-filter dell'header altera il posizionamento di "fixed" */}
            {createPortal(
                <AnimatePresence>
                    {isSidebarOpen && (
                        <>
                            <motion.div
                                key="backdrop"
                                className="fixed inset-0 z-40 bg-black/40"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSidebarOpen(false)}
                            />
                            <motion.aside
                                key="sidebar"
                                initial={{ x: "100%" }}
                                animate={{ x: 0 }}
                                exit={{ x: "100%" }}
                                transition={{ type: "spring", stiffness: 160, damping: 26 }}
                                className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col gap-5 overflow-y-auto bg-sky-800/95 p-5 text-white shadow-2xl backdrop-blur-xl dark:bg-slate-900/95"
                            >
                                <div className="flex items-center justify-between">
                                    <h1 className="text-2xl font-bold">
                                        <span role="img" aria-label="weather">🌧️</span> Weather App
                                    </h1>
                                    <button onClick={() => setSidebarOpen(false)} aria-label={t("menu.close")} className="icon-btn text-xl">
                                        <i className="fa-solid fa-xmark"></i>
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <SideAction
                                        icon={`${isSaved ? "fa-solid" : "fa-regular"} fa-star`}
                                        iconClass="text-yellow-300"
                                        label={isSaved ? t("side.unsave") : t("side.save")}
                                        onClick={handleSaveCity}
                                        disabled={!currentName}
                                    />
                                    <SideAction
                                        icon="fas fa-map-marker-alt"
                                        label={t("side.locate")}
                                        onClick={() => { locateMe(); setSidebarOpen(false); }}
                                    />
                                    <SideAction icon="fa-solid fa-map" label={t("side.map")} onClick={() => openModal("map")} disabled={!currentName} />
                                    <SideAction icon="fa-solid fa-code-compare" label={t("side.compare")} onClick={() => openModal("compare")} disabled={!currentName} />
                                </div>

                                <section>
                                    <h2 className="mb-2 text-lg font-semibold">{t("side.settings")}</h2>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center justify-between rounded-xl bg-white/10 p-3">
                                            <span>{t("side.language")}</span>
                                            <div className="flex gap-1">
                                                {["it", "en"].map((l) => (
                                                    <button
                                                        key={l}
                                                        onClick={() => changeLang(l)}
                                                        className={`rounded-full px-3 py-0.5 font-semibold uppercase transition ${lang === l ? "bg-accent text-slate-900" : "bg-white/10 hover:bg-white/20"}`}
                                                    >
                                                        {l}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <label className="flex cursor-pointer items-center justify-between rounded-xl bg-white/10 p-3">
                                            <span>{t("side.effects")}</span>
                                            <input type="checkbox" checked={effects} onChange={toggleEffects} className="h-4 w-4 accent-sky-300" />
                                        </label>
                                    </div>
                                </section>

                                <section>
                                    <h2 className="mb-2 text-lg font-semibold">{t("side.saved")}</h2>
                                    {savedCities.length === 0 && <p className="text-sm text-white/60">{t("side.none")}</p>}
                                    <ul className="space-y-2">
                                        {savedCities.map((savedCity) => {
                                            const w = mini[savedCity];
                                            return (
                                                <li key={savedCity}>
                                                    <div className="flex items-center justify-between rounded-xl bg-white/10 transition hover:bg-white/20">
                                                        <button onClick={() => handleSelectCity(savedCity)} className="flex flex-grow items-center justify-between p-3 text-left">
                                                            <span>{savedCity}</span>
                                                            {w && (
                                                                <span className="flex items-center gap-1 font-semibold">
                                                                    <WeatherIcon code={w.weather[0].icon} alt={w.weather[0].description} className="h-8 w-8" />
                                                                    {round(w.main.temp)}{tempUnit(units)}
                                                                </span>
                                                            )}
                                                        </button>
                                                        <button
                                                            onClick={() => handleRemoveCity(savedCity)}
                                                            aria-label={t("side.remove", { city: savedCity })}
                                                            className="p-3 text-white/70 hover:text-red-300"
                                                        >
                                                            <i className="fa-solid fa-trash"></i>
                                                        </button>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {modal === "map" && (
                <Modal title={t("map.title")} onClose={() => setModal(null)}>
                    <WeatherMap />
                </Modal>
            )}
            {modal === "compare" && (
                <Modal title={t("compare.title")} onClose={() => setModal(null)}>
                    <Compare savedCities={savedCities} />
                </Modal>
            )}
        </header>
    );
};

export default Header;
