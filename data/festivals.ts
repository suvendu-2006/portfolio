export type FestivalId =
  | "new-year"
  | "lunar-new-year"
  | "valentines"
  | "womens-day"
  | "pi-day"
  | "st-patricks"
  | "poetry-day"
  | "world-art-day"
  | "earth-day"
  | "world-book-day"
  | "museum-day"
  | "ocean-day"
  | "music-day"
  | "friendship-day"
  | "photography-day"
  | "peace-day"
  | "halloween"
  | "science-day"
  | "christmas";

/** Verified Lunar New Year dates (month is 0-indexed) */
const LUNAR_NEW_YEAR_DATES: Readonly<Record<number, readonly [number, number]>> = {
  2027: [1, 6],  // Feb 6 — Year of the Goat
  2028: [0, 26], // Jan 26 — Year of the Monkey
  2029: [1, 13], // Feb 13 — Year of the Rooster
  2030: [1, 3],  // Feb 3 — Year of the Dog
  2031: [0, 23], // Jan 23 — Year of the Pig
  2032: [1, 11], // Feb 11 — Year of the Rat
  2033: [0, 31], // Jan 31 — Year of the Ox
  2034: [1, 19], // Feb 19 — Year of the Tiger
  2035: [1, 8],  // Feb 8 — Year of the Rabbit
};

const ZODIAC_ANIMALS: ReadonlyArray<{ name: string; hanzi: string }> = [
  { name: "Rat", hanzi: "鼠" },
  { name: "Ox", hanzi: "牛" },
  { name: "Tiger", hanzi: "虎" },
  { name: "Rabbit", hanzi: "兔" },
  { name: "Dragon", hanzi: "龙" },
  { name: "Snake", hanzi: "蛇" },
  { name: "Horse", hanzi: "马" },
  { name: "Goat", hanzi: "羊" },
  { name: "Monkey", hanzi: "猴" },
  { name: "Rooster", hanzi: "鸡" },
  { name: "Dog", hanzi: "狗" },
  { name: "Pig", hanzi: "猪" },
];

export function getLunarZodiac(year: number): { name: string; hanzi: string } {
  // 2020 was Year of the Rat (index 0); 2027 -> index 7 (Goat)
  const idx = (((year - 2020) % 12) + 12) % 12;
  return ZODIAC_ANIMALS[idx];
}

export interface FestivalSpec {
  id: FestivalId;
  symbol: string;
  accentDark: string;
  accentLight: string;
  paletteDark: ReadonlyArray<string>;
  paletteLight: ReadonlyArray<string>;
  /** True when upgraded to a dedicated 4-second full-screen hero intro scene */
  isCinemaIntro?: boolean;
  /** Duration in ms before gently fading out */
  durationMs: number;
  matches: (month: number, day: number, year: number) => boolean;
  label: (year: number, month: number, day: number) => {
    eyebrow: string;
    title: string;
  };
}

