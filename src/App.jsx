import React from "react";
import { WeatherProvider, useWeather } from "./context/WeatherContext";
import Header from "./components/Header";
import Details from "./components/Details";
import Table from "./components/Table";
import Carousel from "./components/Carousel";
import Graph from "./components/Graph";
import Loader from "./components/Loader";
import WeatherFx from "./components/WeatherFx";
import { getTheme } from "./utils/theme";
import backgroundImage from "./assets/background.jpg";

// Componente principale che visualizza l'applicazione meteo
const MainApp = () => {
  const { weatherData, forecastData, loading, error, setError, effects, t } = useWeather();
  const theme = getTheme(weatherData);

  // Loader a tutto schermo solo al primo caricamento; nelle ricerche successive
  // l'header resta montato e i contenuti si attenuano soltanto
  const firstLoad = loading && !weatherData;

  return (
    <div
      className="relative min-h-screen bg-cover lg:h-screen lg:overflow-hidden bg-fixed bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${backgroundImage})`, "--accent": theme.accent }}
    >
      {/* Tinta che cambia con il meteo, gradiente e (se attivi) effetti pioggia/neve */}
      <div className={`pointer-events-none absolute inset-0 transition-colors duration-[1500ms] ${theme.tint}`} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-900/20 via-transparent to-slate-900/60 dark:from-slate-950/60 dark:to-slate-950/90" />
      {effects && <WeatherFx type={theme.fx} />}
      <div className="relative flex min-h-screen flex-col lg:h-full lg:min-h-0">
        <Header />

        {error && (
          <div
            role="alert"
            className="mx-auto mt-4 flex w-[calc(100%-2rem)] max-w-3xl items-center justify-between gap-3 rounded-xl border border-red-300/40 bg-red-500/80 px-4 py-3 text-white shadow-lg backdrop-blur"
          >
            <span><i className="fa-solid fa-triangle-exclamation mr-2"></i>{error}</span>
            <button onClick={() => setError(null)} aria-label={t("msg.close")} className="opacity-80 hover:opacity-100">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}

        {firstLoad ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader />
          </div>
        ) : (
          weatherData && (
            <main
              className={`mx-auto grid w-full max-w-6xl flex-1 gap-4 p-4 lg:min-h-0 transition-opacity duration-300 lg:grid-cols-5 ${loading ? "opacity-50" : "opacity-100"}`}
            >
              <div className="flex flex-col gap-4 lg:col-span-2 lg:min-h-0">
                <Details />
                {forecastData.length > 0 && <Carousel />}
              </div>
              <div className="flex flex-col gap-4 lg:col-span-3 lg:min-h-0">
                {forecastData.length > 0 && <Graph />}
                {forecastData.length > 0 && <Table />}
              </div>
            </main>
          )
        )}
      </div>
    </div>
  );
};

// Avvolge MainApp nel WeatherProvider per fornire i dati meteo a tutti i componenti figli
const App = () => (
  <WeatherProvider>
    <MainApp />
  </WeatherProvider>
);

export default App;
