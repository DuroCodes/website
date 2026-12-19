import * as z from "zod/mini";
import { zodFetch } from "./zod-fetch";

const lastTrack = z.object({
  track: z.object({
    name: z.string(),
    artist: z.object({ "#text": z.string() }),
    url: z.catch(z.string(), ""),
    image: z.catch(
      z.array(z.object({ size: z.string(), "#text": z.string() })),
      [],
    ),
    "@attr": z.catch(
      z.optional(z.object({ nowplaying: z.string() })),
      undefined,
    ),
  }),
});

export const getLastTrack = async (user: string) => {
  const result = await zodFetch(
    lastTrack,
    "Unable to load the latest Last.fm track",
    `https://lastfm-last-played.biancarosa.com.br/${encodeURIComponent(user)}/latest-song`,
  );
  if (!result.ok) return;

  const { track } = result.value;
  const artist = track.artist["#text"];
  if (!track.name || !artist) return;

  const cover = track.image.find(({ size }) => size === "large")?.["#text"];

  return {
    name: track.name,
    artist,
    playing: track["@attr"]?.nowplaying === "true",
    url: track.url.startsWith("https://www.last.fm/music/")
      ? track.url
      : undefined,
    cover: cover?.startsWith("https://lastfm-img.freetls.fastly.net/")
      ? cover
      : undefined,
  };
};
