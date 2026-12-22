# FX PRO

A responsive currency dashboard focused on global reference exchange rates and the Nigerian naira.

## Features
- USD/NGN reference rate and a multi-currency converter
- Currency watchlist and cross-rate comparison
- Responsive layout with dark/light theme
- Five-minute automatic refresh
- White bullish and black bearish daily candles
- Local chart history collected by the browser as the app refreshes

## Data and limitations
The current-rate feed is provided by [Open ER API](https://open.er-api.com/). These are informational reference rates, not guaranteed bank, cash-market or executable trading quotes. Data may be delayed and availability depends on the provider.

Chart snapshots are stored locally in the visitor's browser. The chart starts building after the site is opened and refreshed; it does not claim to contain historical market data from before that time. Candle high/low values represent the observed snapshots collected during each day, not broker-grade intraday OHLC.

## Run locally
Open `index.html` in a modern browser with an internet connection.

## GitHub Pages
The workflow in `.github/workflows/pages.yml` publishes the static site when changes are pushed to `main`. In the repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** if it is not already selected.
