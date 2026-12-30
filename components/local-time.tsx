"use client";

import { useEffect, useState } from "react";

/** Live IST clock for the footer — Odisha local time. */
export function LocalTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const fmt = () =>
      setTime(
        new Intl.DateTimeFormat("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "Asia/Kolkata",
        }).format(new Date())
      );
    fmt();
    let id = window.setInterval(fmt, 1000);
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        window.clearInterval(id);
        id = 0;
      } else if (!id) {
        fmt();
        id = window.setInterval(fmt, 1000);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      if (id) window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <p suppressHydrationWarning className="tabular-nums">
      Odisha, IN — {time} IST
    </p>
  );
}
