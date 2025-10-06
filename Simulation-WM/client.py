import sys
sys.path.insert(0, "../libs")
from polygon import RESTClient
from plotly import graph_objects as go
import pandas as pd
import config
from datetime import date, timedelta




"""main() runs an example of using the RESTClient. 
It most importantly needs a symbol and date range, 
to generate historical data.
"""
def main():
    client = RESTClient(config.API_KEY)

    aggs = []
    for a in client.list_aggs(
        "GME",
        1,
        "minute",
        "2024-01-01",
        "2024-01-08",
        limit=50000,
    ):
        aggs.append(a)
        # Agg example
        # Agg(open=180.26, high=180.8484, low=180.08, close=180.217, volume=92993, vwap=180.4168, timestamp=1706827200000, transactions=1056, otc=None)

    # print(aggs)

    openList  = [bar.open for bar in aggs]
    lowList   = [bar.low for bar in aggs]
    closeList = [bar.close for bar in aggs]
    highList  = [bar.high for bar in aggs]
    timeList  = [bar.timestamp for bar in aggs]

    # Agg Attributes 
    # Agg(
    #   open=191.52,
    #   high=191.52,
    #   low=190,
    #   close=190.2,
    #   volume=18933,
    #   vwap=190.257,
    #   timestamp=1704186000000,
    #   transactions=612,
    #   otc=None
    # )

    # Convert Unix epoch to YYYY-MM-DD
    times = []
    for time in timeList:
        times.append(pd.Timestamp(time, tz='GMT', unit='ms'))

    # Create plotly candlestick graph
    fig = go.Figure()
    fig.add_trace(go.Candlestick(x=times,open=openList,high=highList,low=lowList,close=closeList, name='Apple Market Data'))
    fig.show(renderer='browser')


"""This function returns a plotly fig showing stock data from date range start to end"""
def graph_plot_data(symbol, start, end):
    """ Return plotly fig showing stock data from date range start to end"""
    client = RESTClient(config.API_KEY)
    aggs = []
    for a in client.list_aggs(
        symbol,
        1,
        "day",
        start,
        end,
        limit=5000,
    ):
        aggs.append(a)
    
    openList  = [bar.open for bar in aggs]
    lowList   = [bar.low for bar in aggs]
    closeList = [bar.close for bar in aggs]
    highList  = [bar.high for bar in aggs]
    timeList  = [bar.timestamp for bar in aggs]

    times = []
    for time in timeList:
        times.append(pd.Timestamp(time, tz='GMT', unit='ms'))

    fig = go.Figure()
    fig.add_trace(go.Candlestick(x=times,open=openList,high=highList,low=lowList,close=closeList, name='Apple Market Data'))
    return fig
    
"""This function returns the current price of a given symbol"""
def get_price(symbol):
    client = RESTClient(config.API_KEY)
    aggs = []
    # data format is yyyy-mm-dd
    yesterday = date.today() - timedelta(days=1)
    for a in client.list_aggs(
        symbol,
        1,
        "day",
        yesterday,
        yesterday,
        limit=1,
    ):
        aggs.append(a)
    if len(aggs) > 0:
        return aggs[0].close
    else:
        return 0          