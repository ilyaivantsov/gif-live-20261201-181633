import { parseGif } from "../core/parse.ts";
import type { GifProvider } from "../core/contract.ts";

export class ProviderError extends Error {
  readonly status: 502 | 503;

  constructor(status: 502 | 503, message: string) {
    super(message);
    this.status = status;
  }
}

export function gifsChat(
  key: string,
  endpoint = "https://api.gifs.chat/v1/search",
): GifProvider {
  return async (query) => {
    const url = new URL(endpoint);
    url.search = new URLSearchParams({ q: query, limit: "1" }).toString();
    let response: Response;
    let text: string;
    try {
      response = await fetch(url, {
        headers: { "x-api-key": key },
        signal: AbortSignal.timeout(5000),
        redirect: "error",
      });
      if (!response.ok) {
        throw new ProviderError(503, "Сервис поиска отклонил запрос");
      }
      text = await response.text();
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      throw new ProviderError(503, "Сервис поиска временно недоступен");
    }
    try {
      return parseGif(JSON.parse(text));
    } catch {
      throw new ProviderError(502, "Сервис поиска прислал поврежденный ответ");
    }
  };
}
