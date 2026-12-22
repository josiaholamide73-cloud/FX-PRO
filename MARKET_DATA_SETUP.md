# FX PRO market-data worker

This worker keeps the Twelve Data API key off the public website and returns correctly inverted USD/EUR candles.

## Setup

1. Create a Cloudflare Worker and paste in the contents of `worker.js`.
2. In the Worker settings, add a **Secret** named `TWELVEDATA_API_KEY` with your own Twelve Data API key. Never put the key in `index.html`, GitHub, or a public message.
3. Deploy the Worker and copy its public `workers.dev` URL.
4. In `index.html`, replace `https://YOUR-WORKER.workers.dev` in `MARKET_DATA_API` with that URL.
5. Commit the change and reload the FX PRO website.

## Data and price direction

The provider returns EUR/USD OHLC candles. The worker converts each candle into actual USD/EUR values:

- USD/EUR open = 1 / EUR/USD open
- USD/EUR high = 1 / EUR/USD low
- USD/EUR low = 1 / EUR/USD high
- USD/EUR close = 1 / EUR/USD close

The high/low swap is essential when inverting a pair. The frontend uses these values to determine candle direction: white when USD/EUR closes above its open, black when it closes below.

## Timeframes and refresh

Supported intervals: 1min, 5min, 15min, 30min, 1h, 4h, 1day and 1week. The website refreshes candle history every 60 seconds. REST candle updates are not tick-by-tick streaming; provider latency, available symbols, plan limits and data licensing depend on the Twelve Data account. Do not describe this REST chart as an exchange-executed trading feed.
