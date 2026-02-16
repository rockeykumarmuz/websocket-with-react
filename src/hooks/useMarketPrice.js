import { useEffect, useState } from 'react'
import { priceStore } from '../services/PriceStore'
import WebSocketManager from '../services/WebSocketManager'

export function useMarketPrice() {
	const [, forceRender] = useState(0)
	const [status, setStatus] = useState('connecting')

	useEffect(() => {
		const ws = new WebSocketManager('wss://stream.binance.com:9443/ws/btcusdt@trade', {
			onMessage: event => {
				const data = JSON.parse(event.data)
				if (data?.p) {
					priceStore.setPrice(data.p)
				}
			},
			onStatusChange: setStatus,
		})

		ws.connect()

		// UI refresh loop (decoupled from socket speed)
		const renderLoop = setInterval(() => {
			forceRender(v => v + 1)
		}, 250)

		return () => {
			clearInterval(renderLoop)
			ws.close()
		}
	}, [])

	return {
		price: priceStore.getPrice(),
		status,
	}
}
