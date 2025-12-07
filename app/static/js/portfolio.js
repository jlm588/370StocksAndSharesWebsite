// static/js/portfolio.js

const apiKey = "8040VV40Wx3WLptxkKZlai_DJ2wpezu0";
window.stockCache = {};


/**
 * Fetch daily aggregates from Polygon.io and render a candlestick + SMA chart
 */

// https://api.polygon.io/v2/aggs/ticker/qwerty/range/1/day/2000-01-01/2025-01-01?adjusted=true&sort=asc&limit=5000&apiKey=8040VV40Wx3WLptxkKZlai_DJ2wpezu0 Example of invalid stock name
// https://api.polygon.io/v2/aggs/ticker/AAPL/range/1/day/2000-01-01/2025-01-01?adjusted=true&sort=asc&limit=5000&apiKey=8040VV40Wx3WLptxkKZlai_DJ2wpezu0 Example of valid response

/* Removes Stock Data from database using symbol passed in */
async function delete_stock(symbol)
{
    console.log("attempting to remove " + symbol + "From database");
    try {
    const response = await fetch("/api/delete_stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock_name: symbol })
    });

    const result = await response.json();

    if (!result.success) {
      console.error("Failed to delete stock:", result.message || result.error);
    }

    return result;
  } catch (err) {
    console.error("Error deleting stock:", err);
    return { success: false, error: err.message };
  }
}

/* Pushes stock data to data base using stockData passed in */
async function save_stock(stockData){
    try {
    const response = await fetch("/api/add_stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stock_name: stockData.ticker,
        stock_data: stockData.results
      })
    });

    const result = await response.json();
    if (!result.success) {
      console.error("Failed to save stock:", result.error);
    }

    return result;
  } catch (err) {
    console.error("Error saving stock:", err);
    return { success: false, error: err.message };
  }

}

/* Populates window.stockCache using what is in DATABASE */
async function load_stock() {
  try {
    // Fetch saved stocks for the current user
    const response = await fetch("/api/get_stocks");
    const result = await response.json();

    if (!result.success) {
      console.error("Failed to load stocks:", result.error);
      return;
    }
    const savedStocks = result.stocks || [];
    // Populate stockCache
    savedStocks.forEach(stock => {
      window.stockCache[stock.stock_name] = stock.stock_data;
    });

    console.log("Loaded stocks into stockCache:", window.stockCache);
    populate_window();

  } catch (err) {
    console.error("Error loading stocks:", err);
  }
}


/* Populates the window with stocks, using what is inside window.stockCache */
async function populate_window(){
    const container = document.getElementById("watchlist-container");
    const form = document.getElementById("add-form");
    for (const symbol in window.stockCache) {
        const data = window.stockCache[symbol];
        const newItem = document.createElement("div");
        // Dynamically Set colour of stock symbol based on close price
        const lastClose = data[data.length - 1].c;
        const prevClose = data[data.length - 2].c; // previous day
        if (lastClose > prevClose) {
            newItem.style.backgroundColor = "#438a43ff"; // light green
        } else if (lastClose < prevClose) {
            newItem.style.backgroundColor = "#8a4343ff"; // light red
        } else {
            newItem.style.backgroundColor = "#f0f0f0"; // neutral/light gray
        }
        newItem.classList.add("watchlist-item");
        newItem.addEventListener("click", async () => {
            const stockData = window.stockCache[symbol];
            graphPlotData(symbol, stockData); // assumes graphPlotData takes (symbol, aggs)
            window.currentSymbol = symbol;
        });
        const symbolSpan = document.createElement("span");
        symbolSpan.textContent = symbol;
        symbolSpan.classList.add("symbol");

        // Clicking the symbol plots its graph using cached data
        symbolSpan.addEventListener("click", async () => {
            const stockData = window.stockCache[symbol];
            graphPlotData(symbol, stockData); // graphPlotData takes (symbol, aggs)
            window.currentSymbol = symbol;
        });
        const openSpan = document.createElement("span");
        openSpan.textContent = `Open: ${data[data.length - 1].o}`;
        openSpan.classList.add("stock-info");

        // --- Close price ---
        const closeSpan = document.createElement("span");
        closeSpan.textContent = `Close: ${data[data.length - 1].c}`;
        closeSpan.classList.add("stock-info");

        // -- High price --
        const highSpan = document.createElement("span");
        highSpan.textContent = `High: ${data[data.length - 1].h}`;
        highSpan.classList.add("stock-info");

        // -- Low price --
        const lowSpan = document.createElement("span");
        lowSpan.textContent = `Low: ${data[data.length - 1].l}`;
        lowSpan.classList.add("stock-info");

        // --- Remove button ---
        const removeBtn = document.createElement("button");
        const item_symbol = symbol;
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
      
            newItem.remove();
            delete window.stockCache[item_symbol];
            /* Make call to database to remove the symbol and stock */
            delete_stock(item_symbol);
        });
        // --- Append everything inline ---
        newItem.appendChild(symbolSpan);
        newItem.appendChild(openSpan);
        newItem.appendChild(closeSpan);
        newItem.appendChild(lowSpan);
        newItem.appendChild(highSpan);
        newItem.appendChild(removeBtn);

        // --- Add to container ---
        container.appendChild(newItem);
        form.reset();
    }
}