export const FESTIVALS: ReadonlyArray<FestivalSpec> = [
  {
    id: "new-year",
    symbol: "✦",
    accentDark: "#F4D58D",
    accentLight: "#B87C18",
    paletteDark: ["#F4D58D", "#FFF4D6", "#E9B872", "#E6A992", "#7AD3C1"],
    paletteLight: ["#C98A1A", "#A96314", "#138E79", "#B95140", "#D9A13B"],
    durationMs: 7000,
    matches: (m, d) => (m === 11 && d === 31) || (m === 0 && d === 1),
    label: (y, m) =>
      m === 11
        ? { eyebrow: `${y} → ${y + 1}`, title: "Happy New Year’s Eve" }
        : { eyebrow: `${y}`, title: "Happy New Year" },
  },
  {
    id: "lunar-new-year",
    symbol: "羊",
    accentDark: "#E8C06A",
    accentLight: "#B68020",
    paletteDark: ["#E8C06A", "#7A1616", "#FFF0C8"],
    paletteLight: ["#B68020", "#6B1212", "#FFF0C8"],
    isCinemaIntro: true,
    durationMs: 4200,
    matches: (m, d, y) => {
      const target = LUNAR_NEW_YEAR_DATES[y];
      return Boolean(target && target[0] === m && target[1] === d);
    },
    label: (y) => {
      const z = getLunarZodiac(y);
      return {
        eyebrow: `${y} · YEAR OF THE ${z.name.toUpperCase()}`,
        title: "Happy Lunar New Year",
      };
    },
  },
  {
    id: "valentines",
    symbol: "❦",
    accentDark: "#F2A7B8",
    accentLight: "#B4435E",
    paletteDark: ["#F2A7B8", "#F9CFD8", "#E37D96", "#FFF0F3", "#D49BB0"],
    paletteLight: ["#B4435E", "#CF647E", "#962E48", "#DE8DA0", "#C57482"],
    durationMs: 7200,
    matches: (m, d) => m === 1 && d === 14,
    label: () => ({ eyebrow: "FEB 14", title: "Happy Valentine’s Day" }),
  },
  {
    id: "womens-day",
    symbol: "❀",
    accentDark: "#F4CE6A",
    accentLight: "#8F4A78",
    paletteDark: ["#F4CE6A", "#E6C1F0", "#FCE39A", "#C895D8", "#FFF3CC"],
    paletteLight: ["#8F4A78", "#C89116", "#6D345C", "#B07C14", "#A4648C"],
    durationMs: 7000,
    matches: (m, d) => m === 2 && d === 8,
    label: () => ({ eyebrow: "MAR 8", title: "International Women’s Day" }),
  },
  {
    id: "pi-day",
    symbol: "π",
    accentDark: "#89D9C8",
    accentLight: "#1D7868",
    paletteDark: ["#F4D58D", "#7AD3C1", "#D8E9FF", "#FFF4D6", "#9FC5B8"],
    paletteLight: ["#1D7868", "#A9761E", "#315E78", "#8B6926", "#2C8776"],
    durationMs: 7000,
    matches: (m, d) => m === 2 && d === 14,
    label: () => ({ eyebrow: "3.14159", title: "Happy Pi Day" }),
  },
  {
    id: "st-patricks",
    symbol: "☘",
    accentDark: "#7ED39B",
    accentLight: "#1F7A4C",
    paletteDark: ["#7ED39B", "#4BB376", "#F4D58D", "#B8F0CA", "#D9AF52"],
    paletteLight: ["#1F7A4C", "#2F8F5B", "#B8841E", "#1A613D", "#C8962E"],
    durationMs: 7200,
    matches: (m, d) => m === 2 && d === 17,
    label: () => ({ eyebrow: "MAR 17", title: "Happy St. Patrick’s Day" }),
  },
  {
    id: "poetry-day",
    symbol: "✒",
    accentDark: "#D6C6B4",
    accentLight: "#5A4638",
    paletteDark: ["#F0DFC8", "#BFA894", "#E6B980", "#C5D2E0", "#FFF5E6"],
    paletteLight: ["#4A3B31", "#8E633A", "#5B6F82", "#7C5B42", "#2C2825"],
    durationMs: 7400,
    matches: (m, d) => m === 2 && d === 21,
    label: () => ({ eyebrow: "MAR 21", title: "World Poetry Day" }),
  },
  {
    id: "world-art-day",
    symbol: "◈",
    accentDark: "#E8B878",
    accentLight: "#8C4A2F",
    paletteDark: ["#5B8EC9", "#E5B468", "#D97F6C", "#78B9A6", "#B79AD6"],
    paletteLight: ["#2E5F96", "#B87A24", "#A8493A", "#2C7D68", "#6C4E8E"],
    durationMs: 7200,
    matches: (m, d) => m === 3 && d === 15,
    label: () => ({ eyebrow: "APR 15", title: "World Art Day" }),
  },
  {
    id: "earth-day",
    symbol: "❧",
    accentDark: "#96CFA6",
    accentLight: "#336B46",
    paletteDark: ["#96CFA6", "#C8E6C9", "#78B89E", "#E8DEC0", "#659F78"],
    paletteLight: ["#336B46", "#4B865E", "#2C6352", "#8E7A44", "#5C9264"],
    durationMs: 7200,
    matches: (m, d) => m === 3 && d === 22,
    label: () => ({ eyebrow: "APR 22", title: "Happy Earth Day" }),
  },
  {
    id: "world-book-day",
    symbol: "§",
    accentDark: "#ECD8B0",
    accentLight: "#6E4F2F",
    paletteDark: ["#F6E8CC", "#E2C99A", "#C8A670", "#FFF7E6", "#B99A72"],
    paletteLight: ["#8B6B46", "#6E4F2F", "#B28B56", "#A47E50", "#5C4329"],
    durationMs: 7400,
    matches: (m, d) => m === 3 && d === 23,
    label: () => ({ eyebrow: "APR 23", title: "World Book Day" }),
  },
  {
    id: "museum-day",
    symbol: "◇",
    accentDark: "#E8C57B",
    accentLight: "#8F6A20",
    paletteDark: ["#F4D58D", "#FFF2CF", "#D8B064", "#C8A878", "#EED6A0"],
    paletteLight: ["#B28426", "#8F6A20", "#C89D3D", "#A17932", "#78581E"],
    durationMs: 7400,
    matches: (m, d) => m === 4 && d === 18,
    label: () => ({ eyebrow: "MAY 18", title: "International Museum Day" }),
  },
  {
    id: "ocean-day",
    symbol: "≈",
    accentDark: "#7ED3DC",
    accentLight: "#1D6B7D",
    paletteDark: ["#7ED3DC", "#B6ECF2", "#52A8C2", "#7AD3C1", "#E0FAFF"],
    paletteLight: ["#1D6B7D", "#2E8A9E", "#19536A", "#2C8A80", "#4AA0B0"],
    durationMs: 7400,
    matches: (m, d) => m === 5 && d === 8,
    label: () => ({ eyebrow: "JUN 8", title: "World Ocean Day" }),
  },
  {
    id: "music-day",
    symbol: "♪",
    accentDark: "#9CD8CD",
    accentLight: "#1E6F64",
    paletteDark: ["#F4D58D", "#7AD3C1", "#D8C2F0", "#FFF3D1", "#9EC8E8"],
    paletteLight: ["#1E6F64", "#A8741C", "#5E4885", "#B56A43", "#2E6A8C"],
    durationMs: 7200,
    matches: (m, d) => m === 5 && d === 21,
    label: () => ({ eyebrow: "JUN 21", title: "World Music Day" }),
  },
  {
    id: "friendship-day",
    symbol: "⊹",
    accentDark: "#F2D49B",
    accentLight: "#9A6820",
    paletteDark: ["#FFE8B6", "#F4C48A", "#C4DCF5", "#FFF6E0", "#D9C4E8"],
    paletteLight: ["#B27A22", "#8E5D28", "#3B6488", "#9B5848", "#6C5286"],
    durationMs: 7400,
    matches: (m, d) => m === 6 && d === 30,
    label: () => ({ eyebrow: "JUL 30", title: "Day of Friendship" }),
  },
  {
    id: "photography-day",
    symbol: "◎",
    accentDark: "#F0C88A",
    accentLight: "#7E562A",
    paletteDark: ["#F4D58D", "#FFF0D4", "#D8A570", "#B8C8DE", "#E6B8A2"],
    paletteLight: ["#A87438", "#7E562A", "#4A6684", "#B88450", "#8A6248"],
    durationMs: 7400,
    matches: (m, d) => m === 7 && d === 19,
    label: () => ({ eyebrow: "AUG 19", title: "World Photography Day" }),
  },
  {
    id: "peace-day",
    symbol: "✧",
    accentDark: "#F6D99A",
    accentLight: "#B67C22",
    paletteDark: ["#FFF2CE", "#F6CF82", "#E8A964", "#E6D5B8", "#FFE6A8"],
    paletteLight: ["#C8841E", "#B26A18", "#D49B38", "#9D5F24", "#C99230"],
    durationMs: 7600,
    matches: (m, d) => m === 8 && d === 21,
    label: () => ({ eyebrow: "SEP 21", title: "International Day of Peace" }),
  },
  {
    id: "halloween",
    symbol: "☾",
    accentDark: "#F09B4A",
    accentLight: "#A84E12",
    paletteDark: ["#F09B4A", "#F6C270", "#C96A2A", "#B28CE0", "#FFE1B0"],
    paletteLight: ["#A84E12", "#C96A1E", "#7C3D12", "#5D3A78", "#B86F1A"],
    durationMs: 7200,
    matches: (m, d) => m === 9 && d === 31,
    label: () => ({ eyebrow: "OCT 31", title: "Happy Halloween" }),
  },
  {
    id: "science-day",
    symbol: "⚛",
    accentDark: "#8AC4F2",
    accentLight: "#215A8A",
    paletteDark: ["#8AC4F2", "#7AD3C1", "#F4D58D", "#D6E8FF", "#B7A6F0"],
    paletteLight: ["#215A8A", "#1C7A6E", "#A87A22", "#4B4288", "#2E6F9E"],
    durationMs: 7400,
    matches: (m, d) => m === 10 && d === 10,
    label: () => ({ eyebrow: "NOV 10", title: "World Science Day" }),
  },
  {
    id: "christmas",
    symbol: "❄",
    accentDark: "#F4D58D",
    accentLight: "#962D35",
    paletteDark: ["#FFFFFF", "#F4D58D", "#D65A5A", "#78B892", "#FFF4DC"],
    paletteLight: ["#962D35", "#2E6A48", "#B8841E", "#C44E54", "#6B8E78"],
    durationMs: 7400,
    matches: (m, d) => m === 11 && (d === 24 || d === 25),
    label: (_, __, d) =>
      d === 24
        ? { eyebrow: "DEC 24", title: "Merry Christmas Eve" }
        : { eyebrow: "DEC 25", title: "Merry Christmas" },
  },
];

