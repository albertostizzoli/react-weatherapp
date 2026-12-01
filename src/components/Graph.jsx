import React, { useState } from "react";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Title, Tooltip, Legend } from "chart.js";
import { useWeather } from "../context/WeatherContext";
import { motion } from "framer-motion";
import { formatInCityTime, tempUnit, speedUnit } from "../utils/format";
import { getTheme } from "../utils/theme";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Title, Tooltip, Legend);

// Il grafico mostra una grandezza alla volta, scelta con i bottoni in alto
const METRICS = (units, t) => ({
    temp: { label: t("graph.temp"), unit: tempUnit(units), get: (d) => d.main.temp },
    humidity: { label: t("graph.humidity"), unit: "%", get: (d) => d.main.humidity },
    wind: { label: t("graph.wind"), unit: speedUnit(units), get: (d) => d.wind.speed },
    pop: { label: t("graph.rain"), unit: "%", get: (d) => Math.round((d.pop ?? 0) * 100) },
});

const Graph = () => {
    const { forecastData, weatherData, units, t } = useWeather();
    const [metric, setMetric] = useState("temp");

    const metrics = METRICS(units, t);
    const m = metrics[metric];
    const tz = weatherData.timezone;
    const accent = getTheme(weatherData).accentRgb; // Il colore della linea segue il meteo

    const data = {
        labels: forecastData.map(
            (d) => `${formatInCityTime(d.dt, tz, { weekday: "short" })} ${formatInCityTime(d.dt, tz, { hour: "2-digit", minute: "2-digit" })}`
        ),
        datasets: [
            {
                label: `${m.label} (${m.unit})`,
                data: forecastData.map(m.get),
                borderColor: `rgb(${accent})`,
                backgroundColor: ({ chart }) => {
                    const { ctx, chartArea } = chart;
                    if (!chartArea) return `rgba(${accent}, 0.2)`;
                    const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                    g.addColorStop(0, `rgba(${accent}, 0.5)`);
                    g.addColorStop(1, `rgba(${accent}, 0)`);
                    return g;
                },
                fill: true,
                pointBackgroundColor: `rgb(${accent})`,
                pointBorderColor: "#fff",
                pointBorderWidth: 1.5,
                pointRadius: 3,
                pointHoverRadius: 6,
                borderWidth: 3,
                tension: 0.4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                padding: 10,
                callbacks: { label: (ctx) => ` ${ctx.parsed.y} ${m.unit}` },
            },
        },
        scales: {
            y: {
                grid: { color: "rgba(255,255,255,0.15)" },
                ticks: { color: "rgba(255,255,255,0.85)" },
                ...(metric === "humidity" || metric === "pop" ? { min: 0, max: 100 } : {}),
            },
            x: {
                grid: { display: false },
                ticks: { color: "rgba(255,255,255,0.85)", maxRotation: 45, autoSkip: true, maxTicksLimit: 10 },
            },
        },
        animation: { duration: 700, easing: "easeOutQuart" },
    };

    return (
        <motion.section
            className="glass flex flex-col p-4 lg:min-h-[200px] lg:flex-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
        >
            <div className="mb-3 flex flex-wrap gap-2">
                {Object.entries(metrics).map(([key, item]) => (
                    <button
                        key={key}
                        onClick={() => setMetric(key)}
                        className={`rounded-full px-3 py-1 text-sm font-medium transition ${metric === key ? "bg-accent text-slate-900" : "bg-white/10 hover:bg-white/20"}`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
            <div className="relative h-64 lg:h-auto lg:min-h-0 lg:flex-1">
                <Line data={data} options={options} />
            </div>
        </motion.section>
    );
};

export default Graph;
