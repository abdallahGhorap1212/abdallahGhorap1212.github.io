# abdallahGhorap1212.github.io

Personal portfolio and CV site. It uses plain HTML, CSS and JS, so there is no build step.

## Files

| File | What it holds |
|------|---------------|
| `index.html` | All content: hero, about, skills, experience, projects, education, contact |
| `assets/styles.css` | Theme tokens at the top (dark/light), then components |
| `assets/script.js` | Theme toggle, mobile menu, scroll reveal, counters, project filter, copy-email |
| `assets/Abdallah_Ghorap_CV.pdf` | The file behind every "Download CV" button. To update the CV, replace this file and keep the same name |

## Edit common things

- **Add a project:** copy one `<article class="project">` block in `index.html` and give it a `data-cat` (`fintech`, `marketplace`, `health`, `enterprise`, `mobility`, `personal`; separate several with spaces). The filter counts update on their own.
- **Highlight a project:** add `is-featured` to the article. The card then spans two columns.
- **Preview a theme:** open `?theme=dark` or `?theme=light`.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a **public** repo named exactly `abdallahGhorap1212.github.io`.
2. Push these files to its `main` branch:
   ```bash
   git init && git add . && git commit -m "Portfolio site"
   git branch -M main
   git remote add origin git@github.com:abdallahGhorap1212/abdallahGhorap1212.github.io.git
   git push -u origin main
   ```
3. On GitHub, go to Settings → Pages and set Source to `main` / root.

The site goes live at <https://abdallahghorap1212.github.io/> within a minute or two.
