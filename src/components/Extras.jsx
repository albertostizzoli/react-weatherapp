import React from "react";
import { useWeather } from "../context/WeatherContext";
import { dayLength, MOON_EMOJI, moonIndex, moonIllumination, moonPhase } from "../utils/format";

const AQI_COLORS = ["", "text-green-300", "text-lime-300", "text-yellow-300", "text-orange-300", "text-red-300"];

const Cell = ({ label, children, title }) => (
    <div className="flex flex-col items-center justify-center rounded-xl bg-white/10 px-1 py-2 text-center" title={title}>
        <p className="text-[11px] uppercase tracking-wide text-white/60">{label}</p>
        <div className="text-sm font-semibold">{children}</div>
    </div>
);

// Qualità dell'aria, UV, durata del giorno, fase lunare ed eventuali allerte
const Extras = () => {
    const { weatherData: w, airData, oneCall, t } = useWeather();
    const aqi = airData?.main?.aqi;
    const c = airData?.components;
    const phase = moonPhase(w.dt);
    const idx = moonIndex(phase);
    const uv = oneCall?.current?.uvi;
    const alert = oneCall?.alerts?.[0];

    return (
        <div>
            {alert && (
                <p className="mb-2 rounded-lg bg-red-500/40 px-3 py-1 text-sm">
                    <i className="fa-solid fa-triangle-exclamation mr-2"></i>
                    {t("extras.alert")}: {alert.event}
                </p>
            )}
            <div className="grid grid-cols-3 gap-2">
                <Cell
                    label={t("extras.aqi")}
                    title={c ? `PM2.5 ${c.pm2_5} · PM10 ${c.pm10} · NO₂ ${c.no2} · O₃ ${c.o3} (µg/m³)` : t("extras.noAir")}
                >
                    {aqi ? <span className={AQI_COLORS[aqi]}>{aqi} · {t(`aqi.${aqi}`)}</span> : "—"}
                </Cell>
                <Cell label="PM2.5">{c ? `${Math.round(c.pm2_5)} µg/m³` : "—"}</Cell>
                <Cell label="PM10">{c ? `${Math.round(c.pm10)} µg/m³` : "—"}</Cell>
                <Cell label={t("extras.uv")}>{uv != null ? Math.round(uv) : t("extras.uvNA")}</Cell>
                <Cell label={t("extras.daylen")}>{dayLength(w.sys.sunrise, w.sys.sunset)}</Cell>
                <Cell label={t("extras.moon")} title={t(`moon.${idx}`)}>
                    <span className="text-lg">{MOON_EMOJI[idx]}</span> {moonIllumination(phase)}%
                </Cell>
            </div>
        </div>
    );
};

export default Extras;
