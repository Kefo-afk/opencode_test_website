# Dashboard Website

A modern, lightweight dashboard displaying real-time clock, weather, and news headlines.

## Features

- **Clock**: Live digital clock with date, auto-detects your timezone
- **Weather**: Current weather from OpenWeatherMap, auto-detects your city via IP
- **News**: Top headlines from BBC News and NY Times via RSS feeds

## Setup

### 1. Get a free OpenWeatherMap API key

1. Go to https://openweathermap.org/api
2. Sign up for a free account
3. Navigate to "API Keys" in your account dashboard
4. Copy your API key

### 2. Add the API key

Open `js/app.js` and replace `YOUR_API_KEY_HERE` on line 4:

```js
WEATHER_API_KEY: 'your-actual-api-key-here',
```

### 3. Open the website

Simply double-click `index.html` to open in your browser, or use a local server:

```bash
# Python
python -m http.server 8080

# Node.js
npx serve
```

Then visit `http://localhost:8080`.

## Customization

### Change news sources

Edit the `NEWS_FEEDS` array in `js/app.js`:

```js
NEWS_FEEDS: [
    { url: 'https://feeds.bbci.co.uk/news/rss.xml', name: 'BBC News' },
    { url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml', name: 'NY Times' },
],
```

### Change temperature unit

Click the location button (pin icon) in the header and toggle between Celsius/Fahrenheit.

## Tech Stack

- Plain HTML, CSS, JavaScript
- No build tools or dependencies
- OpenWeatherMap API (weather)
- rss2json.com (RSS-to-JSON proxy for CORS)
