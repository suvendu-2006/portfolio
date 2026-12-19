/* ============================================================
   /api/weather — Live Odisha (Bhubaneswar) weather & solar phase
   via Open-Meteo (free, no API key required), 15-minute cache.
   ============================================================ */

export const revalidate = 900;

export type WeatherMood = "clear" | "cloudy" | "mist" | "rain" | "storm";
export type SolarPhase = "night" | "dawn" | "day" | "golden";

export interface WeatherResponse {
  available: boolean;
  tempC?: number;
  humidity?: number;
  cloudCover?: number;
  windKmh?: number;
  mood?: WeatherMood;
  label?: string;
  solar?: SolarPhase;
  isDay?: boolean;
  fetchedAt?: number;
}

const LAT = 20.29;
const LON = 85.82;

function mapWmo(code: number): { mood: WeatherMood; label: string } {
  if (code === 0) return { mood: "clear", label: "Clear" };
  if (code === 1) return { mood: "clear", label: "Mostly clear" };
  if (code === 2) return { mood: "cloudy", label: "Partly cloudy" };
  if (code === 3) return { mood: "cloudy", label: "Overcast" };
  if (code === 45 || code === 48) return { mood: "mist", label: "Misty" };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { mood: "rain", label: code >= 63 || code >= 81 ? "Rain" : "Light rain" };
  }
  if (code >= 71 && code <= 77) return { mood: "mist", label: "Haze" };
  if (code >= 95) return { mood: "storm", label: "Thunderstorm" };
  return { mood: "clear", label: "Clear" };
}

/** Compute local minutes-since-midnight in IST (+05:30) from an ISO string like "2026-12-19T06:14". */
function localMinutes(iso: string | undefined): number | null {
  if (!iso) return null;
  const m = iso.match(/T(\d{2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function getSolarPhase(
  nowIso: string | undefined,
  sunriseIso: string | undefined,
  sunsetIso: string | undefined,
  isDay: boolean
): SolarPhase {
  const nowMin = localMinutes(nowIso);
  const riseMin = localMinutes(sunriseIso);
  const setMin = localMinutes(sunsetIso);
  if (nowMin === null || riseMin === null || setMin === null) {
    return isDay ? "day" : "night";
  }
  if (nowMin >= riseMin - 30 && nowMin <= riseMin + 55) return "dawn";
  if (nowMin >= setMin - 65 && nowMin <= setMin + 25) return "golden";
  if (nowMin > riseMin + 55 && nowMin < setMin - 65) return "day";
  return "night";
}

export async function GET() {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${LAT}&longitude=${LON}` +
    `&current=temperature_2m,relative_humidity_2m,cloud_cover,weather_code,is_day,wind_speed_10m` +
    `&daily=sunrise,sunset&timezone=Asia%2FKolkata&forecast_days=1`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      return Response.json(
        { available: false } satisfies WeatherResponse,
        { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
      );
    }

    const data = (await res.json()) as {
      current?: {
        time?: string;
        temperature_2m?: number;
        relative_humidity_2m?: number;
        cloud_cover?: number;
        weather_code?: number;
        is_day?: number;
        wind_speed_10m?: number;
      };
      daily?: {
        sunrise?: string[];
        sunset?: string[];
      };
    };

    const cur = data.current;
    if (!cur || typeof cur.temperature_2m !== "number") {
      return Response.json({ available: false } satisfies WeatherResponse);
    }

    const { mood, label } = mapWmo(typeof cur.weather_code === "number" ? cur.weather_code : 0);
    const isDay = cur.is_day === 1;
    const solar = getSolarPhase(
      cur.time,
      data.daily?.sunrise?.[0],
      data.daily?.sunset?.[0],
      isDay
    );

    const payload: WeatherResponse = {
      available: true,
      tempC: Math.round(cur.temperature_2m),
      humidity: typeof cur.relative_humidity_2m === "number" ? Math.round(cur.relative_humidity_2m) : undefined,
      cloudCover: typeof cur.cloud_cover === "number" ? Math.round(cur.cloud_cover) : undefined,
      windKmh: typeof cur.wind_speed_10m === "number" ? Math.round(cur.wind_speed_10m) : undefined,
      mood,
      label,
      solar,
      isDay,
      fetchedAt: Date.now(),
    };

    return Response.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
      },
    });
  } catch {
    return Response.json(
      { available: false } satisfies WeatherResponse,
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
    );
  }
}
