import { memo } from 'react'

const MemoizeMarketPrice = memo(({ marketPrice }) => {
	return <div>{marketPrice}</div>
})

export default MemoizeMarketPrice
