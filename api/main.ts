import { readFileSync } from "node:fs";
import { createApp } from "./app.ts";
import { catalog } from "./catalog.ts";
import { gifsChat } from "./provider.ts";

function provider(mode = "catalog") {
  if (mode === "catalog") return catalog;
  if (mode !== "live") throw new Error("Неизвестный GIF_PROVIDER");
  const path = process.env.GIF_API_KEY_FILE;
  if (!path) throw new Error("Укажите GIF_API_KEY_FILE");
  const key = readFileSync(path, "utf8").trim();
  if (!key) throw new Error("Файл ключа пуст");
  return gifsChat(key);
}

const app = await createApp(provider(process.env.GIF_PROVIDER));
await app.listen(Number(process.env.PORT ?? 3000), "0.0.0.0");
console.log("API готово, режим " + (process.env.GIF_PROVIDER ?? "catalog"));
