import { formatInCityTime } from "./format";

// Genera fino a 2 consigli in base a meteo attuale e previsioni delle prossime 12 ore
export const getTips = (w, forecast, units, t, oneCall) => {
    const tips = [];
    const tz = w.timezone;
    const tempC = units === "metric" ? w.main.temp : ((w.main.temp - 32) * 5) / 9;
    const windMs = units === "metric" ? w.wind.speed : w.wind.speed * 0.447;
    const id = w.weather[0].id;
    const next = forecast.slice(0, 4);

    if (id >= 200 && id < 300) tips.push(t("tip.storm"));
    else if (id >= 600 && id < 700) tips.push(t("tip.snow"));
    else if (id >= 300 && id < 600) tips.push(t("tip.rainNow"));
    else {
        const rain = next.find((f) => (f.pop ?? 0) >= 0.5);
        if (rain) {
            tips.push(t("tip.umbrella", { time: formatInCityTime(rain.dt, tz, { hour: "2-digit", minute: "2-digit" }) }));
        }
    }

    if (oneCall?.current?.uvi >= 6) tips.push(t("tip.uv"));
    if (tempC >= 30) tips.push(t("tip.hot"));
    else if (tempC <= 3) tips.push(t("tip.cold"));
    if (windMs >= 10) tips.push(t("tip.wind"));

    if (tips.length === 0 && tempC > 14 && tempC < 28 && w.weather[0].id >= 800 && windMs < 8) {
        tips.push(t("tip.ideal"));
    }
    return tips.slice(0, 2);
};
