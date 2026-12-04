# my-portfolio

Personal portfolio of Utkarsh Sahgal: an R&B-themed single page with a fine-dot doodle hero, a dotted CD music player, a 3D avatar guide, a cassette shelf of projects and a day/night lighting slider.

Plain HTML, CSS and ES modules: no build step. Three.js and Motion load from a CDN via the import map in `index.html`.

## Run locally

Any static server works, for example:

```
python -m http.server 5180
```

Then open http://localhost:5180.

## Edit content

Projects, skills and contact details live in `js/data.js`.

## Deploy

Deployed on Vercel straight from this repo (framework preset "Other", no build command, output directory = repo root). Every push to `main` redeploys.
