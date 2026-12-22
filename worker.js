const ALLOWED_INTERVALS = new Set(["1min","5min","15min","30min","1h","4h","1day","1week"]);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (request.method !== "GET" || url.pathname !== "/api/candles") {
      return Response.json({ error: "Not found" }, { status: 404, headers: CORS });
    }
    if (!env.TWELVEDATA_API_KEY) {
      return Response.json({ error: "Market data is not configured: add TWELVEDATA_API_KEY as a Worker secret." }, { status: 503, headers: CORS });
    }
    const interval = url.searchParams.get("interval") || "1min";
    if (!ALLOWED_INTERVALS.has(interval)) {
      return Response.json({ error: "Unsupported timeframe." }, { status: 400, headers: CORS });
    }
    const endpoint = new URL("https://api.twelvedata.com/time_series");
    endpoint.search = new URLSearchParams({
      symbol: "EUR/USD",
      interval,
      outputsize: "500",
      order: "asc",
      timezone: "UTC",
      apikey: env.TWELVEDATA_API_KEY
    });
    try {
      const upstream = await fetch(endpoint.toString(), { headers: { "Accept": "application/json" } });
      const payload = await upstream.json();
      if (!upstream.ok || payload.status === "error" || !Array.isArray(payload.values)) {
        const message = payload.message || payload.code || "The market-data provider returned no candle data.";
        return Response.json({ error: String(message) }, { status: 502, headers: CORS });
      }
      const candles = payload.values.map(row => {
        const open = Number(row.open), high = Number(row.high);
        const low = Number(row.low), close = Number(row.close);
        const time = Math.floor(Date.parse(row.datetime.replace(" ", "T") + "Z") / 1000);
        if (![open, high, low, close, time].every(Number.isFinite) || Math.min(open, high, low, close) <= 0) return null;
        // Reciprocal OHLC: inversion swaps the high and low.
        return {
          time,
          open: 1 / open,
          high: 1 / low,
          low: 1 / high,
          close: 1 / close
        };
      }).filter(Boolean);
      candles.sort((a, b) => a.time - b.time);
      if (!candles.length) {
        return Response.json({ error: "The provider returned no valid candles for this interval." }, { status: 502, headers: CORS });
      }
      return Response.json({
        symbol: "USD/EUR",
        sourceSymbol: "EUR/USD",
        interval,
        candles,
        provider: "Twelve Data",
        note: "USD/EUR OHLC is calculated by taking reciprocal EUR/USD OHLC; high and low are swapped before inversion."
      }, { headers: CORS });
    } catch (error) {
      return Response.json({ error: "Could not reach the market-data provider." }, { status: 502, headers: CORS });
    }
  }
};
