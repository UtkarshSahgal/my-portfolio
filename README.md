# my-portfolio

Personal portfolio of Utkarsh Sahgal: an R&B-themed single page with a fine-dot doodle hero, a dotted CD music player, a 3D avatar guide, a cassette shelf of projects and a day/night lighting slider. The avatar has a "Talk to me" chatbot that answers questions, moves around the page, and changes its look or dances on request.

```
frontend/   the website: plain HTML, CSS and ES modules, no build step
  index.html
  css/style.css
  js/          main.js boots the page, avatar.js the 3D avatar, chat.js the chatbot,
               data.js all site content (projects, skills, contact details)
  assets/
backend/    the chatbot API: FastAPI + Groq
  main.py        routes each message, streams answers, builds avatar edits
  RESUME.pdf     what the bot knows about work
  personal.txt   what the bot knows about life outside work
  .env           GROQ_API_KEY (never committed)
```

The backend also reads `frontend/js/data.js`, so the bot knows everything the site shows.

## Run locally

Backend (port 8000):

```
cd backend
uv sync
uv run uvicorn main:app --reload --port 8000
```

Frontend (port 5180), in a second terminal:

```
python -m http.server 5180 -d frontend
```

Then open http://localhost:5180, click the avatar and pick "Talk to me".

## Edit content

Projects, skills and contact details live in `frontend/js/data.js`. Personal facts for the bot live in `backend/personal.txt` (restart the backend after editing).

## Deploy

- Frontend: Vercel, framework preset "Other", no build command, **Root Directory = `frontend`**. Every push to `main` redeploys. `.vercelignore` keeps `backend/` off the site.
- Backend: any Python host (Render, Railway, Fly). Root directory `backend`, start command `uvicorn main:app --host 0.0.0.0 --port $PORT`, set `GROQ_API_KEY`. Then put its URL in `API_URL` at the top of `frontend/js/chat.js`.
