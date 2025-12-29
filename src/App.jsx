import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
	const [price, setPrice] = useState(null)
	const reconnectRef = useRef(null)
	const socketRef = useRef(null)

	console.log('re-rendering ')

	useEffect(() => {
		const connectWebSocket = () => {
			if (socketRef.current) return

			socketRef.current = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@trade')

			socketRef.current.onopen = () => {
				console.log('WebSocket connected')
			}

			let lastUpdate = 0
			socketRef.current.onmessage = event => {
				let now = Date.now()
				if (now - lastUpdate > 200) {
					const parsed = JSON.parse(event.data)
					setPrice(parsed.p)
					lastUpdate = now
				}
			}

			socketRef.current.onerror = err => {
				console.error('WebSocket error', err)
				socketRef.close()
			}

			socketRef.current.onclose = () => {
				console.log('WebSocket closed')
				reconnectRef.current = setTimeout(connectWebSocket, 300)
			}
		}

		connectWebSocket()

		return () => {
			socketRef.current?.close()
			socketRef.current = null
			clearTimeout(reconnectRef.current)
		}
	}, [])

	return (
		<div className='App'>
			<h2>BTC/USDT Price</h2>
			<p>{price ? `$${price}` : 'Loading...'}</p>
		</div>
	)
}

export default App
