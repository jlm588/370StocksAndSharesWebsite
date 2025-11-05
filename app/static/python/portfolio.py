from massive import RESTClient
from plotly import graph_objects as go
import pandas as pd
from datetime import date, timedelta
from flask import render_template, request
API_KEY = '8040VV40Wx3WLptxkKZlai_DJ2wpezu0'


"""This function returns a plotly fig showing stock data from date range start to end"""
def graph_plot_data(symbol, start, end):
    """ Return plotly fig showing stock data from date range start to end"""
    client = RESTClient(API_KEY)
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
def get_close_price(symbol):
    client = RESTClient(API_KEY)
    aggs = client.get_previous_close_agg(
        symbol,
    )

    return (aggs[0].close)
