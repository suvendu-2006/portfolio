"use client";

import { useMemo, useState } from "react";
import { PERSONAL_HEADINGS } from "@/data/personal-life";
import { setStudioSpace } from "@/lib/scene-studio";

/* ============================================================================
   1. GAMES & SHOWS DATA
   ============================================================================ */

interface GameEntry {
  id: string;
  label: string;
  studio: string;
  year: string;
  genre: string;
  url: string;
  image: string;
  tagline: string;
  whyItSticks: string;
  signatureMoment: string;
}

const GAMES: GameEntry[] = [
  {
    id: "more:portal-2",
    label: "Portal 2",
    studio: "Valve",
    year: "2011",
    genre: "Spatial Puzzle / Sci-Fi Comedy",
    url: "https://www.thinkwithportals.com/",
    image: "/images/more/portal-2.jpg",
    tagline: "Thinking with momentum, portals, and impeccably dry writing.",
    whyItSticks:
      "Every chamber introduces a physical rule—repulsion gel, light bridges, aerial faith plates—and teaches you without a wall of tutorial text. Instead of hiding difficulty behind stats, it hides the answer right in front of your eyes until the spatial intuition clicks.",
    signatureMoment:
      "Reaching the subterranean 1950s Aperture test shafts and hearing Cave Johnson escalate from shower curtains to moon rocks.",
  },
  {
    id: "more:factorio",
    label: "Factorio",
    studio: "Wube Software",
    year: "2020",
    genre: "Systems & Logistics Simulation",
    url: "https://www.factorio.com/",
    image: "/images/more/factorio.jpg",
    tagline: "Software architecture disguised as conveyor belts and copper plates.",
    whyItSticks:
      "Factorio turns bottlenecks, queuing theory, and technical debt into physical geometry on a map. Spaghetti belts work at hour two and betray you at hour twelve—forcing cleaner interfaces, train busses, and modular blueprints that feel eerily like refactoring real systems.",
    signatureMoment:
      "Watching your first synchronized railway intersection feed smelters across the whole base while alerts stay completely quiet.",
  },
  {
    id: "more:hollow-knight",
    label: "Hollow Knight",
    studio: "Team Cherry",
    year: "2017",
    genre: "Atmospheric Metroidvania",
    url: "https://www.hollowknight.com/",
    image: "/images/more/hollow-knight.jpg",
    tagline: "Hand-inked melancholy, zero hand-holding, and razor-sharp combat.",
    whyItSticks:
      "Hallownest trusts the player to get lost, listen for Cornifer humming around a corner, and stitch together an ancient kingdom from architecture and environmental clues alone. Every boss fight begins impossible and ends feeling like rhythm calligraphy.",
    signatureMoment:
      "Stepping out of forgotten crossroads into the rain-swept blue glass of the City of Tears for the first time.",
  },
];

interface ShowEntry {
  id: string;
  label: string;
  network: string;
  years: string;
  origin: string;
  image: string;
  premise: string;
  whyWatch: string;
  standoutNote: string;
}

const SHOWS: ShowEntry[] = [
  {
    id: "more:dark",
    label: "Dark",
    network: "Netflix",
    years: "2017–2020",
    origin: "Germany (Baran bo Odar & Jantje Friese)",
    image: "/images/more/dark-series.jpg",
    premise:
      "A missing child in the rain-soaked town of Winden unravels four interconnected families across 33-year cycles.",
    whyWatch:
      "Dark is the rare puzzle-box series whose ending actually satisfies every thread planted in Season 1. No cheap amnesia, no filler twists—just clockwork determinism, haunting casting across decades, and grief disguised as physics.",
    standoutNote:
      "Watch in German with subtitles; keep the Winden family tree nearby only up to Season 2.",
  },
  {
    id: "more:sex-education",
    label: "Sex Education",
    network: "Netflix",
    years: "2019–2023",
    origin: "United Kingdom (Laurie Nunn)",
    image: "/images/more/sex-education.jpg",
    premise:
      "An awkward British teenager with a therapist mother teams up with Maeve Wiley to run an underground hallway clinic at Moordale High.",
    whyWatch:
      "Beneath its pastel 80s wardrobe and fearless humor sits startling emotional maturity. Every side character gets human complexity—turning misunderstandings, loneliness, and growing pains into something tender rather than cartoonish.",
    standoutNote:
      "Eric and Otis’s friendship and Moordale’s Season 1–3 ensemble writing are at their sharpest when nobody tries to preach.",
  },
];

/* ============================================================================
   2. iOS EMOJIS MUSEUM — Dense Editorial Apple Grid
   ============================================================================ */

interface EmojiSection {
  title: string;
  emojis: Array<{ char: string; label: string }>;
}

