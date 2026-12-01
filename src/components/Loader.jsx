import React from "react";
import { motion } from "framer-motion";
import { useWeather } from "../context/WeatherContext";

// Loader mostrato durante il primo caricamento dei dati
const Loader = () => {
    const { t } = useWeather();
    return (
    <div className="flex flex-col items-center gap-4 text-white" role="status">
        <motion.span
            role="img"
            aria-label="Caricamento"
            style={{ fontSize: "90px" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 6, ease: "linear", repeat: Infinity }}
        >
            ☀️
        </motion.span>
        <p className="animate-pulse text-lg font-medium">{t("app.loading")}</p>
    </div>
    );
};

export default Loader;
