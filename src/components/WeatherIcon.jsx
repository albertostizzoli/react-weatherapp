import React, { useState } from "react";
import { animatedIconName } from "../utils/theme";

const BASE = "https://raw.githubusercontent.com/basmilius/weather-icons/dev/production/fill/svg";

// Icona meteo animata; se non si riesce a caricare (offline) torna all'icona OpenWeather
const WeatherIcon = ({ code, alt, className }) => {
    const [failed, setFailed] = useState(false);
    const src = failed
        ? `https://openweathermap.org/img/wn/${code}@2x.png`
        : `${BASE}/${animatedIconName(code)}.svg`;
    return <img src={src} alt={alt} title={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
};

export default WeatherIcon;
