import React from "react";
import WeatherIcon from "./WeatherIcon";
import { useWeather } from "../context/WeatherContext";
import { motion } from "framer-motion";
import { dayKey, formatInCityTime, round, tempUnit } from "../utils/format";

// Raggruppa le previsioni per giorno (nel fuso orario della città) e calcola i riepiloghi
const summarizeByDay = (forecastData, tz) => {
    const grouped = new Map();
    forecastData.forEach((f) => {
        const key = dayKey(f.dt, tz);
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(f);
    });

    return [...grouped.values()].map((items) => {
        const temps = items.map((f) => f.main.temp);
        // Condizione "rappresentativa": la previsione più vicina alle 12:00 locali
        const noonDistance = (f) => Math.abs(((f.dt + tz) % 86400) / 3600 - 12);
        const representative = items.reduce((a, b) => (noonDistance(b) < noonDistance(a) ? b : a));
        return {
            dt: items[0].dt,
            avg: temps.reduce((s, t) => s + t, 0) / temps.length,
            max: Math.max(...items.map((f) => f.main.temp_max)),
            min: Math.min(...items.map((f) => f.main.temp_min)),
            pop: Math.max(...items.map((f) => f.pop ?? 0)),
            weather: representative.weather[0],
        };
    });
};

// Previsioni giorno per giorno
const Table = () => {
    const { forecastData, weatherData, units, t } = useWeather();
    const tz = weatherData.timezone;
    const days = summarizeByDay(forecastData, tz);

    return (
        <motion.section
            className="glass overflow-hidden p-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
        >
            <h3 className="mb-1 text-lg font-semibold">{t("table.title")}</h3>
            <ul className="divide-y divide-white/10">
                {days.map((day) => (
                    <li key={day.dt} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 py-1 sm:grid-cols-[1.2fr_2fr_auto_auto]">
                        <span className="font-medium capitalize">
                            {dayKey(day.dt, tz) === dayKey(weatherData.dt, tz) ? t("table.today") : formatInCityTime(day.dt, tz, { weekday: "long" })}
                        </span>
                        <span className="hidden items-center gap-2 sm:flex">
                            <WeatherIcon code={day.weather.icon} alt={day.weather.description} className="h-8 w-8" />
                            <span className="capitalize text-white/80">{day.weather.description}</span>
                        </span>
                        <span className="text-sm text-sky-200">
                            <i className="fa-solid fa-droplet mr-1"></i>{Math.round(day.pop * 100)}%
                        </span>
                        <span className="text-right font-semibold">
                            <span className="text-red-300">{round(day.max)}°</span>
                            <span className="mx-1 text-white/40">/</span>
                            <span className="text-sky-300">{round(day.min)}{tempUnit(units).slice(0, 1)}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </motion.section>
    );
};

export default Table;
