//This chart shows the weekly price of several technology stocks from 2013 to 2018 relative to each stock's price on the highlighted date. Hover over the chart to change the date for comparison. Data: [Yahoo Finance](https://finance.yahoo.com/lookup)

// Global stocks data
let allStocksData = [];
let currentD3Transition = null; // Store d3 transition for reset

function generateMockStockData(symbol, startPrice, daysBack = 260) {
  // Generate mock historical data for custom stocks
  const data = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);
  
  let currentPrice = startPrice;
  for (let i = 0; i < daysBack; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    // Random walk for price
    currentPrice *= (1 + (Math.random() - 0.5) * 0.02);
    currentPrice = Math.max(currentPrice, startPrice * 0.5); // Prevent going too low
    
    data.push({
      Date: date,
      Close: currentPrice,
      Symbol: symbol
    });
  }
  return data;
}

function _date(value,htl){return(
htl.html`<div style="display: flex; min-height: 33px; font: 12px sans-serif; align-items: center;">${value.toLocaleString("en", {timeZone: "UTC", month: "long", day: "numeric", year: "numeric"})}</div>`
)}

function _value(d3,stocks)
{
  // Specify the chart’s dimensions.
  const width = 1300;
  const height = 600;
  const marginTop = 20;
  const marginRight = 40;
  const marginBottom = 30;
  const marginLeft = 40;

  // Create the horizontal time scale.
  const x = d3.scaleUtc()
      .domain(d3.extent(stocks, d => d.Date))
      .range([marginLeft, width - marginRight])
      .clamp(true)

  // Normalize the series with respect to the value on the first date. Note that normalizing
  // the whole series with respect to a different date amounts to a simple vertical translation,
  // thanks to the logarithmic scale! See also https://observablehq.com/@d3/change-line-chart
  const series = d3.groups(stocks, d => d.Symbol).map(([key, values]) => {
    const v = values[0].Close;
    return {key, values: values.map(({Date, Close}) => ({Date, value: Close / v}))};
  });

  // Create the vertical scale. For each series, compute the ratio *s* between its maximum and
  // minimum values; the path is going to move between [1 / s, 1] when the reference date
  // corresponds to its maximum and [1, s] when it corresponds to its minimum. To have enough
  // room, the scale is based on the series that has the maximum ratio *k*  (in this case, AMZN).
  const k = d3.max(series, ({values}) => d3.max(values, d => d.value) / d3.min(values, d => d.value));
  const y = d3.scaleLog()
      .domain([1 / k, k])
      .rangeRound([height - marginBottom, marginTop])

  // Create a color scale to identify series.
  const z = d3.scaleOrdinal(d3.schemeCategory10).domain(series.map(d => d.Symbol));

  // For each given series, the update function needs to identify the date—closest to the current
  // date—that actually contains a value. To do this efficiently, it uses a bisector:
  const bisect = d3.bisector(d => d.Date).left;

  // Create the SVG container.
  const svg = d3.create("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", [0, 0, width, height])
      .attr("style", "max-width: 100%; height: auto; -webkit-tap-highlight-color: transparent;");

  // Create the axes and central rule.
  svg.append("g")
      .attr("transform", `translate(0,${height - marginBottom})`)
      .call(d3.axisBottom(x).ticks(width / 80).tickSizeOuter(0))
      .call(g => g.select(".domain").remove());

  svg.append("g")
      .attr("transform", `translate(${marginLeft},0)`)
      .call(d3.axisLeft(y)
          .ticks(null, x => +x.toFixed(6) + "×"))
      .call(g => g.selectAll(".tick line").clone()
          .attr("stroke-opacity", d => d === 1 ? null : 0.2)
          .attr("x2", width - marginLeft - marginRight))
      .call(g => g.select(".domain").remove());
  
  const rule = svg.append("g")
    .append("line")
      .attr("y1", height)
      .attr("y2", 0)
      .attr("stroke", "black");

  // Create a line and a label for each series.
  const serie = svg.append("g")
    .style("font", "bold 10px sans-serif")
    .selectAll("g")
    .data(series)
    .join("g");

  const line = d3.line()
      .x(d => x(d.Date))
      .y(d => y(d.value));

  serie.append("path")
      .attr("fill", "none")
      .attr("stroke-width", 1.5)
      .attr("stroke-linejoin", "round")
      .attr("stroke-linecap", "round")
      .attr("stroke", d => z(d.key))
      .attr("d", d => line(d.values));

  serie.append("text")
      .datum(d => ({key: d.key, value: d.values[d.values.length - 1].value}))
      .attr("fill", d => z(d.key))
      .attr("paint-order", "stroke")
      .attr("stroke", "white")
      .attr("stroke-width", 3)
      .attr("x", x.range()[1] + 3)
      .attr("y", d => y(d.value))
      .attr("dy", "0.35em")
      .text(d => d.key);

  // Define the update function, that translates each of the series vertically depending on the
  // ratio between its value at the current date and the value at date 0. Thanks to the log
  // scale, this gives the same result as a normalization by the value at the current date.
  function update(date) {
    date = d3.utcDay.round(date);
    rule.attr("transform", `translate(${x(date) + 0.5},0)`);
    serie.attr("transform", ({values}) => {
      const i = bisect(values, date, 0, values.length - 1);
      return `translate(0,${y(1) - y(values[i].value / values[0].value)})`;
    });
    svg.property("value", date).dispatch("input"); // for viewof compatibility
  }

  // Create the introductory animation. It repeatedly calls the update function for dates ranging
  // from the last to the first date of the x scale.
  currentD3Transition = d3.transition()
      .ease(d3.easeCubicOut)
      .duration(150000)
      .tween("date", () => {
        const i = d3.interpolateDate(x.domain()[0], x.domain()[1]);
        return t => update(i(t));
      });

  // When the user mouses over the chart, update it according to the date that is
  // referenced by the horizontal position of the pointer.
  svg.on("mousemove touchmove", function(event) {
    update(x.invert(d3.pointer(event, this)[0]));
    // d3.event.preventDefault();
  });

  // Sets the date to the start of the x axis. This is redundant with the transition above;
  // uncomment if you want to remove the transition.
  // update(x.domain()[0]);
  
  return svg.node();
}

