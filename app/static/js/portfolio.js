// import { restClient } from '@massive.com/client-js';
// const apiKey = "8040VV40Wx3WLptxkKZlai_DJ2wpezu0";


// async function buildWatchlist() {
//   const stockList = [];
  
//   while (true) {
//     const stock = prompt("\nEnter a stock name or q to finish\n");
//     if (!stock || stock.toLowerCase() === 'q') break;
//     stockList.push(stock)
//   }

//   const watchList = {};
//   for (const stock of stockList) {
//     watchList[stock] = 0;
//   }

//   // Fetch prices asynchronously
//   for (const stock of stockList) {
//     try {
//       watchList[stock] = await getPrice(stock);
//     } catch (e) {
//       console.error(`Error fetching price for ${stock}:`, e);
//       watchList[stock] = "Error";
//     }
//   }

//   console.log("\nYour watchlist:\n");
//   for (const [stock, price] of Object.entries(watchList)) {
//     console.log(`${stock} : $${price}`);
//   }

//   return watchList;
// }

// /**
//  * Fetch stock data from Polygon and render a Plotly candlestick chart.
//  * @param {string} symbol - Stock ticker (e.g., "AAPL")
//  * @param {string} start  - Start date (YYYY-MM-DD)
//  * @param {string} end    - End date (YYYY-MM-DD)
//  */
// export async function graphPlotData(symbol, start, end) {
//   try {
//     const response = await rest.stocks.aggregates(
//       symbol,
//       1,
//       'day',
//       start,
//       end,
//       { limit: 5000 }
//     );

//     const aggs = response.results || [];

//     const openList  = aggs.map(a => a.o);
//     const highList  = aggs.map(a => a.h);
//     const lowList   = aggs.map(a => a.l);
//     const closeList = aggs.map(a => a.c);
//     const timeList  = aggs.map(a => new Date(a.t).toISOString());

//     const trace = {
//       x: timeList,
//       open: openList,
//       high: highList,
//       low: lowList,
//       close: closeList,
//       type: 'candlestick',
//       name: `${symbol} Market Data`
//     };

//     const layout = {
//       title: `${symbol} Market Data`,
//       xaxis: { title: 'Date' },
//       yaxis: { title: 'Price (USD)' }
//     };

//     // Renders into a <div id="chart"></div>
//     Plotly.newPlot('chart', [trace], layout);

//     return { trace, layout };
//   } catch (err) {
//     console.error('Error fetching data for', symbol, err);
//     return null;
//   }
// }

// /**
//  * Fetches the previous day's closing price for a stock.
//  * @param {string} symbol - Stock ticker (e.g., "AAPL")
//  * @returns {Promise<number>} - The last closing price or 0 if unavailable
//  */
// export async function getPrice(symbol) {
//   try {
//     const yesterday = new Date();
//     yesterday.setDate(yesterday.getDate() - 1);
//     const dateStr = yesterday.toISOString().split('T')[0];

//     const response = await rest.stocks.aggregates(
//       symbol,
//       1,
//       'day',
//       dateStr,
//       dateStr,
//       { limit: 1 }
//     );

//     const aggs = response.results || [];
//     if (aggs.length > 0) {
//       return aggs[0].c;
//     } else {
//       return 0;
//     }
//   } catch (err) {
//     console.error(`Error fetching price for ${symbol}:`, err);
//     return 0;
//   }
// }
