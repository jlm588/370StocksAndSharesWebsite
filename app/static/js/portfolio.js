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

document.addEventListener("DOMContentLoaded", function() {
    const tipCategory = document.getElementById("tipCategory");
    const tipDisplay = document.getElementById("tipDisplay");
    const newTipBtn = document.getElementById("newTipBtn");
    const copyTipBtn = document.getElementById("copyTipBtn");
    const loadingIndicator = document.getElementById("loadingIndicator");
    const apiError = document.getElementById("apiError");

    let currentTip = null;

    // Function to display a tip
    function displayTip(tip) {
        if (tip) {
            const cat = getCategoryInfo(tip.category);
            // Show word and emoji together
            tipCategory.textContent = `${cat.word} ${cat.emoji}`;
            tipCategory.style.backgroundColor = cat.color;
            tipDisplay.textContent = tip.tip;
            // store both original category and enriched info
            currentTip = Object.assign({}, tip, { displayCategory: cat });
        }
    }

    // Function to get info (word, emoji, color) based on category
    function getCategoryInfo(category) {
        const info = {
            "Budgeting": { word: "Budgeting", emoji: "🧾", color: "#4CAF50" },
            "Saving": { word: "Saving", emoji: "💰", color: "#2196F3" },
            "Investing": { word: "Investing", emoji: "📈", color: "#FF9800" },
            "Emergency Funds": { word: "Emergency Funds", emoji: "🚨", color: "#F44336" },
            "Debt Management": { word: "Debt Management", emoji: "🪙", color: "#9C27B0" },
            "Retirement Planning": { word: "Retirement Planning", emoji: "🏖️", color: "#00BCD4" },
            "Credit Management": { word: "Credit Management", emoji: "💳", color: "#795548" },
            "Tax Planning": { word: "Tax Planning", emoji: "🧾", color: "#607D8B" },
            "Financial Goals": { word: "Financial Goals", emoji: "🎯", color: "#E91E63" },
            "Financial Basics": { word: "Financial Basics", emoji: "📚", color: "#FF5722" }
        };

        // Default info if category not found
        return info[category] || { word: category || "Financial Basics", emoji: "📚", color: "#607D8B" };
    }

    // Function to fetch tip from Flask API
    async function fetchTipFromAPI() {
        try {
            const response = await fetch('/api/financial_tip');
            const data = await response.json();
            
            if (response.ok) {
                return {
                    category: data.category,
                    tip: data.tip
                };
            } else {
                // API returned an error but with fallback tip
                return {
                    category: data.category || "Financial Basics",
                    tip: data.tip || "Track your expenses weekly to spot unnecessary spending."
                };
            }
        } catch (error) {
            console.error('Error fetching tip:', error);
            // Return fallback tip if API call fails completely
            return {
                category: "Financial Basics",
                tip: "Track your expenses weekly to spot unnecessary spending."
            };
        }
    }

    // Function to show loading state
    function showLoading() {
        loadingIndicator.style.display = "block";
        apiError.style.display = "none";
        tipCategory.textContent = "";
        tipDisplay.textContent = "";
    }

    // Function to hide loading state
    function hideLoading() {
        loadingIndicator.style.display = "none";
    }

    // Function to show error
    function showError(message) {
        apiError.textContent = message;
        apiError.style.display = "block";
        loadingIndicator.style.display = "none";
    }

    // Event listener for New Tip button
    if (newTipBtn) {
    newTipBtn.addEventListener("click", async function() {
        showLoading();
        const symbol = window.currentSymbol || "AAPL";

        try {
            const response = await fetch(`/portfolio_tip?symbol=${symbol}`);
            const data = await response.json();

            displayTip(data);
        } catch (error) {
            showError("Failed to load tip. Please try again.");
        } finally {
            hideLoading();
        }
    });
}


    // Event listener for Copy Tip button
    if (copyTipBtn) {
        copyTipBtn.addEventListener("click", function() {
            if (currentTip && tipDisplay.textContent) {
                const disp = currentTip.displayCategory || { word: currentTip.category, emoji: '' };
                const tipText = `${disp.word} ${disp.emoji}: ${currentTip.tip}`;
                
                // Use modern clipboard API if available
                if (navigator.clipboard && window.isSecureContext) {
                    navigator.clipboard.writeText(tipText).then(() => {
                        // Show feedback
                        const originalText = copyTipBtn.textContent;
                        copyTipBtn.textContent = "Copied!";
                        setTimeout(() => {
                            copyTipBtn.textContent = originalText;
                        }, 2000);
                    }).catch(() => {
                        fallbackCopyTextToClipboard(tipText);
                    });
                } else {
                    fallbackCopyTextToClipboard(tipText);
                }
            }
        });
    }

    // Fallback copy function for older browsers
    function fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";

        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            document.execCommand('copy');
            const originalText = copyTipBtn.textContent;
            copyTipBtn.textContent = "Copied!";
            setTimeout(() => {
                copyTipBtn.textContent = originalText;
            }, 2000);
        } catch (err) {
            alert("Failed to copy tip to clipboard");
        }

        document.body.removeChild(textArea);
    }

    // Display initial tip when page loads
    async function loadInitialTip() {
        showLoading();
        try {
            const tip = await fetchTipFromAPI();
            displayTip(tip);
            hideLoading();
        } catch (error) {
            showError("Failed to load initial tip.");
            // Show a fallback tip even if API fails
            displayTip({
                category: "Financial Basics",
                tip: "Track your expenses weekly to spot unnecessary spending."
            });
            hideLoading();
        }
    }

    // Load initial tip
    loadInitialTip();
});
