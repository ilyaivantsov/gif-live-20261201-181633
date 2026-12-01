import express from "express";
import { catalog } from "../api/catalog.ts";
import { searchPhrase } from "../api/query.ts";
import { ProviderError } from "../api/provider.ts";
import type { GifProvider } from "../core/contract.ts";

function createSearchApp(search: GifProvider) {
  const app = express();
  app.get("/api/gifs", async (req, res) => {
    const phrase = searchPhrase(req.query.q);
    if (!phrase) {
      res.status(400).json({
        message: "Введите фразу длиной от 1 до 128 символов",
      });
      return;
    }
    try {
      res.json({ gif: await search(phrase) });
    } catch (error) {
      if (!(error instanceof ProviderError)) throw error;
      res.status(error.status).json({ message: error.message });
    }
  });
  return app;
}

// Точка сборки Express
createSearchApp(catalog).listen(3001, "localhost", () => {
  console.log("Сервер поиска запущен на http://localhost:3001");
});