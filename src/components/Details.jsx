import React, { useState } from "react";
import { useWeather } from "../context/WeatherContext";
import { motion } from "framer-motion";
import WeatherIcon from "./WeatherIcon";
import { formatInCityTime, round, tempUnit, speedUnit, windDirection } from "../utils/format";
import { getTips } from "../utils/tips";

// Statistica principale: valore grande, etichetta leggibile
const KeyStat = ({ icon, label, value }) => (
    <div className="flex flex-col items-center">
        <i className={`fa-solid ${icon} text-lg text-accent`}></i>
        <p className="mt-1 text-lg font-bold leading-tight">{value}</p>
        <p className="text-xs text-white/65">{label}</p>
    </div>
);

// Statistica secondaria: una riga discreta, senza riquadri
const MiniStat = ({ icon, label, value }) => (
    <span className="whitespace-nowrap" title={label}>
        <i className={`fa-solid ${icon} mr-1 text-accent/80`}></i>
        <span className="text-white/60">{label}</span> <span className="font-semibold">{value}</span>
    </span>
);

// Meteo corrente della città selezionata
const Details = () => {
    const { weatherData: w, forecastData, oneCall, units, t } = useWeather();
    const [copied, setCopied] = useState(false);
    const time = (dt) => formatInCityTime(dt, w.timezone, { hour: "2-digit", minute: "2-digit" });
    const tips = getTips(w, forecastData, units, t, oneCall);

    // Condivide il riepilogo (menu di condivisione nativo, altrimenti copia negli appunti)
    const share = async () => {
        const text = t("share.text", {
            city: w.name,
            temp: `${round(w.main.temp)}${tempUnit(units)}`,
            desc: w.weather[0].description,
            hum: w.main.humidity,
            wind: `${round(w.wind.speed)} ${speedUnit(units)}`,
        });
        try {
            if (navigator.share) await navigator.share({ text });
            else {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            }
        } catch {
            /* condivisione annullata */
        }
    };

    return (
        <motion.section
            className="glass relative p-4 text-center lg:min-h-0 lg:flex-1 lg:flex lg:flex-col lg:justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <button onClick={share} aria-label={t("details.share")} title={copied ? t("details.copied") : t("details.share")} className="icon-btn absolute right-3 top-3 h-8 w-8 text-sm">
                <i className={`fa-solid ${copied ? "fa-check text-green-300" : "fa-share-nodes"}`}></i>
            </button>

            {/* Luogo e data */}
            <h2 className="text-xl font-semibold text-shadow">
                {w.name}
                <span className="ml-2 text-base font-medium text-white/70">{w.sys.country}</span>
            </h2>
            <p className="text-xs capitalize text-white/70">
                {formatInCityTime(w.dt, w.timezone, { weekday: "long", day: "numeric", month: "long" })} · {time(w.dt)}
            </p>

            {/* Protagonista: icona animata e temperatura gigante */}
            <div className="mt-1 flex items-center justify-center gap-1">
                <WeatherIcon code={w.weather[0].icon} alt={w.weather[0].description} className="h-[clamp(4rem,13vh,7rem)] w-[clamp(4rem,13vh,7rem)] drop-shadow-lg" />
                <p className="text-[clamp(3.5rem,11vh,6rem)] font-black leading-none tracking-tight text-shadow">
                    {round(w.main.temp)}
                    <span className="align-top text-3xl font-semibold text-accent">{tempUnit(units)}</span>
                </p>
            </div>

            <p className="text-lg capitalize text-shadow">{w.weather[0].description}</p>
            <p className="mt-0.5 text-sm text-white/80">
                <i className="fa-solid fa-arrow-up mr-1 text-red-300"></i>{round(w.main.temp_max)}°
                <i className="fa-solid fa-arrow-down ml-3 mr-1 text-sky-300"></i>{round(w.main.temp_min)}°
            </p>

            {tips.length > 0 && (
                <div className="mt-3 flex flex-col gap-1 lg:max-h-[60px] lg:overflow-hidden">
                    {tips.map((tip) => (
                        <p key={tip} className="rounded-lg bg-accent/20 px-3 py-1 text-sm">
                            <i className="fa-regular fa-lightbulb mr-2 text-accent"></i>{tip}
                        </p>
                    ))}
                </div>
            )}

            {/* Tre dati chiave */}
            <div className="mt-[clamp(0.5rem,2vh,1rem)] grid grid-cols-3 gap-2">
                <KeyStat icon="fa-temperature-half" label={t("details.feels")} value={`${round(w.main.feels_like)}${tempUnit(units)}`} />
                <KeyStat icon="fa-droplet" label={t("details.humidity")} value={`${w.main.humidity}%`} />
                <KeyStat icon="fa-wind" label={t("details.wind")} value={`${round(w.wind.speed)} ${speedUnit(units)} ${windDirection(w.wind.deg ?? 0)}`} />
            </div>

            {/* Dati secondari */}
            <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t [@media(max-height:780px)]:lg:hidden border-white/15 pt-3 text-xs">
                <MiniStat icon="fa-gauge-high" label={t("details.pressure")} value={`${w.main.pressure} hPa`} />
                <MiniStat icon="fa-eye" label={t("details.visibility")} value={`${((w.visibility ?? 0) / 1000).toFixed(1)} km`} />
                <MiniStat icon="fa-cloud" label={t("details.clouds")} value={`${w.clouds?.all ?? 0}%`} />
                <MiniStat icon="fa-sun" label={t("details.sunrise")} value={time(w.sys.sunrise)} />
                <MiniStat icon="fa-moon" label={t("details.sunset")} value={time(w.sys.sunset)} />
            </div>
        </motion.section>
    );
};

export default Details;
