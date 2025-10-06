from client import graph_plot_data
from client import get_price

while True:
    symbol = input("Enter stock symbol or 'q' to quit: ").strip()

    if symbol=='q':
        break
    if symbol=='price':
        symbol = input("Enter stock symbol: ").strip()
        price = get_price(symbol)
        print(f"The current price of {symbol} is ${price}")

    else:
        start = input("enter start date: (yyyy-mm-dd)  ")
        start = start.strip()
        end = input("enter end date: (yyyy-mm-dd)  ")
        end = end.strip()
        print(f"\nSymbol: {symbol}, Start: {start}, End: {end} \n")
        fig = graph_plot_data(symbol, start, end)
        fig.show(renderer='browser')

        print("Graph should be open in browser.")