async function _stocks(FileAttachment){
  // Load original stock files
  const originalStocks = await Promise.all([
    FileAttachment("AAPL.csv").csv({typed: true}).then((values) => ["AAPL", values]),
    FileAttachment("AMZN.csv").csv({typed: true}).then((values) => ["AMZN", values]),
    FileAttachment("GOOG.csv").csv({typed: true}).then((values) => ["GOOG", values]),
    FileAttachment("IBM.csv").csv({typed: true}).then((values) => ["IBM", values]),
    FileAttachment("MSFT.csv").csv({typed: true}).then((values) => ["MSFT", values]),
  ]);
  
  // Combine with custom stocks if they exist
  let allStocks = originalStocks.flatMap(([Symbol, values]) => 
    values.map(d => ({Symbol, ...d}))
  );
  
  // Add custom stocks data
  if (window.customStocksData) {
    for (const [symbol, data] of Object.entries(window.customStocksData)) {
      allStocks = allStocks.concat(data);
    }
  }
  
  return allStocks;
}

function _7(Plot,d3,stocks){return(
Plot.plot({
  y: {
    type: "log",
    grid: true,
    label: "Change in price (%)",
    tickFormat: ((f) => (x) => f((x - 1) * 100))(d3.format("+d"))
  },
  marks: [
    Plot.ruleY([1]),
    Plot.lineY(stocks, Plot.normalizeY({x: "Date", y: "Close", stroke: "Symbol"}))
  ]
})
)}

