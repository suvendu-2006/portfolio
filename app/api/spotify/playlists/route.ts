import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getValidSpotifyPlayerAuth } from "@/lib/spotify-player";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export interface SpotifyPlaylistSummary {
  id: string;
  uri: string;
  name: string;
  description: string;
  art: string;
  trackCount: number | null;
  owner: string;
  isPublic: boolean;
  url: string;
  isLikedSongs?: boolean;
}

export interface SpotifyPlaylistTrack {
  id: string;
  uri: string;
  title: string;
  artist: string;
  album: string;
  art: string;
  url: string;
  durationMs: number;
}

interface RawTrackItem {
  id?: string | null;
  uri?: string;
  name?: string;
  duration_ms?: number;
  artists?: Array<{ name?: string }>;
  album?: { name?: string; images?: Array<{ url?: string }> };
  external_urls?: { spotify?: string };
}

function mapTracks(
  items: Array<{ item?: RawTrackItem | null; track?: RawTrackItem | null }>,
): SpotifyPlaylistTrack[] {
  const out: SpotifyPlaylistTrack[] = [];
  for (const row of items) {
    const t = row?.item ?? row?.track;
    if (!t || !t.name || !t.id) continue;
    out.push({
      id: t.id,
      uri: t.uri || `spotify:track:${t.id}`,
      title: t.name,
      artist: (t.artists ?? []).map((a) => a.name).filter(Boolean).join(", ") || "Unknown artist",
      album: t.album?.name ?? "",
      art: t.album?.images?.[0]?.url ?? "",
      url: t.external_urls?.spotify ?? `https://open.spotify.com/track/${t.id}`,
      durationMs: typeof t.duration_ms === "number" ? t.duration_ms : 0,
    });
  }
  return out;
}

