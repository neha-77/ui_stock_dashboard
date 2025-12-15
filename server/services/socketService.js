// server/services/socketService.js

const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];
const currentPrices = {
    'GOOG': 1500.00,
    'TSLA': 800.00,
    'AMZN': 3200.00,
    'META': 300.00,
    'NVDA': 600.00
}; // Initial simulated prices

let priceInterval;

/**
 * Simulates real-time stock price changes and broadcasts them.
 * @param {object} io - The Socket.IO server instance.
 */
function startPriceSimulation(io) {
    if (priceInterval) return; // Prevent multiple intervals

    console.log("Starting real-time stock price simulation...");

    priceInterval = setInterval(() => {
        SUPPORTED_STOCKS.forEach(ticker => {
            // Generate a random change (e.g., between -5.00 and +5.00)
            const change = (Math.random() - 0.5) * 10;
            let newPrice = currentPrices[ticker] + change;

            // Keep price positive and format to 2 decimal places
            newPrice = Math.max(1.00, newPrice);
            newPrice = parseFloat(newPrice.toFixed(2));

            // Determine if price went up or down for client visualization
            const direction = newPrice > currentPrices[ticker] ? 'up' : newPrice < currentPrices[ticker] ? 'down' : 'neutral';

            currentPrices[ticker] = newPrice;

            const priceData = {
                ticker: ticker,
                price: newPrice,
                direction: direction,
                timestamp: Date.now()
            };

            // Broadcast the update to ALL connected clients
            io.emit('stock_update', priceData);
            // console.log(`[BROADCAST] ${ticker}: $${newPrice}`);

        });
    }, 1000); // Update every 1000 milliseconds (1 second)
}

module.exports = {
    startPriceSimulation,
    SUPPORTED_STOCKS // Export for use in API routes
};