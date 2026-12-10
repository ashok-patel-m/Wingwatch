import { fileURLToPath } from "node:url";
import express from "express";
import sharp from "sharp";
import { identifyRaptor, RecognitionError } from "./recognition.js";

const publicDirectory = fileURLToPath(new URL("./public/", import.meta.url));
const formats = new Map([["image/jpeg", "jpeg"], ["image/png", "png"], ["image/webp", "webp"]]);
const maximumSize = 8 * 1024 * 1024;

export function createApp({
  identify = image => identifyRaptor(image, {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
  }),
} = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.set("Content-Security-Policy", "default-src 'self'; img-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    res.set("X-Content-Type-Options", "nosniff");
    next();
  });
  app.use(express.static(publicDirectory));
  app.get("/identify", (_req, res) => res.sendFile("index.html", { root: publicDirectory }));

  app.post("/api/identify", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const mediaType = req.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
    res.locals.expectedFormat = formats.get(mediaType);
    if (!res.locals.expectedFormat) {
      return res.status(415).json({ error: "Choose a JPEG, PNG, or WebP photo." });
    }
    next();
  }, express.raw({ type: () => true, limit: maximumSize, inflate: false }), async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ error: "Choose a photo before starting identification." });
    }

    let jpeg;
    try {
      const image = sharp(req.body, { limitInputPixels: 48_000_000 });
      const metadata = await image.metadata();
      if (metadata.format !== res.locals.expectedFormat || (metadata.pages ?? 1) > 1) {
        return res.status(415).json({ error: "Choose a single-frame photo in its original file format." });
      }
      // Apply camera orientation and send a resized copy without embedded metadata.
      jpeg = await image.rotate().resize(1800, 1800, { fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" }).jpeg({ quality: 88 }).toBuffer();
    } catch {
      return res.status(400).json({ error: "Wingwatch could not read this photo. Try another image." });
    }

    try {
      res.json(await identify(jpeg));
    } catch (error) {
      if (error instanceof RecognitionError) return res.status(error.status).json({ error: error.message });
      if (error instanceof Error && error.name === "TimeoutError") {
        return res.status(504).json({ error: "The review took too long. Please try again." });
      }
      res.status(502).json({ error: "Identification is temporarily unavailable. Please try again." });
    }
  });

  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === "entity.too.large") return res.status(413).json({ error: "Choose a photo under 8 MB." });
    if (error.status === 415) return res.status(415).json({ error: "Send the photo as an uncompressed HTTP request." });
    res.status(400).json({ error: "Wingwatch could not read this upload." });
  });
  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createApp().listen(port, "127.0.0.1", () => console.log("Wingwatch is available at http://127.0.0.1:" + port));
}
