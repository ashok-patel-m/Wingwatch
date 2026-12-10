"""Vercel entrypoint for Wingwatch's FastAPI API and Vite frontend."""

import sys
from pathlib import Path

from fastapi.responses import FileResponse

ROOT = Path(__file__).resolve().parent
BACKEND = ROOT / "backend"
sys.path.insert(0, str(BACKEND))

from app.main import app  # noqa: E402

frontend_dist = ROOT / "frontend" / "dist"
if frontend_dist.is_dir():
    # Direct visits and reloads need the app shell before React Router can take over.
    @app.get("/identify", include_in_schema=False)
    def identify_page() -> FileResponse:
        return FileResponse(frontend_dist / "index.html", headers={"Cache-Control": "no-cache"})

    # Let the Vite frontend own `/`; retain every `/api/*` route.
    app.router.routes[:] = [route for route in app.router.routes if getattr(route, "path", None) != "/"]
    app.frontend("/", directory=str(frontend_dist))
