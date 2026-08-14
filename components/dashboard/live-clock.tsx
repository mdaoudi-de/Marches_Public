"use client";

import * as React from "react";

/** Horloge du bandeau d'accueil. Le rendu ne démarre qu'après montage (pas de divergence d'hydratation). */
export function LiveClock({ dateLabel }: { dateLabel: string }) {
  const [time, setTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="text-right">
      <p className="text-2xl font-bold tabular-nums text-white sm:text-3xl">{time ?? "--:--:--"}</p>
      <p className="text-xs text-white/70">{dateLabel}</p>
    </div>
  );
}