// Portfolio tracking
let portfolio = {
  money: 1500,
  stocks: {
    AAPL: { shares: 0, avgPrice: 0 },
    AMZN: { shares: 0, avgPrice: 0 },
    GOOG: { shares: 0, avgPrice: 0 },
    IBM: { shares: 0, avgPrice: 0 },
    MSFT: { shares: 0, avgPrice: 0 }
  },
  customStocks: [],
  currentPrices: {}
};

function addCustomStock(symbol, startPrice) {
  if (portfolio.stocks[symbol]) {
    alert(`${symbol} already exists in portfolio`);
    return false;
  }
  
  if (!symbol || symbol.trim() === '') {
    alert('Please enter a valid stock symbol');
    return false;
  }
  
  if (startPrice <= 0) {
    alert('Price must be greater than 0');
    return false;
  }
  
  const upperSymbol = symbol.toUpperCase();
  portfolio.stocks[upperSymbol] = { shares: 0, avgPrice: 0 };
  portfolio.customStocks.push(upperSymbol);
  
  // Generate mock data and add to all stocks
  const mockData = generateMockStockData(upperSymbol, startPrice);
  allStocksData = allStocksData.concat(mockData);
  
  // Store in global custom stocks data for file attachment simulation
  if (!window.customStocksData) {
    window.customStocksData = {};
  }
  window.customStocksData[upperSymbol] = mockData;
  
  // Add to fileAttachments map if available
  if (globalFileAttachments) {
    globalFileAttachments.set(`${upperSymbol}.csv`, {
      url: null,
      mimeType: "text/csv",
      data: mockData,
      toString() { return `custom:${upperSymbol}`; }
    });
  }
  
  console.log(`Added custom stock: ${upperSymbol} at $${startPrice.toFixed(2)}`);
  return upperSymbol;
}

function money(m) {
  const remaining = portfolio.money - m;
  return remaining;
}

function stock(s) {
  const amount = portfolio.stocks[s]?.shares || 0;
  return amount;
}

function updateMoneyDisplay() {
  const moneyDisplay = document.getElementById('money-display');
  if (moneyDisplay) {
    moneyDisplay.innerHTML = `Money: $${portfolio.money.toFixed(2)}`;
  }
}

function buyStock(symbol, price, shares = 1) {
  const cost = price * shares;
  
  if (portfolio.money < cost) {
    alert(`Insufficient funds! Need $${cost.toFixed(2)}, have $${portfolio.money.toFixed(2)}`);
    return false;
  }
  
  if (!portfolio.stocks[symbol]) {
    portfolio.stocks[symbol] = { shares: 0, avgPrice: 0 };
  }
  
  const existingShares = portfolio.stocks[symbol].shares;
  const existingCost = portfolio.stocks[symbol].avgPrice * existingShares;
  
  // Calculate new average price
  const totalShares = existingShares + shares;
  portfolio.stocks[symbol].avgPrice = (existingCost + cost) / totalShares;
  portfolio.stocks[symbol].shares = totalShares;
  portfolio.money -= cost;
  
  updateMoneyDisplay();
  console.log(`Bought ${shares} shares of ${symbol} at $${price.toFixed(2)}`);
  return true;
}

function sellStock(symbol, price, shares = 1) {
  if (!portfolio.stocks[symbol] || portfolio.stocks[symbol].shares < shares) {
    alert(`Insufficient shares of ${symbol}! You have ${portfolio.stocks[symbol]?.shares || 0} shares`);
    return false;
  }
  
  const proceeds = price * shares;
  portfolio.stocks[symbol].shares -= shares;
  portfolio.money += proceeds;
  
  // Reset average price if no shares left
  if (portfolio.stocks[symbol].shares === 0) {
    portfolio.stocks[symbol].avgPrice = 0;
  }
  
  updateMoneyDisplay();
  console.log(`Sold ${shares} shares of ${symbol} at $${price.toFixed(2)}`);
  return true;
}

