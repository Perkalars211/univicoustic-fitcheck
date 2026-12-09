# UniVicoustic distributor fit check

Internal tool for key account managers: a 14-question call script that steers the conversation (opening, questions with follow-ups and bridges, objection replies, closing scripts), a Go, Hold or No-go result, and a summary to paste into Copper. Plain HTML, CSS and JavaScript with no build step. The page is marked noindex and robots.txt disallows crawling.

- `index.html`, `css/styles.css`, `js/questions.js` (questions, points, knock-out flags), `js/app.js` (screens, scoring, summary).
- `js/config.js`: leave `saveEndpoint` empty to hide the "Save to Copper" button.
- Fonts: Montserrat (SIL Open Font Licence), self-hosted. Logo files are from the UniVicoustic Partner Brand Book.
- Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000/.

No prices, discounts, margins or certification claims belong in this site. Pricing is owned by Katia.
