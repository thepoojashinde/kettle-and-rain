export type SpotifyEntityType = "playlist" | "album" | "track";

export interface SpotifyEmbedConfig {
  type: SpotifyEntityType;
  id: string;
  embedUrl: string;
  openUrl: string;
  label: string;
}

// Peaceful lo-fi / rain-friendly default playlist (Lofi Girl — beats to relax/study to)
export const DEFAULT_SPOTIFY_EMBED: SpotifyEmbedConfig = {
  type: "playlist",
  id: "0vvXsWCC9xrXsKd4FyS8kM",
  embedUrl:
    "https://open.spotify.com/embed/playlist/0vvXsWCC9xrXsKd4FyS8kM?utm_source=generator&theme=0",
  openUrl: "https://open.spotify.com/playlist/0vvXsWCC9xrXsKd4FyS8kM",
  label: "Peaceful Lo-Fi",
};

const ID_PATTERN = /^[A-Za-z0-9]{15,30}$/;

/**
 * Extracts a playlist, album, or track ID from any Spotify URL or URI
 * and returns a clean embed configuration (zero OAuth required).
 */
export function parseSpotifyLink(input: string): SpotifyEmbedConfig | null {
  const raw = input.trim();
  if (!raw) return null;

  // spotify:playlist:<id> | spotify:album:<id> | spotify:track:<id>
  const uriMatch = raw.match(
    /^spotify:(playlist|album|track):([A-Za-z0-9]+)$/i
  );
  if (uriMatch) {
    const type = uriMatch[1].toLowerCase() as SpotifyEntityType;
    const id = uriMatch[2];
    if (!ID_PATTERN.test(id)) return null;
    return buildConfig(type, id);
  }

  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(normalized);
    if (!url.hostname.endsWith("spotify.com")) return null;

    const pathMatch = url.pathname.match(
      /(?:^|\/)(?:embed\/)?(?:intl-[a-z-]+\/)?(playlist|album|track)\/([A-Za-z0-9]+)(?:\/|$)/i
    );
    if (!pathMatch) return null;

    const type = pathMatch[1].toLowerCase() as SpotifyEntityType;
    const id = pathMatch[2];
    if (!ID_PATTERN.test(id)) return null;
    return buildConfig(type, id);
  } catch {
    return null;
  }
}

function buildConfig(
  type: SpotifyEntityType,
  id: string
): SpotifyEmbedConfig {
  const label =
    type === "playlist"
      ? "Custom Playlist"
      : type === "album"
        ? "Custom Album"
        : "Custom Track";
  return {
    type,
    id,
    embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`,
    openUrl: `https://open.spotify.com/${type}/${id}`,
    label,
  };
}
