export const priceStore = {
	price: null,
	setPrice(newPrice) {
		this.price = newPrice
	},
	getPrice() {
		return this.price
	},
}
