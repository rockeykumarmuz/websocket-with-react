class WebSocketManager {
	constructor(url, options = {}) {
		this.url = url
		this.socket = null
		this.reconnectAttempts = 0
		this.maxReconnectAttempts = options.maxReconnectAttempts || 10
		this.baseDelay = options.baseDelay || 300
		this.maxDelay = options.maxDelay || 5000
		this.onMessage = options.onMessage
		this.onStatusChange = options.onStatusChange
		this.lastMessageTime = Date.now()
		this.heartbeatInterval = null
	}

	connect() {
		if (this.socket) return

		this.socket = new WebSocket(this.url)

		this.socket.onopen = () => {
			this.reconnectAttempts = 0
			this.onStatusChange?.('connected')
			this.startHeartbeat()
		}

		this.socket.onmessage = event => {
			this.lastMessageTime = Date.now()
			this.onMessage?.(event)
		}
 
		this.socket.onerror = () => {
			this.cleanup()
		}

		this.socket.onclose = () => {
			this.cleanup()
			this.reconnect()
		}
	}

	startHeartbeat() {
		this.heartbeatInterval = setInterval(() => {
			if (Date.now() - this.lastMessageTime > 5000) {
				this.socket?.close()
			}
		}, 3000)
	}

	reconnect() {
		if (this.reconnectAttempts >= this.maxReconnectAttempts) {
			this.onStatusChange?.('failed')
			return
		}

		const delay = Math.min(this.baseDelay * 2 ** this.reconnectAttempts, this.maxDelay)

		this.reconnectAttempts++
		setTimeout(() => this.connect(), delay)
	}

	cleanup() {
		clearInterval(this.heartbeatInterval)
		this.heartbeatInterval = null
		this.socket = null
		this.onStatusChange?.('disconnected')
	}

	close() {
		this.cleanup()
		this.socket?.close()
	}
}

export default WebSocketManager