export async function GET(req: NextRequest) {
  const isAdmin = isAdminRequest(req);
  const auth = await getValidSpotifyPlayerAuth();
  if (!auth) {
    return NextResponse.json(
      { ok: true, connected: false, needsReconnect: false, playlists: [] },
      { headers: NO_STORE },
    );
  }

  const playlistId = req.nextUrl.searchParams.get("id")?.trim();
  const headers = { Authorization: `Bearer ${auth.accessToken}` };

  // Fetch tracks for a single playlist (or Liked Songs for Admin)
  if (playlistId) {
    if (playlistId === "liked") {
      if (!isAdmin) {
        return NextResponse.json(
          { ok: false, error: "Pro Admin required for Liked Songs." },
          { status: 401, headers: NO_STORE },
        );
      }
      const res = await fetch("https://api.spotify.com/v1/me/tracks?limit=50", {
        headers,
        cache: "no-store",
      });
      if (res.status === 403 || res.status === 401) {
        return NextResponse.json(
          { ok: true, connected: true, needsReconnect: true, tracks: [] },
          { headers: NO_STORE },
        );
      }
      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: `Spotify error (${res.status})` },
          { status: 502, headers: NO_STORE },
        );
      }
      const data = (await res.json()) as {
        items?: Array<{ track?: RawTrackItem | null }>;
      };
      return NextResponse.json(
        { ok: true, connected: true, tracks: mapTracks(data.items ?? []) },
        { headers: NO_STORE },
      );
    }

    if (!/^[A-Za-z0-9]{10,40}$/.test(playlistId)) {
      return NextResponse.json(
        { ok: false, error: "Invalid playlist ID." },
        { status: 400, headers: NO_STORE },
      );
    }

    if (!isAdmin) {
      const metaRes = await fetch(
        `https://api.spotify.com/v1/playlists/${encodeURIComponent(playlistId)}?fields=public,collaborative,owner(id)`,
        { headers, cache: "no-store" },
      );
      if (metaRes.status === 401) {
        return NextResponse.json(
          { ok: true, connected: true, needsReconnect: true, tracks: [] },
          { headers: NO_STORE },
        );
      }
      if (metaRes.status === 403) {
        return NextResponse.json(
          {
            ok: true,
            connected: true,
            restricted: true,
            tracks: [],
          },
          { headers: NO_STORE },
        );
      }
      if (!metaRes.ok) {
        return NextResponse.json(
          { ok: false, error: `Spotify error (${metaRes.status})` },
          { status: 502, headers: NO_STORE },
        );
      }
      const meta = (await metaRes.json()) as {
        public?: boolean;
        collaborative?: boolean;
        owner?: { id?: string };
      };
      if (meta.public !== true) {
        return NextResponse.json(
          { ok: false, error: "Playlist is private." },
          { status: 403, headers: NO_STORE },
        );
      }
      if (
        !meta.collaborative &&
        auth.userId &&
        meta.owner?.id &&
        meta.owner.id !== auth.userId
      ) {
        return NextResponse.json(
          {
            ok: true,
            connected: true,
            restricted: true,
            tracks: [],
          },
          { headers: NO_STORE },
        );
      }
    }

    // Spotify Web API (Feb 2026+) replaced GET /playlists/{id}/tracks with /items
    let res = await fetch(
      `https://api.spotify.com/v1/playlists/${encodeURIComponent(playlistId)}/items?limit=50`,
      { headers, cache: "no-store" },
    );
    if (res.status === 404) {
      res = await fetch(
        `https://api.spotify.com/v1/playlists/${encodeURIComponent(playlistId)}/tracks?limit=50`,
        { headers, cache: "no-store" },
      );
    }
    if (res.status === 401) {
      return NextResponse.json(
        { ok: true, connected: true, needsReconnect: true, tracks: [] },
        { headers: NO_STORE },
      );
    }
    if (res.status === 403) {
      return NextResponse.json(
        {
          ok: true,
          connected: true,
          restricted: true,
          tracks: [],
        },
        { headers: NO_STORE },
      );
    }
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `Spotify error (${res.status})` },
        { status: 502, headers: NO_STORE },
      );
    }
    const data = (await res.json()) as {
      items?: Array<{ item?: RawTrackItem | null; track?: RawTrackItem | null }>;
    };
    return NextResponse.json(
      { ok: true, connected: true, tracks: mapTracks(data.items ?? []) },
      { headers: NO_STORE },
    );
  }

  // Fetch user's playlists (plus Liked Songs card when Admin is unlocked)
  const [plRes, likedRes] = await Promise.all([
    fetch("https://api.spotify.com/v1/me/playlists?limit=30", {
      headers,
      cache: "no-store",
    }),
    isAdmin
      ? fetch("https://api.spotify.com/v1/me/tracks?limit=1", {
          headers,
          cache: "no-store",
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  if (plRes.status === 403 || plRes.status === 401) {
    return NextResponse.json(
      { ok: true, connected: true, needsReconnect: true, playlists: [] },
      { headers: NO_STORE },
    );
  }

  if (!plRes.ok) {
    return NextResponse.json(
      { ok: false, error: `Spotify error (${plRes.status})` },
      { status: 502, headers: NO_STORE },
    );
  }

  const plData = (await plRes.json()) as {
    items?: Array<{
      id?: string;
      uri?: string;
      name?: string;
      description?: string | null;
      public?: boolean;
      images?: Array<{ url?: string }>;
      // Feb 2026+ Spotify Web API renamed `tracks` to `items` on playlist objects
      items?: { total?: number } | null;
      tracks?: { total?: number } | null;
      owner?: { display_name?: string };
      external_urls?: { spotify?: string };
    } | null>;
  };

  const playlists: SpotifyPlaylistSummary[] = [];

  if (isAdmin && likedRes && likedRes.ok) {
    const ld = (await likedRes.json().catch(() => null)) as { total?: number } | null;
    if (typeof ld?.total === "number" && ld.total > 0) {
      playlists.push({
        id: "liked",
        uri: "",
        name: "Liked Songs",
        description: "Your saved tracks on Spotify",
        art: "",
        trackCount: ld.total,
        owner: auth.displayName || "You",
        isPublic: false,
        url: "https://open.spotify.com/collection/tracks",
        isLikedSongs: true,
      });
    }
  }

  for (const item of plData.items ?? []) {
    if (!item?.id || !item.name) continue;
    if (!isAdmin && item.public === false) continue;
    const rawTotal =
      typeof item.items?.total === "number"
        ? item.items.total
        : typeof item.tracks?.total === "number"
          ? item.tracks.total
          : null;
    playlists.push({
      id: item.id,
      uri: item.uri || `spotify:playlist:${item.id}`,
      name: item.name,
      description: (item.description || "").replace(/<[^>]+>/g, "").trim(),
      art: item.images?.[0]?.url ?? "",
      trackCount: rawTotal,
      owner: item.owner?.display_name || auth.displayName || "",
      isPublic: Boolean(item.public),
      url: item.external_urls?.spotify ?? `https://open.spotify.com/playlist/${item.id}`,
    });
  }

  return NextResponse.json(
    { ok: true, connected: true, needsReconnect: false, playlists },
    { headers: NO_STORE },
  );
}
