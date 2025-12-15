// server/routes/stockRoutes.js

const express = require('express');
const router = express.Router();
const { SUPPORTED_STOCKS } = require('./../services/socketService');

// In-memory store to simulate database for users and their subscriptions
// Key: email/userId, Value: { subscribedStocks: ['GOOG', 'TSLA'] }
const userDataStore = {}; 

// Simple Login Simulation
router.post('/login', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).send({ message: "Email is required" });

    if (!userDataStore[email]) {
        userDataStore[email] = { subscribedStocks: [] };
    }

    // Return the email as the unique identifier (userId) for the client
    res.json({ userId: email, subscribedStocks: userDataStore[email].subscribedStocks });
});

// Subscription Endpoint
router.post('/subscribe', (req, res) => {
    const { userId, ticker } = req.body;

    if (!userId || !ticker) {
        return res.status(400).send({ message: "User ID and ticker are required" });
    }
    if (!SUPPORTED_STOCKS.includes(ticker)) {
        return res.status(400).send({ message: `Ticker ${ticker} is not supported.` });
    }
    if (!userDataStore[userId]) {
        return res.status(404).send({ message: "User not found." });
    }

    const userSubs = userDataStore[userId].subscribedStocks;
    if (!userSubs.includes(ticker)) {
        userSubs.push(ticker);
    }
    
    // In a real app, you would save this to MongoDB here.
    res.json({ message: `Subscribed to ${ticker}`, subscribedStocks: userSubs });
});

router.get('/supported-stocks', (req, res) => {
    res.json({ stocks: SUPPORTED_STOCKS });
});

module.exports = router;