const IOS_EMOJI_SECTIONS: EmojiSection[] = [
  {
    title: "Smileys & emotion",
    emojis: [
      { char: "😀", label: "Grinning Face" },
      { char: "😃", label: "Grinning Eyes" },
      { char: "😄", label: "Grinning Smiling" },
      { char: "😁", label: "Beaming Face" },
      { char: "😆", label: "Grinning Squinting" },
      { char: "😅", label: "Grinning Sweat" },
      { char: "😂", label: "Tears of Joy" },
      { char: "🤣", label: "ROFL" },
      { char: "🥲", label: "Smiling Tear" },
      { char: "☺️", label: "Smiling Face" },
      { char: "😊", label: "Smiling Blushing" },
      { char: "😇", label: "Halo" },
      { char: "🙂", label: "Slightly Smiling" },
      { char: "🙃", label: "Upside-Down" },
      { char: "😉", label: "Winking Face" },
      { char: "😌", label: "Relieved Face" },
      { char: "😍", label: "Heart Eyes" },
      { char: "🥰", label: "Smiling Hearts" },
      { char: "😘", label: "Blowing Kiss" },
      { char: "😗", label: "Kissing Face" },
      { char: "😙", label: "Kissing Smiling" },
      { char: "😚", label: "Kissing Closed Eyes" },
      { char: "😋", label: "Savoring Food" },
      { char: "😛", label: "Tongue Out" },
      { char: "😝", label: "Squinting Tongue" },
      { char: "😜", label: "Winking Tongue" },
      { char: "🤪", label: "Zany Face" },
      { char: "🤨", label: "Raised Eyebrow" },
      { char: "🧐", label: "Monocle" },
      { char: "🤓", label: "Nerd Face" },
      { char: "😎", label: "Sunglasses" },
      { char: "🥸", label: "Disguised Face" },
      { char: "🤩", label: "Star-Struck" },
      { char: "🥳", label: "Partying Face" },
      { char: "😏", label: "Smirking Face" },
      { char: "😒", label: "Unamused" },
      { char: "😞", label: "Disappointed" },
      { char: "😔", label: "Pensive Face" },
      { char: "😟", label: "Worried Face" },
      { char: "😕", label: "Confused" },
      { char: "🙁", label: "Slightly Frowning" },
      { char: "☹️", label: "Frowning" },
      { char: "😣", label: "Persevering" },
      { char: "😖", label: "Confounded" },
      { char: "😫", label: "Tired Face" },
      { char: "😩", label: "Weary Face" },
      { char: "🥺", label: "Pleading" },
      { char: "😢", label: "Crying Face" },
      { char: "😭", label: "Loudly Crying" },
      { char: "😤", label: "Huffing" },
      { char: "😠", label: "Angry" },
      { char: "😡", label: "Pouting Face" },
      { char: "🤬", label: "Symbols Over Mouth" },
      { char: "🤯", label: "Exploding Head" },
      { char: "😳", label: "Flushed Face" },
      { char: "🥵", label: "Hot Face" },
      { char: "🥶", label: "Cold Face" },
      { char: "😱", label: "Screaming in Fear" },
      { char: "😨", label: "Fearful" },
      { char: "😰", label: "Anxious Sweat" },
      { char: "😥", label: "Sad Relieved" },
      { char: "😓", label: "Downcast Sweat" },
      { char: "🤗", label: "Hugging" },
      { char: "🤔", label: "Thinking" },
      { char: "🤭", label: "Hand Over Mouth" },
      { char: "🤫", label: "Shushing" },
      { char: "🤥", label: "Lying Face" },
      { char: "😶", label: "Without Mouth" },
      { char: "😐", label: "Neutral" },
      { char: "😑", label: "Expressionless" },
      { char: "😬", label: "Grimacing" },
      { char: "🙄", label: "Rolling Eyes" },
      { char: "😯", label: "Hushed" },
      { char: "😦", label: "Frowning Open" },
      { char: "😧", label: "Anguished" },
      { char: "😮", label: "Open Mouth" },
      { char: "😲", label: "Astonished" },
      { char: "🥱", label: "Yawning" },
      { char: "😴", label: "Sleeping" },
      { char: "🤤", label: "Drooling" },
      { char: "😪", label: "Sleepy" },
      { char: "😵", label: "Dizzy Face" },
      { char: "🤐", label: "Zipper-Mouth" },
      { char: "🥴", label: "Woozy" },
      { char: "🤢", label: "Nauseated" },
      { char: "🤮", label: "Vomiting" },
      { char: "🤧", label: "Sneezing" },
      { char: "😷", label: "Medical Mask" },
      { char: "🤒", label: "Thermometer" },
      { char: "🤕", label: "Head-Bandage" },
      { char: "🤑", label: "Money-Mouth" },
      { char: "🤠", label: "Cowboy Hat" },
      { char: "😈", label: "Smiling Devil" },
      { char: "👿", label: "Angry Devil" },
      { char: "👻", label: "Ghost" },
      { char: "💀", label: "Skull" },
      { char: "👽", label: "Alien" },
      { char: "👾", label: "Alien Monster" },
      { char: "🤖", label: "Robot" },
      { char: "🎃", label: "Jack-O-Lantern" },
      { char: "🫠", label: "Melting Face" },
      { char: "🫡", label: "Saluting Face" },
      { char: "🫣", label: "Peeking Eye" },
      { char: "🥹", label: "Holding Back Tears" },
      { char: "🫥", label: "Dotted Line Face" },
    ],
  },
  {
    title: "Hearts & love",
    emojis: [
      { char: "❤️", label: "Red Heart" },
      { char: "🧡", label: "Orange Heart" },
      { char: "💛", label: "Yellow Heart" },
      { char: "💚", label: "Green Heart" },
      { char: "💙", label: "Blue Heart" },
      { char: "💜", label: "Purple Heart" },
      { char: "🤎", label: "Brown Heart" },
      { char: "🖤", label: "Black Heart" },
      { char: "🤍", label: "White Heart" },
      { char: "💔", label: "Broken Heart" },
      { char: "❣️", label: "Heart Exclamation" },
      { char: "💕", label: "Two Hearts" },
      { char: "💞", label: "Revolving Hearts" },
      { char: "💓", label: "Beating Heart" },
      { char: "💗", label: "Growing Heart" },
      { char: "💖", label: "Sparkling Heart" },
      { char: "💘", label: "Heart with Arrow" },
      { char: "💝", label: "Heart with Ribbon" },
      { char: "💟", label: "Heart Decoration" },
      { char: "💌", label: "Love Letter" },
      { char: "💋", label: "Kiss Mark" },
      { char: "🫶", label: "Heart Hands" },
    ],
  },
  {
    title: "People & gestures",
    emojis: [
      { char: "👋", label: "Waving Hand" },
      { char: "🤚", label: "Raised Back" },
      { char: "🖐️", label: "Splayed Fingers" },
      { char: "✋", label: "Raised Hand" },
      { char: "🖖", label: "Vulcan Salute" },
      { char: "👌", label: "OK Hand" },
      { char: "🤌", label: "Pinched Fingers" },
      { char: "🤏", label: "Pinching Hand" },
      { char: "✌️", label: "Victory Hand" },
      { char: "🤞", label: "Crossed Fingers" },
      { char: "🤟", label: "Love-You Gesture" },
      { char: "🤘", label: "Sign of Horns" },
      { char: "🤙", label: "Call Me Hand" },
      { char: "👈", label: "Pointing Left" },
      { char: "👉", label: "Pointing Right" },
      { char: "👆", label: "Pointing Up" },
      { char: "👇", label: "Pointing Down" },
      { char: "☝️", label: "Index Pointing Up" },
      { char: "👍", label: "Thumbs Up" },
      { char: "👎", label: "Thumbs Down" },
      { char: "✊", label: "Raised Fist" },
      { char: "👊", label: "Oncoming Fist" },
      { char: "🤛", label: "Left Fist" },
      { char: "🤜", label: "Right Fist" },
      { char: "👏", label: "Clapping Hands" },
      { char: "🙌", label: "Raising Hands" },
      { char: "👐", label: "Open Hands" },
      { char: "🤲", label: "Palms Up" },
      { char: "🤝", label: "Handshake" },
      { char: "🙏", label: "Folded Hands" },
      { char: "✍️", label: "Writing Hand" },
      { char: "💪", label: "Flexed Biceps" },
      { char: "🦾", label: "Mechanical Arm" },
      { char: "🧠", label: "Brain" },
      { char: "👀", label: "Eyes" },
      { char: "👁️", label: "Eye" },
    ],
  },
  {
    title: "Animals & nature",
    emojis: [
      { char: "🦋", label: "Butterfly" },
      { char: "🦉", label: "Owl" },
      { char: "🦅", label: "Eagle" },
      { char: "🦢", label: "Swan" },
      { char: "🦆", label: "Duck" },
      { char: "🦀", label: "Crab" },
      { char: "🐙", label: "Octopus" },
      { char: "🐝", label: "Honeybee" },
      { char: "🐞", label: "Lady Beetle" },
      { char: "🐢", label: "Turtle" },
      { char: "🐉", label: "Dragon" },
      { char: "🦊", label: "Fox" },
      { char: "🐺", label: "Wolf" },
      { char: "🦁", label: "Lion" },
      { char: "🐘", label: "Elephant" },
      { char: "🌿", label: "Herb" },
      { char: "🌱", label: "Seedling" },
      { char: "🌲", label: "Evergreen Tree" },
      { char: "🍂", label: "Fallen Leaf" },
      { char: "🍁", label: "Maple Leaf" },
      { char: "🌺", label: "Hibiscus" },
      { char: "🌻", label: "Sunflower" },
      { char: "🌊", label: "Water Wave" },
      { char: "🌒", label: "Waxing Crescent" },
      { char: "☀️", label: "Sun" },
      { char: "⛅", label: "Sun Behind Cloud" },
      { char: "🌈", label: "Rainbow" },
      { char: "⚡", label: "High Voltage" },
      { char: "❄️", label: "Snowflake" },
      { char: "🔥", label: "Fire" },
      { char: "✨", label: "Sparkles" },
      { char: "🪐", label: "Ringed Planet" },
      { char: "🌌", label: "Milky Way" },
      { char: "☄️", label: "Comet" },
    ],
  },
  {
    title: "Food & drink",
    emojis: [
      { char: "☕", label: "Hot Beverage" },
      { char: "🍵", label: "Teacup Without Handle" },
      { char: "🫖", label: "Teapot" },
      { char: "🥐", label: "Croissant" },
      { char: "🍞", label: "Bread" },
      { char: "🍋", label: "Lemon" },
      { char: "🍊", label: "Tangerine" },
      { char: "🍎", label: "Red Apple" },
      { char: "🍇", label: "Grapes" },
      { char: "🍓", label: "Strawberry" },
      { char: "🥭", label: "Mango" },
      { char: "🍕", label: "Pizza" },
      { char: "🍜", label: "Steaming Bowl" },
      { char: "🍛", label: "Curry Rice" },
      { char: "🍣", label: "Sushi" },
      { char: "🥟", label: "Dumpling" },
      { char: "🍪", label: "Cookie" },
      { char: "🍫", label: "Chocolate Bar" },
      { char: "🥃", label: "Tumbler Glass" },
      { char: "🍾", label: "Bottle with Popping Cork" },
    ],
  },
  {
    title: "Objects, code & symbols",
    emojis: [
      { char: "💻", label: "Laptop" },
      { char: "🖥️", label: "Desktop Computer" },
      { char: "⌨️", label: "Keyboard" },
      { char: "🕹️", label: "Joystick" },
      { char: "⚙️", label: "Gear" },
      { char: "🔧", label: "Wrench" },
      { char: "🔨", label: "Hammer" },
      { char: "🧰", label: "Toolbox" },
      { char: "🔬", label: "Microscope" },
      { char: "🔭", label: "Telescope" },
      { char: "🧪", label: "Test Tube" },
      { char: "🧬", label: "DNA" },
      { char: "📡", label: "Satellite Dish" },
      { char: "🚀", label: "Rocket" },
      { char: "🛰️", label: "Satellite" },
      { char: "🧭", label: "Compass" },
      { char: "📐", label: "Triangular Ruler" },
      { char: "📏", label: "Straight Ruler" },
      { char: "📚", label: "Books" },
      { char: "📖", label: "Open Book" },
      { char: "📜", label: "Scroll" },
      { char: "🖋️", label: "Fountain Pen" },
      { char: "🎨", label: "Artist Palette" },
      { char: "🖼️", label: "Framed Picture" },
      { char: "🎬", label: "Clapper Board" },
      { char: "🎙️", label: "Studio Microphone" },
      { char: "🎧", label: "Headphone" },
      { char: "🎻", label: "Violin" },
      { char: "♟️", label: "Chess Pawn" },
      { char: "🏏", label: "Cricket Game" },
      { char: "🏎️", label: "Racing Car" },
      { char: "⏳", label: "Hourglass" },
      { char: "🕰️", label: "Mantelpiece Clock" },
      { char: "🕯️", label: "Candle" },
      { char: "💡", label: "Light Bulb" },
      { char: "🔑", label: "Key" },
      { char: "🔐", label: "Locked with Key" },
      { char: "🪄", label: "Magic Wand" },
      { char: "🫧", label: "Bubbles" },
      { char: "💯", label: "Hundred Points" },
    ],
  },
];

