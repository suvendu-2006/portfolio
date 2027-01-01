"use client";

import { getLunarZodiac } from "@/data/festivals";

export type CinemaStage = "enter" | "action" | "hold" | "reveal";

/**
 * Gold paper-cut zodiac medallion rendered across the center seam.
 * Uses a detailed custom Goat silhouette for 2027 (and crisp calligraphic
 * medallion with animal hanzi for every other zodiac year).
 */
function ZodiacPaperCut({ year }: { year: number }) {
  const zodiac = getLunarZodiac(year);
  const isGoat = zodiac.name === "Goat";

  return (
    <svg
      viewBox="0 0 220 220"
      className="h-full w-full overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lny-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="48%" stopColor="#E4B858" />
          <stop offset="100%" stopColor="#B88224" />
        </linearGradient>
      </defs>

      {/* Outer scalloped lattice paper-cut ring */}
      <circle
        cx="110"
        cy="110"
        r="102"
        stroke="url(#lny-gold)"
        strokeWidth="2.4"
      />
      <circle
        cx="110"
        cy="110"
        r="93"
        stroke="url(#lny-gold)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <circle
        cx="110"
        cy="110"
        r="86"
        stroke="url(#lny-gold)"
        strokeWidth="1.6"
        opacity="0.9"
      />

      {/* Four cardinal diamond cloud flourishes */}
      {[0, 90, 180, 270].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 110 110)`}>
          <path
            d="M110 6 L116 14 L110 22 L104 14 Z"
            fill="url(#lny-gold)"
          />
          <circle cx="96" cy="14" r="1.8" fill="url(#lny-gold)" />
          <circle cx="124" cy="14" r="1.8" fill="url(#lny-gold)" />
        </g>
      ))}

      {/* Subtle inner backing disk so gold paper-cut pops cleanly off the seam */}
      <circle cx="110" cy="110" r="82" fill="#460B0B" />
      <circle
        cx="110"
        cy="110"
        r="78"
        stroke="url(#lny-gold)"
        strokeWidth="0.9"
        opacity="0.65"
      />

      {isGoat ? (
        /* Graceful traditional paper-cut Goat silhouette (2027) */
        <g fill="url(#lny-gold)">
          {/* Sweeping ribbed curved horns */}
          <path d="M98 76 C94 56, 78 44, 62 49 C56 51, 56 56, 62 56 C74 55, 86 63, 91 78 Z" />
          <path d="M114 73 C112 52, 96 38, 79 42 C74 43, 74 48, 80 48 C93 48, 103 57, 107 74 Z" />
          {/* Head, profile snout, beard & upright ear */}
          <path d="M96 76 C106 72, 118 75, 122 86 L119 95 L126 105 C128 109, 125 113, 120 112 L111 108 C110 116, 104 121, 98 119 C99 112, 97 107, 94 103 C84 106, 76 113, 72 124 L64 124 C63 111, 70 97, 81 89 L70 84 C65 81, 67 74, 74 75 L96 76 Z" />
          {/* Sculpted leaping body, woolly tail & legs */}
          <path d="M88 94 C104 94, 118 104, 134 106 C148 108, 158 100, 162 88 C166 93, 166 102, 160 111 C156 117, 156 126, 161 138 L166 156 L158 159 L150 140 C146 132, 141 129, 134 129 L126 146 L119 162 L112 159 L116 141 L119 130 C108 131, 96 130, 86 126 L80 143 L73 160 L66 157 L71 139 L74 122 C79 110, 83 101, 88 94 Z" />
          {/* Delicate paper-cut inner floral cutout on flank */}
          <circle cx="131" cy="116" r="4.2" fill="#460B0B" />
          <path
            d="M116 116 Q122 108 128 115 Q122 122 116 116 Z"
            fill="#460B0B"
          />
          <circle cx="102" cy="114" r="2.8" fill="#460B0B" />
          {/* Eye dot */}
          <circle cx="110" cy="86" r="1.9" fill="#460B0B" />
        </g>
      ) : (
        /* Calligraphic zodiac crest for every other year (2028-2035+) */
        <text
          x="110"
          y="130"
          textAnchor="middle"
          fill="url(#lny-gold)"
          fontSize="82"
          fontFamily='"Songti SC", "STSong", Georgia, serif'
          fontWeight="400"
        >
          {zodiac.hanzi}
        </text>
      )}
    </svg>
  );
}

/** Minimal silk palace lantern that gently warms up when lit */
function PalaceLantern({
  side,
  lit,
}: {
  side: "left" | "right";
  lit: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        transition: "opacity 1000ms cubic-bezier(0.22, 1, 0.36, 1), transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`pointer-events-none relative flex flex-col items-center ${
        lit ? "opacity-100 translate-y-0" : "opacity-55 -translate-y-1"
      } ${side === "left" ? "origin-top" : "origin-top"}`}
    >
      {/* Hanging silk cord */}
      <div className="h-10 w-[1.5px] bg-[#C99B3E]/70 sm:h-14" />
      {/* Warm volumetric glow halo when lit */}
      <div
        style={{
          transition: "opacity 1100ms cubic-bezier(0.22, 1, 0.36, 1), transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`absolute top-12 size-36 rounded-full bg-[radial-gradient(circle,rgba(255,196,92,0.52)_0%,rgba(218,108,42,0.18)_45%,transparent_72%)] sm:top-16 sm:size-44 ${
          lit ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
      />
      {/* Brass top cap */}
      <div className="relative z-10 h-2 w-8 rounded-t-sm bg-gradient-to-b from-[#F0C86B] to-[#9E6E1B]" />
      {/* Oval crimson silk lantern body */}
      <div
        className="relative z-10 h-14 w-11 rounded-[46%] border border-[#D4A243]/50 sm:h-[68px] sm:w-[54px]"
        style={{
          background: lit
            ? "radial-gradient(circle at 50% 48%, #FFD889 0%, #D94E2B 44%, #7A1111 100%)"
            : "radial-gradient(circle at 50% 48%, #5D1111 0%, #3A0707 100%)",
          boxShadow: lit ? "0 0 28px rgba(255,176,72,0.5)" : "none",
          transition: "background 900ms ease, box-shadow 1000ms ease",
        }}
      >
        {/* Subtle vertical bamboo ribs */}
        <div className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-[#4A0909]/35" />
        <div className="absolute inset-y-2 left-[28%] w-px bg-[#4A0909]/25" />
        <div className="absolute inset-y-2 right-[28%] w-px bg-[#4A0909]/25" />
      </div>
      {/* Brass bottom cap & tassel */}
      <div className="relative z-10 h-2 w-7 rounded-b-sm bg-gradient-to-b from-[#9E6E1B] to-[#E5B85A]" />
      <div className="relative z-10 h-7 w-[2px] bg-gradient-to-b from-[#E5B85A] to-[#9E6E1B]/40" />
    </div>
  );
}

/** Ornate circular gold door knocker mounted symmetrically on each door */
function DoorKnocker({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute top-[42%] -translate-y-1/2 ${
        side === "left" ? "right-24 sm:right-40" : "left-24 sm:left-40"
      }`}
    >
      <div className="relative flex size-10 items-center justify-center rounded-full border-2 border-[#D9AA4A]/85 bg-[radial-gradient(circle_at_35%_30%,#F2CB70,#9A6A18_70%,#4D3206)] shadow-[0_6px_14px_rgba(0,0,0,0.45)] sm:size-12">
        <div className="size-3 rounded-full bg-[#3D0808]/70 ring-1 ring-[#F4D078]/60" />
        <div className="absolute top-[58%] size-7 rounded-full border-[3px] border-[#E7BC5E] shadow-[0_4px_10px_rgba(0,0,0,0.5)] sm:size-8" />
      </div>
    </div>
  );
}

export function LunarNewYearIntro({
  stage,
  year,
  eyebrow,
  title,
}: {
  stage: CinemaStage;
  year: number;
  eyebrow: string;
  title: string;
}) {
  const lanternsLit = stage === "action" || stage === "hold" || stage === "reveal";
  const unfolded = stage === "action" || stage === "hold" || stage === "reveal";
  const showText = stage === "action" || stage === "hold";
  const doorsOpen = stage === "reveal";

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{ perspective: "1400px" }}
    >
      {/* Subtle dark threshold shadow that clears as the doors swing open */}
      <div
        aria-hidden="true"
        style={{ transition: "opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        className={`pointer-events-none absolute inset-0 bg-[#140404]/55 ${
          doorsOpen ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* LEFT 3D LACQUER-RED DOOR */}
      <div
        style={{
          transformOrigin: "left center",
          transform: doorsOpen ? "rotateY(-102deg)" : "rotateY(0deg)",
          transition: "transform 1050ms cubic-bezier(0.76, 0, 0.24, 1)",
          background:
            "linear-gradient(110deg, #320606 0%, #580F0F 48%, #470A0A 100%)",
          boxShadow: "inset -10px 0 28px rgba(0,0,0,0.45)",
        }}
        className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-[#C99B3E]/45 will-change-transform"
      >
        {/* Recessed classical palace panel frame */}
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-sm border border-[#C99B3E]/[0.28] sm:inset-10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-7 rounded-sm border border-[#C99B3E]/[0.14] sm:inset-14"
        />
        {/* Antique brass studs framing the top & bottom of the seam (clear of medallion) */}
        <div
          aria-hidden="true"
          className="absolute right-3 top-[12%] z-10 hidden flex-col gap-7 sm:flex"
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              className="size-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#F2CB70,#8A5B14)] shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="absolute bottom-[12%] right-3 z-10 hidden flex-col gap-7 sm:flex"
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              className="size-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#F2CB70,#8A5B14)] shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            />
          ))}
        </div>

        {/* Left Lantern */}
        <div className="absolute right-10 top-0 sm:right-28">
          <PalaceLantern side="left" lit={lanternsLit} />
        </div>

        {/* Left Gold Knocker */}
        <DoorKnocker side="left" />

        {/* Left Half of the Gold Paper-Cut Medallion (rides door cleanly when opening!) */}
        <div
          className="pointer-events-none absolute right-0 top-[42%] z-20 h-[180px] w-[90px] overflow-hidden sm:h-[224px] sm:w-[112px]"
          style={{
            transformOrigin: "right center",
            transform: `translateY(-50%) scaleX(${unfolded ? 1 : 0})`,
            opacity: unfolded ? 1 : 0,
            transition:
              "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease",
          }}
        >
          <div className="absolute right-[-90px] top-0 h-[180px] w-[180px] sm:right-[-112px] sm:h-[224px] sm:w-[224px]">
            <ZodiacPaperCut year={year} />
          </div>
        </div>
      </div>

      {/* RIGHT 3D LACQUER-RED DOOR */}
      <div
        style={{
          transformOrigin: "right center",
          transform: doorsOpen ? "rotateY(102deg)" : "rotateY(0deg)",
          transition: "transform 1050ms cubic-bezier(0.76, 0, 0.24, 1)",
          background:
            "linear-gradient(250deg, #320606 0%, #580F0F 48%, #470A0A 100%)",
          boxShadow: "inset 10px 0 28px rgba(0,0,0,0.45)",
        }}
        className="absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-[#C99B3E]/45 will-change-transform"
      >
        {/* Recessed classical palace panel frame */}
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-sm border border-[#C99B3E]/[0.28] sm:inset-10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-7 rounded-sm border border-[#C99B3E]/[0.14] sm:inset-14"
        />
        {/* Antique brass studs framing the top & bottom of the seam (clear of medallion) */}
        <div
          aria-hidden="true"
          className="absolute left-3 top-[12%] z-10 hidden flex-col gap-7 sm:flex"
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              className="size-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#F2CB70,#8A5B14)] shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="absolute bottom-[12%] left-3 z-10 hidden flex-col gap-7 sm:flex"
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              className="size-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#F2CB70,#8A5B14)] shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            />
          ))}
        </div>

        {/* Right Lantern */}
        <div className="absolute left-10 top-0 sm:left-28">
          <PalaceLantern side="right" lit={lanternsLit} />
        </div>

        {/* Right Gold Knocker */}
        <DoorKnocker side="right" />

        {/* Right Half of the Gold Paper-Cut Medallion (rides door cleanly when opening!) */}
        <div
          className="pointer-events-none absolute left-0 top-[42%] z-20 h-[180px] w-[90px] overflow-hidden sm:h-[224px] sm:w-[112px]"
          style={{
            transformOrigin: "left center",
            transform: `translateY(-50%) scaleX(${unfolded ? 1 : 0})`,
            opacity: unfolded ? 1 : 0,
            transition:
              "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease",
          }}
        >
          <div className="absolute left-[-90px] top-0 h-[180px] w-[180px] sm:left-[-112px] sm:h-[224px] sm:w-[224px]">
            <ZodiacPaperCut year={year} />
          </div>
        </div>
      </div>

      {/* Centered Editorial Greeting — fades in softly near 2.0s beneath the medallion */}
      <div
        aria-live="polite"
        style={{
          transition: "opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`pointer-events-none absolute inset-x-0 top-[68%] flex flex-col items-center px-6 text-center text-[#F8E4B0] sm:top-[69%] ${
          showText ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E6BF6A]/85 sm:text-[11px]">
          {eyebrow}
        </span>
        <span className="mt-1.5 font-journal text-[1.7rem] font-normal tracking-[-0.01em] text-[#FFF1C9] drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)] sm:text-[2.25rem]">
          {title}
        </span>
      </div>
    </div>
  );
}
