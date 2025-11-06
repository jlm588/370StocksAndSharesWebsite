// static/js/portfolio.js

const apiKey = "8040VV40Wx3WLptxkKZlai_DJ2wpezu0";

/**
 * Fetch daily aggregates from Polygon.io and render a candlestick + SMA chart
 */
async function graphPlotData(symbol, start, end) {
  try {
    const url = `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${start}/${end}?adjusted=true&sort=asc&limit=5000&apiKey=${apiKey}`;
    const response = await fetch(url);
    const json = await response.json();

    const aggs = json.results || [];
    if (aggs.length === 0) {
      alert("No data found for " + symbol);
      return;
    }

    // Extract data arrays
    const openList = aggs.map(a => a.o);
    const highList = aggs.map(a => a.h);
    const lowList = aggs.map(a => a.l);
    const closeList = aggs.map(a => a.c);
    const timeList = aggs.map(a => new Date(a.t).toISOString().split("T")[0]);

    // --- Calculate SMAs ---
    function calcSMA(values, period) {
      const sma = [];
      for (let i = 0; i < values.length; i++) {
        if (i < period - 1) {
          sma.push(null);
        } else {
          const slice = values.slice(i - period + 1, i + 1);
          const avg = slice.reduce((sum, v) => sum + v, 0) / period;
          sma.push(avg);
        }
      }
      return sma;
    }

    const sma20 = calcSMA(closeList, 20);
    const sma50 = calcSMA(closeList, 50);
    const sma200 = calcSMA(closeList, 200);

    // --- Plotly traces ---
    const candleTrace = {
      x: timeList,
      open: openList,
      high: highList,
      low: lowList,
      close: closeList,
      type: "candlestick",
      name: `${symbol} Price`,
      increasing: { line: { color: "#28a745" } },
      decreasing: { line: { color: "#dc3545" } },
    };

    const sma20Trace = { x: timeList, y: sma20, mode: "lines", name: "SMA 20", line: { color: "#007bff", width: 1.5 } };
    const sma50Trace = { x: timeList, y: sma50, mode: "lines", name: "SMA 50", line: { color: "#ffc107", width: 1.5 } };
    const sma200Trace = { x: timeList, y: sma200, mode: "lines", name: "SMA 200", line: { color: "#6f42c1", width: 1.5 } };

    const layout = {
      title: `${symbol} Candlestick + SMA (20, 50, 200)`,
      xaxis: { title: "Date", rangeslider: { visible: false } },
      yaxis: { title: "Price (USD)" },
      plot_bgcolor: "#f8f9fa",
      paper_bgcolor: "#f8f9fa",
    };

    Plotly.newPlot("chart", [candleTrace, sma20Trace, sma50Trace, sma200Trace], layout);
  } catch (err) {
    console.error("Error fetching data for", symbol, err);
    alert("Error fetching data for " + symbol);
  }
}

/**
 * Optional: fetch the latest closing price (used if you expand watchlist logic)
 */
async function getPrice(symbol) {
  const today = new Date();
  const end = today.toISOString().split("T")[0];
  const start = new Date(today);
  start.setDate(start.getDate() - 5);
  const startStr = start.toISOString().split("T")[0];
  const url = `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${startStr}/${end}?adjusted=true&sort=desc&limit=1&apiKey=${apiKey}`;
  const response = await fetch(url);
  const json = await response.json();
  return json.results && json.results.length ? json.results[0].c : 0;
}