/* ============================================================================
   3. SLACK EMOJIS, EMOTICONS & FAVORITE GIFS
   ============================================================================ */

const SLACK_EMOJIS = [
  { code: ":shipit:", badge: "🐿️", title: "Ship It", palette: "bg-emerald-50 border-emerald-200 text-emerald-900", note: "Final sign-off after QA passes on mobile & desktop." },
  { code: ":lgtm:", badge: "✅", title: "Looks Good To Merge", palette: "bg-sky-50 border-sky-200 text-sky-900", note: "Zero redundant state, crystal-clear naming." },
  { code: ":ferris-fast:", badge: "🦀", title: "Rust Rewritten", palette: "bg-orange-50 border-orange-200 text-orange-950", note: "Dropped memory footprint by 10x without breaking contracts." },
  { code: ":this-is-fine:", badge: "🔥☕", title: "Prod Incident Calm", palette: "bg-amber-50 border-amber-200 text-amber-950", note: "Staying composed while logs scroll at 400 lines/sec." },
  { code: ":chef-kiss:", badge: "🤌✨", title: "Typography Nailed", palette: "bg-stone-100 border-stone-300 text-stone-900", note: "Optical alignment, letter spacing, and paper warmth clicked." },
  { code: ":brain-expand:", badge: "🧠⚡", title: "First Principles Unlock", palette: "bg-violet-50 border-violet-200 text-violet-950", note: "Replacing five hacks with one crisp invariant." },
  { code: ":party-blob:", badge: "🪩🟢", title: "Milestone Deployed", palette: "bg-lime-50 border-lime-200 text-lime-950", note: "Zero console errors, zero horizontal overflow." },
  { code: ":eyes-inspect:", badge: "👀🔍", title: "Deep Audit Mode", palette: "bg-yellow-50 border-yellow-200 text-yellow-950", note: "Checking edge cases everyone else skipped." },
  { code: ":rubber-duck:", badge: "🦆💭", title: "Rubber Duck Assist", palette: "bg-amber-50 border-amber-200 text-amber-900", note: "Bug solved halfway through explaining it clearly." },
  { code: ":plus-one:", badge: "👍🏽", title: "Strong Agree", palette: "bg-neutral-100 border-neutral-300 text-neutral-900", note: "Direct alignment without unnecessary meetings." },
  { code: ":yagni:", badge: "✂️🚫", title: "Cut The Bloat", palette: "bg-rose-50 border-rose-200 text-rose-950", note: "Simplicity won over speculative abstraction." },
  { code: ":midnight-oil:", badge: "🕯️⌨️", title: "Night Build", palette: "bg-indigo-50 border-indigo-200 text-indigo-950", note: "Silent hours when real craft happens." },
];

