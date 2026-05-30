# AGENTS.md — Dashboard Website

Minimal static dashboard (HTML/CSS/JS). No build tools, no dependencies, no tests.

## Setup (required before weather works)

Set a real OpenWeatherMap API key in `js/app.js:4`:
```js
WEATHER_API_KEY: 'your-actual-key-here',
```

## Serve locally

```bash
python -m http.server 8080    # or npx serve
```

## Architecture

- `index.html` — entrypoint, links `css/style.css` and `js/app.js`
- `js/app.js` — all logic (clock, weather via OpenWeatherMap, news via rss2json proxy)
- `css/style.css` — all styling, responsive grid layout
- No framework, no bundler, no package.json, no CI

## Modifying

- News sources: edit `CONFIG.NEWS_FEEDS` array in `js/app.js`
- Unit toggle: click location pin icon → Celsius/Fahrenheit
- No lint/typecheck/test commands exist — verify by opening in browser
