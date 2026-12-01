import React, { useRef, useState } from "react";
import WeatherIcon from "./WeatherIcon";
import { useWeather } from "../context/WeatherContext";
import { motion } from "framer-motion";
import { formatInCityTime, round, tempUnit } from "../utils/format";
import Extras from "./Extras";

// Scheda con due tab: previsioni ogni 3 ore e "Aria e sole"
const Carousel = () => {
    const { forecastData, weatherData, units, t } = useWeather();
    const [tab, setTab] = useState("hours");
    const scroller = useRef(null);
    const tz = weatherData.timezone;

    // Scorre di circa tre card alla volta
    const scrollBy = (direction) => {
        scroller.current?.scrollBy({ left: direction * 300, behavior: "smooth" });
    };

    const tabClass = (name) =>
        `rounded-full px-3 py-1 text-sm font-medium transition ${tab === name ? "bg-accent text-slate-900" : "bg-white/10 hover:bg-white/20"}`;

    return (
        <motion.section
            className="glass p-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
        >
            <div className="mb-2 flex items-center justify-between">
                <div className="flex gap-2">
                    <button onClick={() => setTab("hours")} className={tabClass("hours")}>{t("tab.hours")}</button>
                    <button onClick={() => setTab("air")} className={tabClass("air")}>{t("tab.air")}</button>
                </div>
                {tab === "hours" && (
                    <div className="flex gap-1">
                        <button onClick={() => scrollBy(-1)} aria-label={t("carousel.back")} className="icon-btn h-8 w-8">
                            <i className="fa-solid fa-chevron-left"></i>
                        </button>
                        <button onClick={() => scrollBy(1)} aria-label={t("carousel.next")} className="icon-btn h-8 w-8">
                            <i className="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                )}
            </div>

            {tab === "air" ? (
                <Extras />
            ) : (
                <div ref={scroller} className="thin-scroll flex snap-x gap-3 overflow-x-auto pb-2">
                    {forecastData.map((f) => (
                        <div key={f.dt} className="flex min-w-[80px] snap-start flex-col items-center rounded-xl bg-white/10 px-2 py-2 text-center">
                            <p className="text-xs capitalize text-white/70">
                                {formatInCityTime(f.dt, tz, { weekday: "short" })}
                            </p>
                            <p className="text-sm font-medium">
                                {formatInCityTime(f.dt, tz, { hour: "2-digit", minute: "2-digit" })}
                            </p>
                            <WeatherIcon code={f.weather[0].icon} alt={f.weather[0].description} className="h-12 w-12 [@media(max-height:780px)]:h-9 [@media(max-height:780px)]:w-9" />
                            <p className="font-bold">{round(f.main.temp)}{tempUnit(units)}</p>
                            <p className="text-xs text-sky-200">
                                <i className="fa-solid fa-droplet mr-1"></i>{Math.round((f.pop ?? 0) * 100)}%
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </motion.section>
    );
};

export default Carousel;
