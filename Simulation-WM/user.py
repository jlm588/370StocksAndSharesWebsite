from client import plot_data

while True:
    symbol = input("Enter stock symbol or 'q' to quit: ")
    symbol = symbol.strip()
    if symbol.lower=='q':
        running=false
    else:
        start = input("enter start date: (yyyy-mm-dd)")
        start = start.strip()
        end = input("enter end date: (yyyy-mm-dd)")
        end = end.strip()
        print(f"\nSymbol: {symbol}, Start: {start}, End: {end} \n")
        fig = plot_data(symbol, start, end)
        fig.show(renderer='browser')

