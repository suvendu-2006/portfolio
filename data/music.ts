/* ============================================================
   CURATED MUSIC CONFIG — single editable source of truth.
   Live Spotify now-playing, recent tracklist, and "The Regulars"
   are fetched automatically from /api/music.
   Add your personal playlist ID, favorite videos, or concerts below
   whenever you'd like — empty arrays stay cleanly hidden or show
   an honest placeholder until filled.
   ============================================================ */

export interface CuratedVideo {
  title: string;
  artist: string;
  youtubeId: string; // e.g. "YPlR8gyVtWs"
  note: string;
  caption?: string;
}

export interface ConcertItem {
  name: string;
  note?: string;
}

export const musicConfig = {
  /** Heading & intro for the /music hero */
  eyebrow: "What's on while I build things",
  title: "On repeat",
  titleAccent: "after hours",
  blurb:
    "Live straight from Spotify — what's playing right now, the last session in order, who keeps turning up, and a shared board where you can drop a track I should hear.",

  /** Optional: paste your Spotify playlist ID to enable the full playlist dock
      e.g. from https://open.spotify.com/playlist/<ID> */
  playlistId: null as string | null,
  playlistLabel: "Open Spotify",

  /** Optional: pin specific artist names for "My Line-Up".
      When empty, the page automatically features the top artists from your real Spotify plays. */
  lineupOverride: [] as string[],

  /** Optional: featured music videos (rendered with clean inline YouTube embeds) */
  videos: [] as CuratedVideo[],

  /** Optional: live concerts wishlist */
  concerts: {
    been: [] as ConcertItem[],
    next: [] as ConcertItem[],
  },
} as const;
