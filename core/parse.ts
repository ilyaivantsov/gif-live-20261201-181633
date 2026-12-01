import { type Gif, isRecord, isWebUrl } from "./contract.ts";

export function parseGif(body: unknown): Gif | null {
  if (!isRecord(body) || !Array.isArray(body.items)) {
    throw new Error("Ожидали items");
  }
  if (body.items.length === 0) return null;
  const item: unknown = body.items[0];
  if (
    !isRecord(item) || !isRecord(item.media) ||
    !isWebUrl(item.media.original) ||
    typeof item.title !== "string"
  ) throw new Error("Повреждена карточка");
  if (item.sourceUrl != null && !isWebUrl(item.sourceUrl)) {
    throw new Error("Некорректный источник");
  }
  return {
    url: item.media.original,
    title: item.title,
    source: item.sourceUrl ?? null,
  };
}