const EMOTICON_GROUPS = [
  {
    group: "Calm, Shrug & Dry Wit",
    items: [
      { text: "¯\\_(ツ)_/¯", name: "Classic Shrug", meaning: "Works on my machine; let us verify cleanly." },
      { text: "(¬_¬ )", name: "Side-Eye", meaning: "Suspecting an unverified claim." },
      { text: "(•_•) ( •_•)>⌐■-■ (⌐■_■)", name: "Deal With It", meaning: "Fixing a stubborn WebGL bug in three lines." },
      { text: "(￣▽￣)ゞ", name: "Crisp Salute", meaning: "On it right away." },
      { text: "(´-ω-`)", name: "Quiet Focus", meaning: "Long deep-work afternoon." },
      { text: "( •́ _ •̀ )", name: "Mild Concern", meaning: "Seeing a layout shift on 390px viewport." },
    ],
  },
  {
    group: "Joy, Relief & Momentum",
    items: [
      { text: "\\(^ヮ^)/", name: "Build Green", meaning: "TypeScript + ESLint + Next build clean." },
      { text: "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧", name: "Sparkle Ship", meaning: "Publishing polished visual craft." },
      { text: "٩(ˊᗜˋ*)و", name: "Pure Determination", meaning: "Inat mode unlocked." },
      { text: "(づ｡◕‿‿◕｡)づ", name: "Warm Hug", meaning: "Gratitude for thoughtful feedback." },
      { text: "(⁎˃ᴗ˂⁎)", name: "Delighted", meaning: "Finding a 4K open-access NGA scan." },
      { text: "(b ᵔ▽ᵔ)b", name: "Double Thumbs Up", meaning: "Clean design approval." },
    ],
  },
  {
    group: "Late-Night Debugging & Classics",
    items: [
      { text: "(╯°□°）╯︵ ┻━┻", name: "Table Flip", meaning: "CSS sticky inside overflow:hidden." },
      { text: "┬─┬ノ( º _ ºノ)", name: "Table Set Back", meaning: "Calmly switching to position diagnostics." },
      { text: "ಠ_ಠ", name: "Look of Disapproval", meaning: "Duplicate state bugs." },
      { text: "(ง •̀_•́)ง", name: "Locked In", meaning: "Zero shortcuts until fixed." },
      { text: "<(￣︶￣)>", name: "Quiet Pride", meaning: "Simplifying 200 lines down to 35." },
      { text: ":-)", name: "Original 1982 Smile", meaning: "Scott Fahlman’s CMU bulletin board original." },
    ],
  },
];