async function fetchStockData(symbol) {
  const start = "2000-01-01";
  const end = new Date().toISOString().split("T")[0];

  try {
    const url =
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/` +
      `${start}/${end}?adjusted=true&sort=asc&limit=5000&apiKey=${apiKey}`;

    const response = await fetch(url);
    const json = await response.json();
    const aggs = json.results || [];

    if (aggs.length === 0) {
      return {
        error: true,
        type: "noData",
        symbol
      };
    }

    // Database call, save json response 
    save_stock(json);

    return {
      error: false,
      data: aggs,
      symbol
    };

  } catch (err) {
    console.error("Error fetching data for", symbol, err);

    return {
      error: true,
      type: "exception",
      symbol,
      message: err.message
    };
  }
}

async function graphPlotData(symbol, aggs) {
  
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
      xaxis: { title: "Date", rangeslider: { visible: true } },
      yaxis: { title: "Price (USD)" },
      plot_bgcolor: "#f8f9fa",
      paper_bgcolor: "#f8f9fa",
    };

    Plotly.newPlot("chart", [candleTrace, sma20Trace, sma50Trace, sma200Trace], layout);
  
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


// STOCK TIPS FUNCTIONS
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
    // Function to get info (label, emoji, color) based on stock performance metric
function getCategoryInfo(category) {
    const info = {
        
        "Price Movement": { 
            word: "Price Movement", 
            emoji: "📈", 
            color: "#4CAF50" 
        },
        "Volatility": { 
            word: "Volatility", 
            emoji: "🌪️", 
            color: "#FF9800" 
        },
        "Market Cap": { 
            word: "Market Cap", 
            emoji: "🏦", 
            color: "#2196F3" 
        },
        "P/E Ratio": { 
            word: "P/E Ratio", 
            emoji: "📊", 
            color: "#9C27B0" 
        },
        "Dividend Yield": { 
            word: "Dividend Yield", 
            emoji: "💸", 
            color: "#00BCD4" 
        },
        "52-Week Range": { 
            word: "52-Week Range", 
            emoji: "🗓️", 
            color: "#F44336" 
        },
        "Trading Volume": { 
            word: "Trading Volume", 
            emoji: "📦", 
            color: "#795548" 
        },
        "EPS": { 
            word: "Earnings Per Share", 
            emoji: "💵", 
            color: "#607D8B" 
        },
        "Analyst Rating": { 
            word: "Analyst Rating", 
            emoji: "⭐", 
            color: "#E91E63" 
        },
        "Revenue Growth": { 
            word: "Revenue Growth", 
            emoji: "📚", 
            color: "#FF5722"
        }
    };
                                            // Default info if category not found
    return info[category] || { word: category || "Price Movement ", emoji: "📈", color: "#4CAF50" };
}
// Function to fetch tip from Flask API
async function fetchTipFromAPI(symbol) {
    try {
        const response = await fetch(`/api/stock_tip/${symbol}`);
        console.log("calling stock tip");
        
        const data = await response.json();
        console.log(data);
            
        if (response.ok) {
            return {
                category: data.category,
                tip: data.tip
            };
        } else {
            // API returned an error but with fallback tip
            return {
                category: data.category || "Price Movement",
                tip: data.tip || "Don't force a trade for fear of missing out. There will always be another"
            };
        }
    } catch (error) {
        console.error('Error fetching tip:', error);
        // Return fallback tip if API call fails completely
        return {
                category: "Price Movement",
                tip: "Don't force a trade for fear of missing out. There will always be another"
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
            const response = await fetch(`/api/stock_tip/${symbol}`);
            console.log("calling stock tip");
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
                category: "Price Movement",
                tip: "Don't force a trade for fear of missing out. There will always be another"
            });
            hideLoading();
        }
    }

    async function watchlist() {
        const container = document.getElementById("watchlist-container");
        const form = document.getElementById("add-form");

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const symbol = document.getElementById("symbol").value.trim().toUpperCase();
            if (!symbol) return;

            if ([...container.querySelectorAll(".watchlist-item span")].some(el => el.textContent === symbol)) {
                alert(`${symbol} already in your watchlist`);
                form.reset();
                return;
            }
        
            const result = await fetchStockData(symbol);

            if (result.error) {
                if (result.type === "noData") {
                    alert(`${symbol} is not a valid stock symbol`);
                }
                if (result.type === "exception") {
                    alert(`Failed to load ${symbol}: ${result.message}`);
                }
                return;
            }

            // valid data
            const data = result.data;
            window.currentSymbol = symbol;
            window.stockCache[symbol] = data;

            /*handle single append to window.stockCache*/
            const newItem = document.createElement("div");
            // Dynamically Set colour of stock symbol based on close price
            const lastClose = data[data.length - 1].c;
            const prevClose = data[data.length - 2].c; // previous day
            if (lastClose > prevClose) {
                newItem.style.backgroundColor = "#438a43ff"; // light green
            } else if (lastClose < prevClose) {
                newItem.style.backgroundColor = "#8a4343ff"; // light red
            } else {
                newItem.style.backgroundColor = "#f0f0f0"; // neutral/light gray
            }

            newItem.classList.add("watchlist-item");
            newItem.addEventListener("click", async () => {
                const stockData = window.stockCache[symbol];
                graphPlotData(symbol, stockData); // assumes graphPlotData takes (symbol, aggs)
                window.currentSymbol = symbol;
            });
            // --- Symbol ---
            const symbolSpan = document.createElement("span");
            symbolSpan.textContent = symbol;
            symbolSpan.classList.add("symbol");

            // Clicking the symbol plots its graph using cached data
            symbolSpan.addEventListener("click", async () => {
                const stockData = window.stockCache[symbol];
                graphPlotData(symbol, stockData); // assumes graphPlotData takes (symbol, aggs)
                window.currentSymbol = symbol;
            });

            // --- Open price ---
            const openSpan = document.createElement("span");
            openSpan.textContent = `Open: ${data[data.length - 1].o}`;
            openSpan.classList.add("stock-info");

            // --- Close price ---
            const closeSpan = document.createElement("span");
            closeSpan.textContent = `Close: ${data[data.length - 1].c}`;
            closeSpan.classList.add("stock-info");

            // -- High price --
            const highSpan = document.createElement("span");
            highSpan.textContent = `High: ${data[data.length - 1].h}`;
            highSpan.classList.add("stock-info");

            // -- Low price --
            const lowSpan = document.createElement("span");
            lowSpan.textContent = `Low: ${data[data.length - 1].l}`;
            lowSpan.classList.add("stock-info");

            // --- Remove button ---
            const removeBtn = document.createElement("button");
            removeBtn.textContent = "Remove";
            removeBtn.addEventListener("click", () => {
                newItem.remove();
                delete window.stockCache[symbol];
                delete_stock(symbol);
            });

            // --- Append everything inline ---
            newItem.appendChild(symbolSpan);
            newItem.appendChild(openSpan);
            newItem.appendChild(closeSpan);
            newItem.appendChild(lowSpan);
            newItem.appendChild(highSpan);
            newItem.appendChild(removeBtn);

            // --- Add to container ---
            container.appendChild(newItem);
            form.reset();

        });
    }
    
    /* Run These functions on page load */
    // loadInitialTip(); /* eating all the api calls per day */ 
    load_stock();
    watchlist();
});