export interface ActiveFestival {
  spec: FestivalSpec;
  year: number;
  eyebrow: string;
  title: string;
  preview: boolean;
}

export function getActiveFestival(): ActiveFestival | null {
  if (typeof window === "undefined") return null;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  const sp = new URLSearchParams(window.location.search);
  const festivalParam = sp.get("festival")?.trim().toLowerCase();
  if (festivalParam) {
    const matched = FESTIVALS.find((f) => f.id === festivalParam);
    if (matched) {
      const sampleDay = matched.id === "christmas" ? 25 : matched.id === "new-year" ? 1 : day;
      const sampleMonth = matched.id === "new-year" ? 0 : month;
      const lbl = matched.label(year, sampleMonth, sampleDay);
      return {
        spec: matched,
        year,
        eyebrow: lbl.eyebrow,
        title: lbl.title,
        preview: true,
      };
    }
  }

  if (sp.get("newyear") === "1") {
    const ny = FESTIVALS[0];
    const lbl = ny.label(year, month === 11 ? 11 : 0, month === 11 ? 31 : 1);
    return {
      spec: ny,
      year: month === 11 ? year + 1 : year,
      eyebrow: lbl.eyebrow,
      title: lbl.title,
      preview: true,
    };
  }

  const todayMatch = FESTIVALS.find((f) => f.matches(month, day, year));
  if (!todayMatch) return null;

  const lbl = todayMatch.label(year, month, day);
  return {
    spec: todayMatch,
    year: todayMatch.id === "new-year" && month === 11 ? year + 1 : year,
    eyebrow: lbl.eyebrow,
    title: lbl.title,
    preview: false,
  };
}
