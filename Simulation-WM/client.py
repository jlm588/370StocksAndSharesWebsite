from polygon import RESTClient
from plotly import graph_objects as go
import pandas as pd
import config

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

## TODO : make interactive version of prog, using symbol name, and date range, to generate graph, 

## PLAN : re-write client as a function that takes 3 inputs, symbol name, start time, and end time. 

## TODO : also make watchlist feature, with caching to not have to call API every time you want information.

## PLAN : 

