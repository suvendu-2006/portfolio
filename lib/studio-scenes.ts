import {
  CURATED_MUSEUM_PAINTINGS,
  type PaintingArchiveGroup,
} from "@/data/curated-paintings";
import type { BuiltinSceneId } from "@/lib/scene-studio";

export interface StudioSceneMeta {
  id: BuiltinSceneId;
  label: string;
  caption: string;
  thumb: string;
  full?: string;
  artist?: string;
  year?: string;
  collection?: string;
  accession?: string;
  why_valuable?: string;
  source_page?: string;
  source_group?: PaintingArchiveGroup;
}

const WALLPAPER_CLASSIC_IDS: ReadonlyArray<BuiltinSceneId> = [
  "nastagio-ii",
  "starry-night",
  "birth-of-venus",
  "school-of-athens",
  "grande-jatte",
  "night-watch",
];

const CURATED_BY_ID = new Map(CURATED_MUSEUM_PAINTINGS.map((a) => [a.id, a]));

export const STUDIO_SCENES: ReadonlyArray<StudioSceneMeta> = WALLPAPER_CLASSIC_IDS.map((id) => {
  const art = CURATED_BY_ID.get(id)!;
  return {
    id,
    label: art.title,
    caption: `${art.artist}, ${art.year}`,
    thumb: art.thumb,
    full: art.full,
    artist: art.artist,
    year: art.year,
    collection: art.collection,
    accession: art.accession,
    why_valuable: art.why_valuable,
    source_page: art.source_page,
    source_group: art.source_group,
  };
});