// Global reference to fileAttachments for custom stock integration
let globalFileAttachments = null;

// Global reference to runtime for reset functionality
let globalRuntime = null;

export default function define(runtime, observer) {
  // Store runtime reference globally
  globalRuntime = runtime;

  // Add the money display
  const div = document.createElement('div');
  div.id = 'money-display';
  div.style.fontSize = '20px';
  div.style.marginBottom = '10px';
  div.style.fontWeight = 'bold';
  div.style.color = '#000000';
  div.innerHTML = `Money: $${portfolio.money.toFixed(2)}`;
  document.body.appendChild(div);

  // Add reset/stop button
  const resetBtn = document.createElement('button');
  resetBtn.textContent = 'Reset Chart';
  resetBtn.style.padding = '10px 20px';
  resetBtn.style.backgroundColor = '#e67e22';
  resetBtn.style.color = 'white';
  resetBtn.style.border = 'none';
  resetBtn.style.borderRadius = '4px';
  resetBtn.style.cursor = 'pointer';
  resetBtn.style.fontSize = '14px';
  resetBtn.style.fontWeight = 'bold';
  resetBtn.style.marginBottom = '10px';
  resetBtn.onclick = () => {
    if (confirm('Reset the chart to its original state?')) {
      resetSimulation();
    }
  };
  document.body.appendChild(resetBtn);

  // Create stock trading panel
  const tradePanel = document.createElement('div');
  tradePanel.style.marginBottom = '20px';
  tradePanel.style.padding = '15px';
  tradePanel.style.backgroundColor = '#ecf0f1';
  tradePanel.style.borderRadius = '5px';
  tradePanel.style.maxWidth = '400px';
  
  const title = document.createElement('h3');
  title.textContent = 'Stock Trading';
  title.style.marginTop = '0';
  tradePanel.appendChild(title);
  
  // Symbol selector
  const symbolLabel = document.createElement('label');
  symbolLabel.textContent = 'Symbol: ';
  symbolLabel.style.marginRight = '5px';
  
  const symbolSelect = document.createElement('select');
  symbolSelect.id = 'stock-symbol';
  symbolSelect.style.marginRight = '10px';
  const symbols = ['AAPL', 'AMZN', 'GOOG', 'IBM', 'MSFT'];
  symbols.forEach(sym => {
    const option = document.createElement('option');
    option.value = sym;
    option.textContent = sym;
    symbolSelect.appendChild(option);
  });
  
  const symbolContainer = document.createElement('div');
  symbolContainer.style.marginBottom = '10px';
  symbolContainer.appendChild(symbolLabel);
  symbolContainer.appendChild(symbolSelect);
  tradePanel.appendChild(symbolContainer);
  
  // Shares input
  const sharesLabel = document.createElement('label');
  sharesLabel.textContent = 'Shares: ';
  sharesLabel.style.marginRight = '5px';
  
  const sharesInput = document.createElement('input');
  sharesInput.type = 'number';
  sharesInput.id = 'stock-shares';
  sharesInput.value = '1';
  sharesInput.min = '1';
  sharesInput.style.width = '60px';
  sharesInput.style.marginRight = '10px';
  
  const sharesContainer = document.createElement('div');
  sharesContainer.style.marginBottom = '10px';
  sharesContainer.appendChild(sharesLabel);
  sharesContainer.appendChild(sharesInput);
  tradePanel.appendChild(sharesContainer);
  
  // Buttons container
  const buttonContainer = document.createElement('div');
  buttonContainer.style.display = 'flex';
  buttonContainer.style.gap = '10px';
  
  const buyBtn = document.createElement('button');
  buyBtn.textContent = 'Buy';
  buyBtn.style.padding = '8px 16px';
  buyBtn.style.backgroundColor = '#27ae60';
  buyBtn.style.color = 'white';
  buyBtn.style.border = 'none';
  buyBtn.style.borderRadius = '4px';
  buyBtn.style.cursor = 'pointer';
  buyBtn.style.fontSize = '14px';
  buyBtn.onclick = () => {
    // For demo: use a fixed price (in real app, use current market price from stocks data)
    const demoPrice = 150; // placeholder
    buyStock(symbolSelect.value, demoPrice, parseInt(sharesInput.value));
  };
  
  const sellBtn = document.createElement('button');
  sellBtn.textContent = 'Sell';
  sellBtn.style.padding = '8px 16px';
  sellBtn.style.backgroundColor = '#e74c3c';
  sellBtn.style.color = 'white';
  sellBtn.style.border = 'none';
  sellBtn.style.borderRadius = '4px';
  sellBtn.style.cursor = 'pointer';
  sellBtn.style.fontSize = '14px';
  sellBtn.onclick = () => {
    const demoPrice = 150; // placeholder
    sellStock(symbolSelect.value, demoPrice, parseInt(sharesInput.value));
  };
  
  buttonContainer.appendChild(buyBtn);
  buttonContainer.appendChild(sellBtn);
  tradePanel.appendChild(buttonContainer);

  // Add custom stock section
  const addStockDiv = document.createElement('div');
  addStockDiv.style.marginTop = '20px';
  addStockDiv.style.paddingTop = '15px';
  addStockDiv.style.borderTop = '1px solid #bdc3c7';
  
  const addStockTitle = document.createElement('h4');
  addStockTitle.textContent = 'Add Custom Stock';
  addStockTitle.style.marginTop = '0';
  addStockDiv.appendChild(addStockTitle);
  
  // Custom stock symbol input
  const customSymbolLabel = document.createElement('label');
  customSymbolLabel.textContent = 'Symbol: ';
  customSymbolLabel.style.marginRight = '5px';
  
  const customSymbolInput = document.createElement('input');
  customSymbolInput.type = 'text';
  customSymbolInput.id = 'custom-symbol';
  customSymbolInput.placeholder = 'e.g., TSLA';
  customSymbolInput.style.marginRight = '10px';
  customSymbolInput.style.width = '80px';
  
  const customSymbolContainer = document.createElement('div');
  customSymbolContainer.style.marginBottom = '10px';
  customSymbolContainer.appendChild(customSymbolLabel);
  customSymbolContainer.appendChild(customSymbolInput);
  addStockDiv.appendChild(customSymbolContainer);
  
  // Custom stock price input
  const customPriceLabel = document.createElement('label');
  customPriceLabel.textContent = 'Start Price: ';
  customPriceLabel.style.marginRight = '5px';
  
  const customPriceInput = document.createElement('input');
  customPriceInput.type = 'number';
  customPriceInput.id = 'custom-price';
  customPriceInput.placeholder = '0.00';
  customPriceInput.value = '100';
  customPriceInput.min = '0.01';
  customPriceInput.style.width = '80px';
  customPriceInput.style.marginRight = '10px';
  
  const customPriceContainer = document.createElement('div');
  customPriceContainer.style.marginBottom = '10px';
  customPriceContainer.appendChild(customPriceLabel);
  customPriceContainer.appendChild(customPriceInput);
  addStockDiv.appendChild(customPriceContainer);
  
  // Add stock button
  const addStockBtn = document.createElement('button');
  addStockBtn.textContent = 'Add Stock';
  addStockBtn.style.padding = '8px 16px';
  addStockBtn.style.backgroundColor = '#3498db';
  addStockBtn.style.color = 'white';
  addStockBtn.style.border = 'none';
  addStockBtn.style.borderRadius = '4px';
  addStockBtn.style.cursor = 'pointer';
  addStockBtn.style.fontSize = '14px';
  addStockBtn.onclick = () => {
    const symbol = customSymbolInput.value.toUpperCase();
    const price = parseFloat(customPriceInput.value);
    
    if (addCustomStock(symbol, price)) {
      // Add to symbol select dropdown
      const option = document.createElement('option');
      option.value = symbol;
      option.textContent = symbol;
      symbolSelect.appendChild(option);
      
      // Update the chart by refreshing it
      updateChart();
      
      // Clear inputs
      customSymbolInput.value = '';
      customPriceInput.value = '100';
      
      alert(`${symbol} added successfully!`);
    }
  };
  
  addStockDiv.appendChild(addStockBtn);
  tradePanel.appendChild(addStockDiv);
  
  document.body.appendChild(tradePanel);

  const main = runtime.module();
  function toString() { return this.url; }

  const fileAttachments = new Map([
    ["GOOG.csv", {url: new URL("/static/csv/3ca44f93993f84575ab5461b4097d37b814438266e8cfe8774f70882f49bb289143c190963a158e8dc886989433af1161798ba76f2f4b36d17cc7150cba94477.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["IBM.csv", {url: new URL("/static/csv/c56b9e232d72bf1df96ca3eeca37e29e811adb72f49d943659a0006c015e74d2c429186d9dca251060784f364eb2a16fd39584695d523588bdcb87e4d9eac650.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["AAPL.csv", {url: new URL("/static/csv/3ccff97fd2d93da734e76829b2b066eafdaac6a1fafdec0faf6ebc443271cfc109d29e80dd217468fcb2aff1e6bffdc73f356cc48feb657f35378e6abbbb63b9.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["AMZN.csv", {url: new URL("/static/csv/51ef8c06edd5d139385ad9477c0a42cbf0152f5a4facf30a52d5eaa3ce4debecf1114c4a51199e734274e4411ec8149ffdd0d094cd334095cf8f2a004fc90d44.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["MSFT.csv", {url: new URL("/static/csv/a3a40558b8a2590e24ccfa34bd62710fbbbe31badd5ad593b7b897b043180a95ae018de2d4e8c92af37cb21395abde4462c3291223ea0652baccfd04db91a749.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  
  // Store reference globally for custom stock additions
  globalFileAttachments = fileAttachments;


  function runtimeExe(main){
    main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
    main.variable(observer("date")).define("date", ["value","htl"], _date);
    main.variable(observer("viewof value")).define("viewof value", ["d3","stocks"], _value);
    main.variable(observer("value")).define("value", ["Generators", "viewof value"], (G, _) => G.input(_));
    main.variable(observer("stocks")).define("stocks", ["FileAttachment"], _stocks);
    main.variable(observer()).define(["Plot","d3","stocks"], _7);

    //when chart is reset this main is now the new main
    return main;
  }

  runtimeExe(main);

  function resetSimulation() {
  console.log('Terminating d3 transition and runtime, starting new ones');
  
  // Terminate the current d3 transition
  if (currentD3Transition) {
    currentD3Transition.interrupt();
    console.log('D3 transition terminated');
    currentD3Transition = null;
  }
  
  if (globalRuntime) {
    // Terminate the current runtime
    globalRuntime.dispose();
    console.log('Runtime terminated');
    
    // Create a new runtime instance
    const newRuntime = new Runtime();
    globalRuntime = newRuntime;
    console.log('New runtime created');
    
    // Re-initialize with the define function
    define(newRuntime, (name) => {
      console.log('New observer initialized for:', name);
    });

    runtimeExe(newRuntime.module())
  }

  
  // Create chart container for dynamic updates
  const chartContainer = document.createElement('div');
  chartContainer.id = 'chart-container';
  document.body.appendChild(chartContainer);
  
  // Capture stocks data once it's loaded and initialize chart
  main.variable().define(null, ["stocks"], (stocks) => {
    if (stocks && stocks.length > 0) {
      allStocksData = stocks;
      const chart = _value(d3, allStocksData);
      const container = document.getElementById('chart-container');
      if (container) {
        container.innerHTML = '';
        container.appendChild(chart);
      }
    }
    return stocks;
  });
  
  return main;
  }
}
