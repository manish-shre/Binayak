/** Turns a YouTube or Vimeo link into its embed address, or null if it is neither. */
export function toEmbedUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined;
  if (host === "youtu.be") id = parts[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com")
    id = url.searchParams.get("v") ?? (["embed", "shorts", "live"].includes(parts[0]) ? parts[1] : null);
  if (id) return /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const vimeo = parts.find((p) => /^\d+$/.test(p));
    return vimeo ? `https://player.vimeo.com/video/${vimeo}` : null;
  }
  return null;
}

/** Adds the settings for a silent, looping background video. */
export function toBackgroundUrl(embed: string): string {
  if (embed.includes("vimeo")) return `${embed}?background=1&autoplay=1&loop=1&muted=1`;
  const id = embed.split("/").pop();
  return `${embed}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&rel=0`;
}
