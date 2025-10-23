from client import get_price

stock_list = []

while True :
    stock = input("\nEnter a stock name or q to finish\n")
    if stock == 'q' :
        break
    else :
        stock_list.append(stock)

watch_list = {}
for stock in stock_list :
    watch_list[stock] = 0

for stock in watch_list :
    watch_list[stock] = get_price(stock)

print("\nYour watchlist :\n")
for stock, price in watch_list.items() :
    print(f"{stock} : ${price}")