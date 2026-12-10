# Wingwatch — Raptor Field Identification


[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--6%20Luna-412991?style=flat&logo=openai&logoColor=white)](https://platform.openai.com/docs/models/gpt-6-luna)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react&logoColor=black)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%26%20Storage-3ECF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **"See the raptor. Know the field marks."**
> *Wingwatch checks bird photographs for raptors. Other birds, unclear photos, and non-bird images are rejected as unsupported or uncertain.*

🌐 **Live presentation demo:** [Open Wingwatch Identify](https://wingwatch-phi.vercel.app/identify)
🪶 **Product:** Wingwatch

---

## 1. Project Overview

Wingwatch is a raptor field guide with image identification, a species explorer, field journal, sightings map, and biodiversity dashboard. Its image-identification workflow accepts raptors broadly, including hawks, eagles, kites, vultures, falcons, and owls.

## 2. Identification Scope

Upload a clear bird photo. The service returns a candidate when the image appears to show a raptor. Other birds and uncertain images are rejected with a clear message; non-bird images receive “No bird detected.” Identification is an aid for field learning, not a scientific determination.

## 3. Field Workflow

```mermaid
flowchart LR
  A[Upload photo] --> B[FastAPI backend]
  B --> C[OpenAI GPT-6 Luna vision]
  C --> D{Supported raptor and confident?}
  D -->|Yes| E[Show species field notes]
  D -->|No| F[Show unsupported or no-bird result]
```

## 4. Key Features

- Photo upload and camera capture for raptor identification.
- Species notes for Brahminy Kite, Indian Vulture, and Osprey.
- Field journal, sightings map, dashboard, and a wider species explorer.
- Responsive React and Vite frontend backed by FastAPI.

## 5. System Architecture

The browser sends images to the FastAPI backend. The backend validates them, calls OpenAI's Responses API with the configured image-capable model, and accepts only confident results marked as both a bird and a raptor. The local species catalog supplies detailed field notes for three species; other raptors can still be identified. The API key remains server-side. Supabase continues to provide authentication, data storage, and observations where configured.

## 6. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, TypeScript, Tailwind CSS |
| **Image Identification** | OpenAI GPT-6 Luna vision through the Responses API |
| **Backend API** | Python, FastAPI, Uvicorn, Pydantic |
| **Database and storage** | Supabase PostgreSQL and Supabase Storage |
| **Deployment** | Combined FastAPI and Vite app on Vercel; Docker backend for self-hosting |

---

## 7. Repository Directory Structure

```
Wingwatch/
├── backend/
│   ├── app/
│   │   ├── api/endpoints/       # REST endpoints (predict, observations, species, map, auth, dashboard)
│   │   ├── core/                # Settings, security, and CORS configuration
│   │   ├── db/                  # Supabase database client and initial seed data
│   │   ├── ml/                  # Supported species catalog
│   │   ├── schemas/             # Pydantic V2 validation schemas
│   │   └── services/            # Observation service and image storage management
│   ├── tests/                   # Pytest test suite & end-to-end acceptance tests
│   ├── Dockerfile               # Multi-stage container build
│   └── requirements.txt
├── frontend/
│   ├── public/                  # Manifest, service worker (sw.js), species photos, PWA PNG icons
│   ├── src/
│   │   ├── components/          # Reusable UI components (Navbar, ConfidenceBadge, Map, etc.)
│   │   ├── pages/               # IdentifyPage, JournalPage, MapPage, DashboardPage, SpeciesPage, AboutPage
│   │   ├── services/            # Supabase client and REST API client
│   │   └── types/               # TypeScript interfaces and domain taxonomy types
│   └── package.json
├── training/                    # Standalone PyTorch training pipeline, data augmentations & evaluation
├── docker-compose.yml           # Full-stack container orchestration
└── README.md                    # Platform documentation
```

---

## 8. Raptor Identification Architecture

The browser uploads each validated photo to the FastAPI backend. The backend sends it to OpenAI's Responses API using GPT-6 Luna and a strict JSON output schema. The service accepts any raptor species identified with sufficient visual confidence. Other birds receive a “No raptor found” result; non-bird photos receive “No bird detected.” The frontend does not switch to a separate client classifier when the API is unavailable. Full species details and journal logging are available for names in the local catalog.

The OpenAI key stays in the backend environment and must never be added to frontend variables, source files, or commits. Uploaded images are sent to OpenAI for analysis. Model confidence is an estimate, not a calibrated scientific probability; verify sightings with field marks and a local guide.

## 9. Supported Bird Species Catalog

The species explorer includes 20 ornithological profiles. Image identification accepts raptors beyond this local catalog; these profiles have full in-app field notes:
- **Indian Peafowl** (*Pavo cristatus*) — Phasianidae [Least Concern]
- **White-throated Kingfisher** (*Halcyon smyrnensis*) — Alcedinidae [Least Concern]
- **Great Hornbill** (*Buceros bicornis*) — Bucerotidae [Vulnerable]
- **Red Junglefowl** (*Gallus gallus*) — Phasianidae [Least Concern]
- **Brahminy Kite** (*Haliastur indus*) — Accipitridae [Least Concern]
- **Black-crowned Night Heron** (*Nycticorax nycticorax*) — Ardeidae [Least Concern]
- **Purple Sunbird** (*Cinnyris asiaticus*) — Nectariniidae [Least Concern]
- **Barn Owl** (*Tyto alba*) — Tytonidae [Least Concern]
- **Indian Vulture** (*Gyps indicus*) — Critically Endangered
- **Black-rumped Flameback** (*Dinopium benghalense*) — Picidae [Least Concern]
- **Spot-billed Pelican** (*Pelecanus philippensis*) — Pelecanidae [Near Threatened]
- **Red-vented Bulbul** (*Pycnonotus cafer*) — Pycnonotidae [Least Concern]
- **Osprey** (*Pandion haliaetus*) — Pandionidae [Least Concern]
- **Sarus Crane** (*Antigone antigone*) — Gruidae [Vulnerable]
- **Oriental Magpie-Robin** (*Copsychus saularis*) — Muscicapidae [Least Concern]
- **Painted Stork** (*Mycteria leucocephala*) — Ciconiidae [Near Threatened]
- **Eurasian Spoonbill** (*Platalea leucorodia*) — Threskiornithidae [Least Concern]
- **Spotted Owlet** (*Athene brama*) — Strigidae [Least Concern]
- **Indian Roller** (*Coracias benghalensis*) — Coraciidae [Least Concern]
- **House Sparrow** (*Passer domesticus*) — Passeridae [Least Concern]

---

## 10. Model Training & Evaluation Pipeline

The `training/` directory contains a standalone, reproducible training pipeline:
- **`training/dataset.py`**: Handles dataset loading, train/validation/test partitioning (70/20/10), and biological data augmentations (RandomResizedCrop, RandomHorizontalFlip, Rotation $\le 15^\circ$, ColorJitter).
- **`training/train.py`**: Executes transfer learning with AdamW optimizer, Cosine Annealing learning rate schedule, early stopping, and checkpoint saving.
- **`training/evaluate.py`**: Generates multi-class Top-1 Accuracy, Precision, Recall, F1-Score, and exports results to `training/evaluation_report.json`.

---

## 11. Database Schema & Security

Relational PostgreSQL schema managed in Supabase:
- **`public.species`**: Primary taxonomy table indexed by slug identifier.
- **`public.observations`**: Stores geolocated observation entities with foreign key references to species, user IDs, bird counts, habitat, and environmental notes.
- **Row-Level Security (RLS)**:
  - `Public Read Species`: Anyone can query natural-history profiles.
  - `Read Observations`: Demo sightings and public records are readable by all; private sightings are restricted to `auth.uid() = user_id`.
  - `Insert/Update/Delete`: Enforces user identity checks. Privileged service credentials remain strictly server-side.

---

## 12. Local Development & PWA Installation Setup

### Prerequisites
- Python 3.10 or higher
- Node.js 18+ and npm
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/ashok-patel-m/Wingwatch.git
cd Wingwatch
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Set OPENAI_API_KEY in backend/.env. Add Supabase credentials if needed.

# Seed the database species and demo records:
python -m app.db.seeds

# Start FastAPI server:
uvicorn app.main:app --reload --port 8000
```
Backend API will be live at `http://localhost:8000` (Docs: `http://localhost:8000/docs`).

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Frontend will be live at `http://localhost:5173`.

### Raptor identification and deployment

The identify flow uploads each image to the FastAPI backend, which calls OpenAI's Responses API with `gpt-6-luna`. It can identify any raptor; other birds receive a “No raptor found” result and non-bird photos receive “No bird detected.” Model confidence is an estimate, not a calibrated scientific probability.

For Vercel, deploy from the repository root with the included `vercel.json`. The root `main.py` serves the FastAPI API and built Vite frontend from the same origin. Add `OPENAI_API_KEY` as a production environment secret in Vercel; no `VITE_API_URL` is needed. For self-hosting, set `OPENAI_API_KEY` and `OPENAI_MODEL` on the backend service and set `VITE_API_URL` to that backend's HTTPS origin for the frontend build.

Never put the OpenAI key in frontend variables or source files. Revoke keys exposed in chat or a repository and replace them with a new server-side secret.

### 4. PWA Installation (Zero-Badge WebAPK Mobile & Desktop)

Wingwatch supports progressive web app installation:
- **Android (Chrome)**:
  1. If an older browser shortcut exists on your home screen, delete/remove it first.
  2. Open your deployed Wingwatch URL in Google Chrome and refresh once.
  3. Tap the **"Install App"** button in the Wingwatch navigation, or tap Chrome's three dots (`⋮`) $\rightarrow$ **"Install app"**.
  4. Tap **Install** on the system dialog. Android mints a native **WebAPK package**—the resulting icon appears in your home screen and app drawer **without any Chrome browser badge**.
- **iOS (Safari)**:
  1. Open your deployed Wingwatch URL in Safari.
  2. Tap the **Share** button ($\uparrow$).
  3. Tap **"Add to Home Screen"** $\rightarrow$ **Add**.
- **Desktop (Chrome / Edge / Brave)**:
  - Click the **Install** icon in the browser address bar, or tap the **"Install App"** button in the Wingwatch navigation.

---

## 13. Automated Testing Suite

The backend test suite can be run with:

```bash
cd backend
pytest tests
```

To run the complete end-to-end acceptance test:
```bash
python -m tests.test_end_to_end_acceptance
```

---

## 14. Docker Deployment

### Run Complete Stack with Docker Compose
```bash
docker compose up --build
```

### Build Backend Standalone Container
```bash
docker build -t ecovision-backend ./backend
docker run -p 8000:8000 -e PORT=8000 ecovision-backend
```

Compatible with:
- Google Cloud Run
- Render
- Railway
- AWS ECS / App Runner

---

## 15. Responsible AI & Ethical Birding Guidelines

1. **AI Decision Support**: The model is an identification assistant. Predictions should always be cross-referenced with plumage patterns, vocalizations, and seasonal range maps.
2. **Coordinate Blurring**: Coordinates are rounded on public map endpoints to obscure precise nest locations of threatened or sensitive species.
3. **No Wildlife Harassment**: Never use automated bird playback tools to flush or harass breeding birds. Keep a safe distance from nests and roosting sites.
4. **Recorded Observation $\ne$ Proof**: Individual sightings do not substitute for multi-year peer-reviewed ecological surveys.
5. **Data Integrity & Junk Data Filtering**: Field observations must represent real wild bird encounters. Automated non-bird and OOD filtering blocks inanimate subjects from contaminating biodiversity tracking records.

---

## 16. License & Academic Attribution

Wingwatch builds on [EcoVision by Aditya Singh and contributors](https://github.com/adityasing9/EcoVision). The upstream project lists the MIT License in its README. Wingwatch adapts its bird observation workflow for raptor identification and adds a Vercel deployment for the project demonstration.
