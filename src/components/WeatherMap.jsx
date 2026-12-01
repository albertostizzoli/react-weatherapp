import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useWeather } from "../context/WeatherContext";
import { tileUrl } from "../api";

const LAYERS = ["precipitation_new", "clouds_new", "temp_new", "wind_new"];

// Mappa con i layer meteo di OpenWeather sopra OpenStreetMap
const WeatherMap = () => {
    const { weatherData, t } = useWeather();
    const { lat, lon } = weatherData.coord;
    const [layer, setLayer] = useState(LAYERS[0]);
    const container = useRef(null);
    const map = useRef(null);
    const overlay = useRef(null);

    useEffect(() => {
        const m = L.map(container.current).setView([lat, lon], 6);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(m);
        L.circleMarker([lat, lon], { radius: 8, color: "#fff", weight: 2, fillColor: "#ef4444", fillOpacity: 1 }).addTo(m);
        map.current = m;
        return () => m.remove();
    }, [lat, lon]);

    useEffect(() => {
        if (!map.current) return;
        overlay.current?.remove();
        overlay.current = L.tileLayer(tileUrl(layer), { opacity: 0.75 }).addTo(map.current);
    }, [layer, lat, lon]);

    return (
        <div>
            <div className="mb-3 flex flex-wrap gap-2">
                {LAYERS.map((l) => (
                    <button
                        key={l}
                        onClick={() => setLayer(l)}
                        className={`rounded-full px-3 py-1 text-sm font-medium transition ${layer === l ? "bg-accent text-slate-900" : "bg-white/10 hover:bg-white/20"}`}
                    >
                        {t(`map.${l}`)}
                    </button>
                ))}
            </div>
            <div ref={container} className="h-[55vh] w-full overflow-hidden rounded-xl" />
        </div>
    );
};

export default WeatherMap;
