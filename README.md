# Tetris

A modern, polished Tetris game built with vanilla HTML, CSS, and JavaScript. No dependencies, no build step — just open and play.

## Features

- Classic 10x20 Tetris gameplay
- 7-bag randomizer for fair piece distribution
- Ghost piece preview
- Hold piece (`C`)
- 3-piece next queue
- Soft drop / hard drop scoring
- Line-clear animation
- Level progression (speed increases every 10 lines)
- Score, level, lines, and persistent high score (saved in `localStorage`)
- Pause/resume and restart
- Responsive, modern UI with keyboard controls
- Static-site friendly (works on GitHub Pages)

## Requirements

- Any modern web browser (Chrome, Firefox, Safari, Edge)
- Optional for local serving: Python 3 (or any static file server)

No Node packages or build tools are required to run the game.

## Run Locally

### Option 1: Open directly
Open `index.html` in your browser.

### Option 2: Serve locally (recommended)

```bash
python3 -m http.server 8765
```

Then visit [http://localhost:8765](http://localhost:8765).

## Controls

| Key | Action |
| --- | --- |
| `←` / `→` | Move piece |
| `↑` | Rotate piece |
| `↓` | Soft drop |
| `Space` | Hard drop |
| `C` | Hold / swap piece |
| `P` | Pause / resume |
| `Enter` | Restart after game over |

## Scoring

- **Soft drop:** +1 per cell
- **Hard drop:** +2 per cell
- **Line clears:** 100 / 300 / 500 / 800 × current level (1–4 lines)

Level increases every 10 lines cleared.

## Project Structure

```text
.
├── index.html      # Game markup and layout
├── style.css       # Visual styling and responsive layout
├── app.js          # Game logic, rendering, and input handling
├── README.md       # Project documentation
└── .gitignore      # Ignored local/generated files
```

## Live Site

- GitHub Pages: https://jnad95.github.io/tetris/

## GitHub Actions / Deployment

- **CI** (`.github/workflows/ci.yml`): runs on push/PR, performs basic static checks (JS syntax check and HTML file validation).
- **Deploy** (`.github/workflows/deploy-pages.yml`): deploys the static site to GitHub Pages on pushes to `main`.

If GitHub Pages is enabled with "GitHub Actions" as the source, the site will be published automatically.

## Notes

- High score is stored locally in your browser via `localStorage`.
- This project is intentionally dependency-free for easy hosting and maintenance.
