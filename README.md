# Anvesh Tiwari · Software Developer

[Portfolio](https://portfolio-vert-seven-90.vercel.app/) · [Résumé](Anvesh-Tiwari-Resume.pdf)

The portfolio includes three stand-alone demos. No login, database, user tracking or API keys are needed. Demo state resets on reload.

| Demo | What you can try | Full project |
| --- | --- | --- |
| Parashari AI | Keyword-based sample FAQ using the project's chat styles | [Voice, retrieval and local model](https://github.com/Anvesh0928/parashari-ai) |
| Smart Tracker | Add expenses, view category totals and complete tasks using sample data | [Express and MongoDB application](https://github.com/Anvesh0928/Expense-Tracker) |
| Ocean Rush | Play a short single-player obstacle course | [Game and Flask leaderboard](https://github.com/Anvesh0928/Ocean-Rush-Underwater-Adventure) |

## Development

Run `python3 -m http.server 8000` and open http://localhost:8000 for the static version with illustrated cards. For production run `npm install` and `npm run build`. The build uses headless Chromium on Linux. Set CHROME_PATH to use a local Chrome executable instead.

The build renders screenshots of the three demos and a 1200 × 630 social card, checks interactions and viewport widths, then outputs the public site in dist. Only those static files are served. Update the canonical URL and social metadata in index.html when changing domains.
