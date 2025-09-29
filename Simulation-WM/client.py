from polygon import RESTClient
from plotly import graph_objects as go
import pandas as pd

client = RESTClient("8040VV40Wx3WLptxkKZlai_DJ2wpezu0")

aggs = []
for a in client.list_aggs(
    "AAPL",
    1,
    "minute",
    "2024-01-01",
    "2024-02-03",
    limit=50000,
):
    aggs.append(a)

# print(aggs)


rawData=[]
for item in aggs:
    if item == 'results':
        rawData = aggs[item]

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

times = []
for time in timeList:
    times.append(pd.Timestamp(time, tz='GMT', unit='ms'))

# print(times)

fig = go.Figure()
fig.add_trace(go.Candlestick(x=times,open=openList,high=highList,low=lowList,close=closeList, name='Apple Market Data'))
fig.show()