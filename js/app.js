// ===== Configuration =====
const CONFIG = {
    // Get your free API key from https://openweathermap.org/api
    WEATHER_API_KEY: 'YOUR_API_KEY_HERE',
    WEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5/weather',
    GEO_BASE_URL: 'https://api.openweathermap.org/geo/1.0',
    RSS2JSON_API: 'https://api.rss2json.com/v1/api.json',
    NEWS_FEEDS: [
        { url: 'https://feeds.bbci.co.uk/news/rss.xml', name: 'BBC News' },
        { url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml', name: 'NY Times' },
    ],
};

// ===== State =====
let state = {
    city: '',
    unit: 'metric',
    refreshTimer: null,
};

// ===== Utility =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== Clock =====
function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });
    const dateStr = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

    $('#timeDisplay').textContent = timeStr;
    $('#dateDisplay').textContent = dateStr;
    $('#timezoneBadge').textContent = tz.replace(/_/g, ' ');
}

function startClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

// ===== Weather =====
async function getCityFromIP() {
    try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        return data.city;
    } catch {
        return 'London';
    }
}

async function fetchWeather(city, units = 'metric') {
    if (!city || CONFIG.WEATHER_API_KEY === 'YOUR_API_KEY_HERE') {
        showWeatherError('Set your OpenWeatherMap API key in js/app.js (line 4)');
        return;
    }

    try {
        const url = `${CONFIG.WEATHER_BASE_URL}?q=${encodeURIComponent(city)}&units=${units}&appid=${CONFIG.WEATHER_API_KEY}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        $('#weatherLocation').textContent = `${data.name}, ${data.sys.country}`;
        $('#weatherTemp').textContent = `${Math.round(data.main.temp)}°`;
        $('#weatherDesc').textContent = data.weather[0].description;
        $('#weatherHumidity').textContent = `${data.main.humidity}%`;
        $('#weatherWind').textContent = `${Math.round(data.wind.speed * (units === 'imperial' ? 0.621 : 3.6))} km/h`;
        $('#weatherFeels').textContent = `${Math.round(data.main.feels_like)}°`;

        const iconCode = data.weather[0].icon;
        const emojiMap = {
            '01d': '☀️', '01n': '🌙',
            '02d': '⛅', '02n': '☁️',
            '03d': '☁️', '03n': '☁️',
            '04d': '☁️', '04n': '☁️',
            '09d': '🌧️', '09n': '🌧️',
            '10d': '🌦️', '10n': '🌧️',
            '11d': '⛈️', '11n': '⛈️',
            '13d': '❄️', '13n': '❄️',
            '50d': '🌫️', '50n': '🌫️',
        };
        $('#weatherIcon').textContent = emojiMap[iconCode] || '🌡️';
        $('#weatherContent').style.display = 'block';
        $('#weatherError').style.display = 'none';
    } catch (err) {
        showWeatherError(`Failed to load weather: ${err.message}`);
    }
}

function showWeatherError(msg) {
    $('#weatherContent').style.display = 'none';
    const el = $('#weatherError');
    el.textContent = msg;
    el.style.display = 'block';
}

async function initWeather() {
    state.city = state.city || await getCityFromIP();
    fetchWeather(state.city, state.unit);
}

// ===== News =====
async function fetchNews() {
    const list = $('#newsList');
    const now = new Date();
    $('#newsTime').textContent = `Updated ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;

    list.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Loading news...</p>
        </div>
    `;

    try {
        const urls = CONFIG.NEWS_FEEDS.map(f => `${CONFIG.RSS2JSON_API}?rss_url=${encodeURIComponent(f.url)}`);
        const responses = await Promise.all(urls.map(u => fetch(u).then(r => r.json())));

        const allItems = [];
        responses.forEach((data, i) => {
            if (data.status === 'ok' && data.items) {
                data.items.forEach(item => {
                    allItems.push({
                        title: item.title,
                        link: item.link,
                        source: CONFIG.NEWS_FEEDS[i].name,
                        pubDate: item.pubDate,
                    });
                });
            }
        });

        allItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
        const topItems = allItems.slice(0, 12);

        if (topItems.length === 0) {
            throw new Error('No articles found');
        }

        list.innerHTML = topItems.map(item => {
            const timeAgo = getTimeAgo(item.pubDate);
            return `
                <a href="${item.link}" target="_blank" rel="noopener" class="news-item">
                    <div class="news-item-title">${escapeHtml(item.title)}</div>
                    <div class="news-item-meta">
                        <span class="news-item-source">${item.source}</span>
                        <span>${timeAgo}</span>
                    </div>
                </a>
            `;
        }).join('');

        $('#newsError').style.display = 'none';
    } catch (err) {
        list.innerHTML = '';
        const el = $('#newsError');
        el.textContent = `Failed to load news: ${err.message}`;
        el.style.display = 'block';
    }
}

function getTimeAgo(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Modal =====
function openModal() {
    $('#cityInput').value = state.city;
    $$('.toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.unit === state.unit);
    });
    $('#locationModal').classList.add('active');
    setTimeout(() => $('#cityInput').focus(), 100);
}

function closeModal() {
    $('#locationModal').classList.remove('active');
}

function saveLocation() {
    const city = $('#cityInput').value.trim();
    if (city) {
        state.city = city;
        const activeUnit = document.querySelector('.toggle-btn.active');
        if (activeUnit) state.unit = activeUnit.dataset.unit;
        fetchWeather(state.city, state.unit);
    }
    closeModal();
}

// ===== Refresh =====
function refreshAll() {
    fetchWeather(state.city, state.unit);
    fetchNews();
}

// ===== Auto-refresh news =====
function startAutoRefresh() {
    if (state.refreshTimer) clearInterval(state.refreshTimer);
    state.refreshTimer = setInterval(fetchNews, 30 * 60 * 1000);
}

// ===== Init =====
function init() {
    startClock();
    initWeather();
    fetchNews();
    startAutoRefresh();

    // Event listeners
    $('#refreshBtn').addEventListener('click', refreshAll);
    $('#locationBtn').addEventListener('click', openModal);
    $('#modalClose').addEventListener('click', closeModal);
    $('#saveLocation').addEventListener('click', saveLocation);
    $('#locationModal').addEventListener('click', (e) => {
        if (e.target === $('#locationModal')) closeModal();
    });

    $$('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    $('#cityInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveLocation();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

document.addEventListener('DOMContentLoaded', init);
