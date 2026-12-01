export function searchPhrase(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const phrase = value.trim();
  return phrase && [...phrase].length <= 128 ? phrase : null;
}