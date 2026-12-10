# Wingwatch

A raptor recognition interface for field photographs. Upload a JPEG, PNG, or WebP image and review a suggested species, its scientific name, a confidence estimate, and visible field marks. The interface also handles unclear photos, other birds, and photos without a bird.

**[Open the Vercel presentation demo](https://wingwatch-phi.vercel.app/identify).** The demo is a separate deployment. This repository contains a fresh standalone implementation of the photo-upload and results workflow.

## How it works

1. The browser previews the selected image and sends it to the local server.
2. The server validates and decodes the image, corrects its orientation, and resizes a copy without the original metadata.
3. The server sends the prepared photo to a pretrained OpenAI vision model and checks its structured response.
4. The result page shows the suggested species or explains why the photo did not yield a clear raptor match. Confidence is a visual estimate for that photo.

## Source files

| File | Purpose |
| --- | --- |
| `public/index.html`, `public/styles.css` | Upload and result layout |
| `public/app.js` | File selection, preview, request, and result rendering |
| `server.js` | Local server and image validation |
| `recognition.js` | Vision request and result validation |

## Optional local setup

With Node.js 22.13 or newer, run `npm ci`, copy `.env.example` to `.env`, and set `OPENAI_API_KEY`. Run `npm start` and open [localhost:3000](http://127.0.0.1:3000). The key stays on the server. The prepared photo is sent to OpenAI for recognition.

Run `npm run check` to check JavaScript syntax.