interface GifEntry {
  id: string;
  title: string;
  src: string;
  subtitle: string;
  tag: string;
}

const FAVORITE_GIFS: GifEntry[] = [
  {
    id: "tesseract",
    title: "Rotating 4D Tesseract",
    src: "/images/more/gifs/tesseract.gif",
    subtitle: "Stereographic projection of a hypercube turning quietly through four spatial axes.",
    tag: "4D Geometry",
  },
  {
    id: "pendulum-wave",
    title: "Coupled Pendulum Wave",
    src: "/images/more/gifs/pendulum-wave.gif",
    subtitle: "Uncoupled lengths falling out of sync into chaos, then snapping back into order.",
    tag: "Physics",
  },
  {
    id: "newton-cradle",
    title: "Conservation of Momentum",
    src: "/images/more/gifs/newton-cradle.gif",
    subtitle: "Cause, impact, and clean transfer across five steel spheres.",
    tag: "Mechanics",
  },
  {
    id: "conway-glider",
    title: "Conway’s Game of Life — Glider",
    src: "/images/more/gifs/conway-glider.gif",
    subtitle: "Five cells obeying local rules that somehow travel diagonally forever.",
    tag: "Automata",
  },
  {
    id: "lissajous-orbit",
    title: "Lissajous Phase Orbit",
    src: "/images/more/gifs/lissajous-orbit.gif",
    subtitle: "Harmonic frequency ratios woven as ink linework on warm parchment.",
    tag: "Harmonics",
  },
  {
    id: "radar-sonar",
    title: "Observatory Radar Sweep",
    src: "/images/more/gifs/radar-sonar.gif",
    subtitle: "Telemetry ping scanning outward in silent concentric rings.",
    tag: "Telemetry",
  },
];

/* ============================================================================
   4. MOVIE NIGHTS — 4 Selected Films Directly From User's Movies Shelf
   ============================================================================ */

const MOVIE_NIGHT_PICKS = [
  {
    title: "The Shawshank Redemption",
    director: "Frank Darabont",
    year: 1994,
    runtime: "142 min",
    slot: "Opening Feature · Resilience & Quiet Time",
    poster: "/images/movies/shawshank.jpg",
    note: "Andy Dufresne’s twenty-year rock-hammer patience feels like the purest allegory for long-horizon work—chipping away without spectacle until an entire wall gives way.",
  },
  {
    title: "Inception",
    director: "Christopher Nolan",
    year: 2010,
    runtime: "148 min",
    slot: "Second Screening · Architecture of Thought",
    poster: "/images/movies/inception.jpg",
    note: "Nested dreams built like distributed systems with shared clocks and strict fallback triggers. Even after ten rewatches, the rotating hallway and Hans Zimmer’s brass never lose weight.",
  },
  {
    title: "Good Will Hunting",
    director: "Gus Van Sant",
    year: 1997,
    runtime: "126 min",
    slot: "Late-Night Quiet · Vulnerability Over Armor",
    poster: "/images/movies/good-will-hunting.jpg",
    note: "Raw intelligence as a shield to avoid ever being truly seen. The park-bench monologue still cuts straight through intellectual arrogance.",
  },
  {
    title: "Arrival",
    director: "Denis Villeneuve",
    year: 2016,
    runtime: "116 min",
    slot: "Closing Feature · Language & Memory",
    poster: "/images/movies/arrival.jpg",
    note: "Most sci-fi treats first contact like warfare; Arrival treats it like patient translation—asking what you would still choose if you already knew how it ends.",
  },
];

/* ============================================================================
   5. SITEMAP — Monospace Architecture Tree
   ============================================================================ */

interface TreeLeaf {
  label: string;
  note: string;
  spaceId?: string;
  chapterId?: string;
  href?: string;
}

interface TreeSection {
  heading: string;
  groups: Array<{
    parent?: { label: string; note: string; spaceId?: string };
    children: TreeLeaf[];
  }>;
}

