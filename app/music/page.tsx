import type { Metadata } from "next";
import { MusicPage } from "@/components/music-page";

export const metadata: Metadata = {
  title: "Music",
  description:
    "Live Spotify now playing, recent tracklist, top recurring artists, and a shared visitor song board.",
};

export default function Page() {
  return <MusicPage />;
}
