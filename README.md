# Shabeelay Resort

Marketing website for **Shabeelay Resort** — a highland resort ~29&nbsp;km from Jigjiga, in the Somali Region of Ethiopia. Domed *aqal* suites, riverside dining, the leopard falls, and a 10,000-tree fruit park.

A static site: no build step, no dependencies. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Structure

- **Pages** — `index.html`, `stay.html`, `room.html`, `dining.html`, `experiences.html`, `meetings.html`, `gallery.html`, `about.html`, `news.html`, `contact.html`, `book.html`
- **`css/site.css`** — the shared design system (palette, type, components)
- **`js/data.js`** — single source of truth: rooms, dining, experiences, rates, shared helpers
- **`js/site.js`** — shared chrome: nav, footer, custom cursor, scroll reveal, parallax, currency toggle
- **`js/booking.js`** — the client-side booking flow (dates → rooms → details → confirmation)
- **`shabeely_images/`** — photography

Fonts are Fraunces + Jost via Google Fonts. The currency toggle (ETB/USD) and any bookings persist in the browser only — there is no backend.
