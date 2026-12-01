import React, { useEffect, useState } from "react";
import WeatherIcon from "./WeatherIcon";
import { useWeather } from "../context/WeatherContext";
import { getWeather } from "../api";
import { round, tempUnit, speedUnit } from "../utils/format";

// Confronto affiancato tra la città corrente e fino a 2 città salvate
const Compare = ({ savedCities }) => {
    const { weatherData, units, lang, t } = useWeather();
    const [selected, setSelected] = useState([]);
    const [fetched, setFetched] = useState({});

    const options = savedCities.filter((c) => c !== weatherData.name);

    const toggle = (c) =>
        setSelected((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : prev.length < 2 ? [...prev, c] : prev));

    useEffect(() => {
        let cancelled = false;
        Promise.allSettled(selected.map((c) => getWeather({ q: c }, units, lang))).then((results) => {
            if (cancelled) return;
            const next = {};
            results.forEach((r, i) => r.status === "fulfilled" && (next[selected[i]] = r.value));
            setFetched(next);
        });
        return () => { cancelled = true; };
    }, [selected, units, lang]);

    const columns = [weatherData, ...selected.map((c) => fetched[c]).filter(Boolean)];
    const rows = [
        ["fa-temperature-half", t("details.feels"), (w) => `${round(w.main.feels_like)}${tempUnit(units)}`],
        ["fa-droplet", t("details.humidity"), (w) => `${w.main.humidity}%`],
        ["fa-wind", t("details.wind"), (w) => `${round(w.wind.speed)} ${speedUnit(units)}`],
        ["fa-gauge-high", t("details.pressure"), (w) => `${w.main.pressure} hPa`],
        ["fa-cloud", t("details.clouds"), (w) => `${w.clouds?.all ?? 0}%`],
    ];

    return (
        <div>
            {options.length === 0 ? (
                <p className="mb-4 text-white/70">{t("compare.empty")}</p>
            ) : (
                <>
                    <p className="mb-2 text-sm text-white/70">{t("compare.hint", { city: weatherData.name })}</p>
                    <div className="mb-4 flex flex-wrap gap-2">
                        {options.map((c) => (
                            <button
                                key={c}
                                onClick={() => toggle(c)}
                                className={`rounded-full px-3 py-1 text-sm font-medium transition ${selected.includes(c) ? "bg-accent text-slate-900" : "bg-white/10 hover:bg-white/20"}`}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </>
            )}

            <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
                {columns.map((w) => (
                    <div key={w.id} className="rounded-xl bg-white/10 p-3 text-center">
                        <h3 className="font-bold">{w.name}</h3>
                        <WeatherIcon code={w.weather[0].icon} alt={w.weather[0].description} className="mx-auto h-16 w-16" />
                        <p className="text-3xl font-extrabold">{round(w.main.temp)}{tempUnit(units)}</p>
                        <p className="mb-2 text-sm capitalize text-white/70">{w.weather[0].description}</p>
                        <ul className="space-y-1 text-left text-sm">
                            {rows.map(([icon, label, fn]) => (
                                <li key={label} className="flex justify-between gap-2">
                                    <span className="text-white/60"><i className={`fa-solid ${icon} mr-1`}></i>{label}</span>
                                    <span className="font-semibold">{fn(w)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Compare;
