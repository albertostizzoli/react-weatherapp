import React, { useMemo } from "react";

// Animazione di pioggia o neve in sovraimpressione (disattivata con prefers-reduced-motion)
const WeatherFx = ({ type }) => {
    const drops = useMemo(
        () =>
            Array.from({ length: type === "snow" ? 50 : 80 }, (_, i) => ({
                id: i,
                left: Math.random() * 100,
                delay: Math.random() * -5,
                duration: type === "snow" ? 6 + Math.random() * 6 : 0.6 + Math.random() * 0.6,
                opacity: 0.3 + Math.random() * 0.5,
                size: type === "snow" ? 3 + Math.random() * 5 : 0,
            })),
        [type]
    );

    if (!type) return null;
    return (
        <div className="fx pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {drops.map((d) => (
                <span
                    key={d.id}
                    className={type === "snow" ? "fx-snow" : "fx-rain"}
                    style={{
                        left: `${d.left}%`,
                        animationDelay: `${d.delay}s`,
                        animationDuration: `${d.duration}s`,
                        opacity: d.opacity,
                        ...(type === "snow" ? { width: d.size, height: d.size } : {}),
                    }}
                />
            ))}
        </div>
    );
};

export default WeatherFx;
