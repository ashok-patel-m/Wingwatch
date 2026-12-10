# Wingwatch

Wingwatch is a field guide for identifying birds of prey. Upload a photo or take one with your camera to get a suggested species, an estimated confidence score, and field notes when a matching species profile is available.

**[Open the live presentation demo](https://wingwatch-phi.vercel.app/identify)**

## Try it

1. Open the Identify page and upload a JPEG, PNG, or WebP photo. You can also select one of the built-in samples.
2. Select **Identify Species**. The sample photos include a Brahminy Kite, an Indian Vulture, and an Osprey.
3. Check the suggested name against the bird's field marks. Use **Log to Field Journal** when the result has a catalog entry.

Wingwatch focuses on raptors such as kites, hawks, eagles, falcons, vultures, and owls. A photo can return **No raptor found**, **No bird detected**, or an uncertain identification. The confidence score describes the match for that photo. Measuring accuracy across species requires a labeled test set.

## Features

- A raptor-focused Identify page with camera capture, photo upload, and sample images.
- Server-side filtering for non-raptors, unclear photos, and low-confidence matches.
- Species profiles and a field journal for recording sightings, with a map and dashboard for reviewing available observations.

## How it works

The React frontend sends the photo to the FastAPI endpoint `POST /api/predict`. The backend validates the file and sends it to a hosted, pretrained vision model. It checks the response for a raptor, species names, and a confidence score at or above the configured threshold. The default threshold is 72%. The frontend uses the response to show the result and any matching profile.

The frontend uses React, TypeScript, and Vite. The API uses Python and FastAPI. Supabase supplies authentication and cloud storage when configured, and the journal can fall back to browser storage.

## Repository layout

| Path | Contents |
| --- | --- |
| `frontend/src/pages/IdentifyPage.tsx` | Upload, camera capture, and results |
| `frontend/src/services/api.ts` | Browser requests to the Wingwatch API |
| `backend/app/api/endpoints/predict.py` | Image validation and prediction endpoint |
| `backend/app/services/` | Recognition and observation services |
| `backend/app/ml/species_map.py` | Bird species profiles and field notes |
| `training/` | Legacy ResNet-50 and iNaturalist experiment scripts |

The deployed identification flow uses the hosted vision model. The legacy training scripts are separate from the live app and reference classifier code that is absent from this checkout.

## Run locally

Use Python 3.12 and Node.js 22.12 or newer. From the repository root, set up the backend:

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set the vision service API key in `backend/.env` using the variable name in the example file. The key belongs in the backend environment. Start the API from the same directory:

```sh
uvicorn app.main:app --reload --port 8000
```

Open a second terminal from the repository root and start the frontend:

```sh
cd frontend
npm ci
npm run dev
```

Open [the local Identify page](http://localhost:5173/identify).

## Credits

Wingwatch builds on [EcoVision by Aditya Singh and contributors](https://github.com/adityasing9/EcoVision), whose README identifies the project as MIT-licensed.