const SITEMAP_SECTIONS: TreeSection[] = [
  {
    heading: "Entry points",
    groups: [
      {
        children: [
          { label: "app/layout.tsx", note: "(root shell, metadata, typography CSS variables)" },
          { label: "app/page.tsx", note: "(dual-mode switcher: Mode 1 dark workspace / Mode 2 journal)", spaceId: "home" },
          { label: "app/globals.css", note: "(paper shaders, Mode 2 typography & motion utilities)" },
          { label: "app/music/page.tsx", note: "(standalone music & Spotify/track shelf)" },
        ],
      },
    ],
  },
  {
    heading: "Core Mode 2 Components",
    groups: [
      {
        parent: {
          label: "components/scene-studio.tsx",
          note: "(main hub: left icon dock, right inspector, WebGL shader paper canvas)",
          spaceId: "home",
        },
        children: [],
      },
      {
        parent: {
          label: "writing & public notes",
          note: "(long-form essays, PG reading index, public stream)",
        },
        children: [
          { label: "Writing", note: "(ten personal essays with per-topic color palette)", spaceId: "writing" },
          { label: "PG Essays", note: "(annotated Paul Graham archive index)", spaceId: "pg-essays" },
          { label: "Public Thinking", note: "(short dispatches & published notes)", spaceId: "public-thinking" },
        ],
      },
      {
        parent: {
          label: "study & curation",
          note: "(research notes, fine art archive & podcasts)",
        },
        children: [
          { label: "Study of the World", note: "(The Mind & the Heart, Theories, Empires, History, Philosophy, AI)", spaceId: "study" },
          { label: "Art Gallery", note: "(high-res National Gallery & Google Arts museum plates)", spaceId: "art" },
          { label: "Podcasts", note: "(42+ episodes from WTF, Figuring Out, Huberman, DOAC, Lex)", spaceId: "podcasts" },
        ],
      },
      {
        parent: {
          label: "explorations & playground tools",
          note: "(interactive optical shaders, builders, typographic & toy instruments)",
        },
        children: [
          { label: "Shader & Paper Lab", note: "(live WebGL2 fragment shader & parchment filter studio)", spaceId: "explorations:shader-lab" },
          { label: "Agent Builders", note: "(profiles of engineers building AI coding & agent tooling)", spaceId: "explorations:agent-builders" },
          { label: "Desktop Wallpapers", note: "(curated museum desktop backgrounds)", spaceId: "explorations:wallpapers" },
          { label: "Typeface Specimen", note: "(custom handwritten glyphs & spacing viewer)", spaceId: "explorations:typeface" },
          { label: "Quotes Wall", note: "(collected lines & field axioms)", spaceId: "explorations:quotes" },
          { label: "MS Paint", note: "(nostalgic canvas pixel & brush studio)", spaceId: "explorations:ms-paint" },
          { label: "Attention Visualizer", note: "(interactive transformer self-attention arc inspector)", spaceId: "tools:attention-visualizer" },
          { label: "X Card Preview", note: "(live X avatar sync, fold checker & OG card tester)", spaceId: "tools:x-preview" },
          { label: "LLM Token & Cost Lab", note: "(live token chunks, context gauge & API cost compare)", spaceId: "tools:token-cost-lab" },
          { label: "Color & Contrast Studio", note: "(image palette extraction & WCAG AA/AAA checker)", spaceId: "tools:color-contrast" },
          { label: "Markdown & Thread Formatter", note: "(typography cleanup, .md export & X thread splitter)", spaceId: "tools:markdown-thread" },
          { label: "Reading Stack", note: "(moved to Everything else · book spines & verdicts)", spaceId: "more:reading-stack" },
          { label: "Scent Catalog", note: "(moved to Everything else · fragrance archive)", spaceId: "more:scent-catalog" },
          { label: "RCB Copium Meter", note: "(moved to Everything else · net-run-rate optimism dial)", spaceId: "more:rcb-copium" },
        ],
      },
      {
        parent: {
          label: "shape of minds (interactive butterfly atlas)",
          note: "(dimensional cluster graph, traits, markdown specs & field essays)",
        },
        children: [
          { label: "Shape of Minds", note: "(interactive force-directed butterfly graph)", spaceId: "playground:shape-of-minds" },
          { label: "Shape of Minds Highlights", note: "(paired butterfly traits & comparative breakdowns)", spaceId: "playground:highlights" },
          { label: "shape-of-minds-design.md", note: "(architecture, cluster geometry & visual grammar)", spaceId: "playground:design-md" },
          { label: "shape-of-minds-data.md", note: "(full structured dataset across thinkers & dimensions)", spaceId: "playground:data-md" },
          { label: "Imagination Engineering", note: "(SATARK Rust backend, Apollo & bottleneck essays)", spaceId: "playground:imagination" },
        ],
      },
      {
        parent: {
          label: "everything else",
          note: "(games, web series, visual museums, movie nights & meta)",
        },
        children: [
          { label: "Portal 2", note: "(thinkwithportals.com)", href: "https://www.thinkwithportals.com/" },
          { label: "Factorio", note: "(factorio.com)", href: "https://www.factorio.com/" },
          { label: "Hollow Knight", note: "(hollowknight.com)", href: "https://www.hollowknight.com/" },
          { label: "Dark", note: "(Winden 33-year cycles & clockwork mysteries)", spaceId: "more:dark" },
          { label: "Sex Education", note: "(Moordale character comedy & emotional warmth)", spaceId: "more:sex-education" },
          { label: "Slack emojis", note: "(custom workspace reaction shelf)", spaceId: "more:slack-emojis" },
          { label: "Emoticons", note: "(kaomoji & classic ASCII expressions)", spaceId: "more:emoticons" },
          { label: "iOS emojis", note: "(full categorized Apple emoji reference wall)", spaceId: "more:ios-emojis" },
          { label: "Favorite GIFs", note: "(tesseract, pendulums, cellular automata & orbits)", spaceId: "more:favorite-gifs" },
          { label: "Movie nights", note: "(Shawshank, Inception, Good Will Hunting, Arrival)", spaceId: "more:movie-nights" },
          { label: "Photography", note: "(empty canvas)", spaceId: "more:photography" },
          { label: "Sitemap", note: "(this monospace architecture tree)", spaceId: "more:sitemap" },
        ],
      },
    ],
  },
  {
    heading: `Home chapters (${PERSONAL_HEADINGS.length})`,
    groups: [
      {
        children: PERSONAL_HEADINGS.map((h, i) => ({
          label: `${String(i + 1).padStart(2, "0")}. ${h.label}`,
          note: "(scrolls to Home section)",
          chapterId: h.id,
        })),
      },
    ],
  },
];

/* ============================================================================
   SHARED UI HELPERS & PAGE VIEWS
   ============================================================================ */

function CopyToast({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-900 shadow-sm">
      <span>Copied</span>
      <span className="font-mono font-semibold">{text}</span>
    </div>
  );
}

function GamesShowcaseView({ activeId }: { activeId: string }) {
  const game = GAMES.find((g) => g.id === activeId) ?? GAMES[0];

  return (
    <a
      href={game.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block overflow-hidden rounded-2xl border border-black/10 bg-[#faf7f0] transition hover:border-black/25"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={game.image}
          alt={game.label}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <p className="text-[11px] uppercase tracking-[0.16em] text-white/80">
            {game.studio} · {game.year} · {game.genre}
          </p>
          <h3 className="mt-0.5 text-2xl font-semibold tracking-tight">{game.label}</h3>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <p className="text-base font-medium leading-relaxed text-[#171411]">
          {game.tagline}
        </p>
        <p className="text-sm leading-relaxed text-[#453e35]">{game.whyItSticks}</p>
        <div className="rounded-xl border border-black/10 bg-white/80 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a6f61]">
            Signature Memory
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#2d2822]">
            {game.signatureMoment}
          </p>
        </div>
      </div>
    </a>
  );
}

function ShowsShowcaseView({ activeId }: { activeId: string }) {
  const show = SHOWS.find((s) => s.id === activeId) ?? SHOWS[0];

  return (
    <div className="grid grid-cols-1 gap-6 rounded-2xl border border-black/10 bg-[#faf7f0] p-5 sm:grid-cols-[220px_1fr] sm:p-6">
      <div className="overflow-hidden rounded-xl border border-black/10 bg-black/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={show.image}
          alt={show.label}
          className="h-full max-h-[340px] w-full object-cover"
        />
      </div>
      <div className="flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#7a6f61]">
              {show.network} · {show.years} · {show.origin}
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-[#171411]">
              {show.label}
            </h3>
          </div>
          <p className="text-sm font-medium leading-relaxed text-[#2d2822]">
            {show.premise}
          </p>
          <p className="text-sm leading-relaxed text-[#4f473d]">{show.whyWatch}</p>
        </div>

        <div className="rounded-xl border border-black/10 bg-white/80 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a6f61]">
            Screen Note
          </p>
          <p className="mt-1 text-sm text-[#2d2822]">{show.standoutNote}</p>
        </div>
      </div>
    </div>
  );
}

function IosEmojiMuseumView() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const visibleSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return IOS_EMOJI_SECTIONS;
    return IOS_EMOJI_SECTIONS.map((section) => ({
      ...section,
      emojis: section.emojis.filter(
        (e) => e.label.toLowerCase().includes(q) || e.char.includes(q)
      ),
    })).filter((section) => section.emojis.length > 0);
  }, [query]);

  const handleCopy = (val: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    setCopied(val);
    setTimeout(() => setCopied((prev) => (prev === val ? null : prev)), 1600);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter emojis by name..."
          className="w-full rounded-lg border border-black/15 bg-white px-3 py-1.5 text-sm text-[#171411] outline-none placeholder:text-[#8a8074] focus:border-[#171411] sm:max-w-xs"
        />
        <CopyToast text={copied} />
      </div>

      <div className="space-y-8">
        {visibleSections.map((section) => (
          <section key={section.title} className="space-y-3">
            <h2 className="text-[13px] font-medium tracking-normal text-[#3b352d]">
              {section.title}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(38px,1fr))] gap-x-1.5 gap-y-2 sm:grid-cols-[repeat(auto-fill,minmax(42px,1fr))]">
              {section.emojis.map((item) => (
                <button
                  key={`${section.title}-${item.label}`}
                  type="button"
                  title={`${item.label} — click to copy`}
                  aria-label={item.label}
                  onClick={() => handleCopy(item.char)}
                  className="grid size-9 place-items-center rounded-lg text-[26px] leading-none transition-transform duration-150 hover:scale-125 hover:bg-black/[0.04] active:scale-95 sm:size-10 sm:text-[28px]"
                >
                  {item.char}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function SlackEmojisMuseumView() {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (val: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    setCopied(val);
    setTimeout(() => setCopied((prev) => (prev === val ? null : prev)), 1800);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#4f473d]">
          Workspace reaction shorthand—click any custom reaction card to copy its shortcode.
        </p>
        <CopyToast text={copied} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {SLACK_EMOJIS.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => handleCopy(item.code)}
            className="flex flex-col items-start rounded-2xl border border-black/10 bg-[#faf7f0] p-4 text-left transition hover:border-black/25 hover:bg-white"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${item.palette}`}
              >
                <span className="text-base leading-none">{item.badge}</span>
                <span className="font-mono">{item.code}</span>
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-[#171411]">{item.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#5e5549]">{item.note}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function EmoticonsMuseumView() {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (val: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    setCopied(val);
    setTimeout(() => setCopied((prev) => (prev === val ? null : prev)), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#4f473d]">
          Pre-emoji punctuation sculpture and kaomoji. Click any face to copy it straight to clipboard.
        </p>
        <CopyToast text={copied} />
      </div>

      {EMOTICON_GROUPS.map((section) => (
        <div key={section.group} className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7a6f61]">
            {section.group}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {section.items.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => handleCopy(item.text)}
                className="flex flex-col items-start rounded-2xl border border-black/10 bg-[#faf7f0] p-4 text-left transition hover:border-black/25 hover:bg-white"
              >
                <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-base font-medium text-[#171411] shadow-xs">
                  {item.text}
                </span>
                <p className="mt-2.5 text-sm font-semibold text-[#171411]">{item.name}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5e5549]">{item.meaning}</p>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function FavoriteGifsMuseumView() {
  const [selected, setSelected] = useState<GifEntry | null>(null);

  return (
    <div className="space-y-5">
      <p className="text-sm text-[#4f473d]">
        Endlessly looping physics, cellular automata, and orbital curiosities—zero external hotlink failures.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FAVORITE_GIFS.map((gif) => (
          <button
            key={gif.id}
            type="button"
            onClick={() => setSelected(gif)}
            className="group overflow-hidden rounded-2xl border border-black/10 bg-[#faf7f0] text-left transition hover:border-black/25 hover:bg-white"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#f2ede2]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gif.src}
                alt={gif.title}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#171411]">{gif.title}</p>
                <span className="rounded-full bg-[#efe6d0] px-2.5 py-0.5 text-[11px] font-medium text-[#4a4136]">
                  {gif.tag}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5e5549]">
                {gif.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-[#faf7f0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#f2ede2] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.src}
                alt={selected.title}
                className="max-h-[65vh] w-full rounded-xl object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="text-sm font-semibold text-[#171411]">{selected.title}</p>
                <p className="text-xs text-[#5e5549]">{selected.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full bg-[#171411] px-3.5 py-1.5 text-xs font-medium text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MovieNightsView() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-[#4f473d]">
        Four essentials pulled straight from my personal movie shelf—arranged as an all-night marathon spanning resilience, layered reality, honesty, and first contact.
      </p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {MOVIE_NIGHT_PICKS.map((movie, idx) => (
          <div
            key={movie.title}
            className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-[#faf7f0]"
          >
            <div className="flex gap-4 p-4">
              <div className="h-40 w-28 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <span className="inline-block rounded-full bg-[#efe6d0] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4a4136]">
                    Feature 0{idx + 1}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-[#171411]">
                    {movie.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6a6054]">
                    {movie.director} · {movie.year} · {movie.runtime}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-[#7a6f61]">{movie.slot}</p>
              </div>
            </div>
            <div className="border-t border-black/10 bg-white/75 px-4 py-3">
              <p className="text-xs leading-relaxed text-[#3a342c]">{movie.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhotographyRollView() {
  return <div className="min-h-[240px]" aria-label="Photography gallery empty" />;
}

function SitemapTreeView() {
  const navigateLeaf = (leaf: TreeLeaf) => {
    if (leaf.spaceId) {
      setStudioSpace(leaf.spaceId);
      return;
    }
    if (leaf.chapterId) {
      setStudioSpace("home");
      window.setTimeout(() => {
        document
          .getElementById(leaf.chapterId!)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 90);
    }
  };

  return (
    <div className="space-y-9 font-mono text-[#171411]">
      <header className="space-y-1.5">
        <h1 className="text-base font-medium tracking-normal text-[#171411]">
          Sitemap
        </h1>
        <p className="text-[12.5px] leading-relaxed text-[#8a8278]">
          Full structure of this portfolio codebase. Clickable routes navigate in-app.
        </p>
      </header>

      {SITEMAP_SECTIONS.map((sec) => (
        <section key={sec.heading} className="space-y-3">
          <h2 className="border-b border-black/[0.08] pb-2 text-[12px] font-normal text-[#948b80]">
            {sec.heading}
          </h2>

          <div className="space-y-4">
            {sec.groups.map((grp, gIdx) => (
              <div key={`${sec.heading}-${gIdx}`} className="space-y-1">
                {grp.parent ? (
                  <div className="flex flex-wrap items-baseline gap-x-2 text-[12.5px] leading-6">
                    {grp.parent.spaceId ? (
                      <button
                        type="button"
                        onClick={() => setStudioSpace(grp.parent!.spaceId!)}
                        className="underline decoration-black/40 underline-offset-4 transition-colors hover:text-black hover:decoration-black"
                      >
                        {grp.parent.label}
                      </button>
                    ) : (
                      <span className="text-[#8a8278]">{grp.parent.label}</span>
                    )}
                    <span className="text-[#a09689]">{grp.parent.note}</span>
                  </div>
                ) : null}

                <div className={grp.parent && grp.children.length > 0 ? "space-y-0.5" : "space-y-0.5"}>
                  {grp.children.map((leaf) => {
                    const interactive = Boolean(leaf.spaceId || leaf.chapterId);
                    return (
                      <div
                        key={`${grp.parent?.label ?? sec.heading}-${leaf.label}`}
                        className="flex flex-wrap items-baseline gap-x-2 text-[12.5px] leading-[1.75]"
                      >
                        {grp.parent ? (
                          <span
                            aria-hidden="true"
                            className="select-none pr-0.5 text-[#c8c0b4]"
                          >
                            ├─
                          </span>
                        ) : null}

                        {leaf.href ? (
                          <a
                            href={leaf.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-left text-[#171411] underline decoration-black/45 underline-offset-4 transition-colors hover:decoration-black"
                          >
                            {leaf.label}
                          </a>
                        ) : interactive ? (
                          <button
                            type="button"
                            onClick={() => navigateLeaf(leaf)}
                            className="text-left text-[#171411] underline decoration-black/45 underline-offset-4 transition-colors hover:decoration-black"
                          >
                            {leaf.label}
                          </button>
                        ) : (
                          <span className="text-[#171411]">{leaf.label}</span>
                        )}
                        <span className="text-[#9e9589]">{leaf.note}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ============================================================================
   MAIN ROUTER FOR ALL everything-else (more:*) SPACES
   ============================================================================ */

export function EverythingElseWorkspaceView({ spaceId }: { spaceId: string }) {
  if (
    spaceId === "more:portal-2" ||
    spaceId === "more:factorio" ||
    spaceId === "more:hollow-knight"
  ) {
    return <GamesShowcaseView activeId={spaceId} />;
  }

  if (spaceId === "more:dark" || spaceId === "more:sex-education") {
    return <ShowsShowcaseView activeId={spaceId} />;
  }

  if (spaceId === "more:ios-emojis") {
    return <IosEmojiMuseumView />;
  }
  if (spaceId === "more:slack-emojis") {
    return <SlackEmojisMuseumView />;
  }
  if (spaceId === "more:emoticons") {
    return <EmoticonsMuseumView />;
  }
  if (spaceId === "more:favorite-gifs") {
    return <FavoriteGifsMuseumView />;
  }
  if (spaceId === "more:movie-nights") {
    return <MovieNightsView />;
  }
  if (spaceId === "more:photography") {
    return <PhotographyRollView />;
  }
  if (spaceId === "more:sitemap") {
    return <SitemapTreeView />;
  }

  return null;
}
