// client/src/pages/Dashboard.jsx

import React, { useState, useEffect, useCallback } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

const socket = io('http://localhost:4000'); 
const API_URL = 'http://localhost:4000/api';

// --- Reusable Ticker Card Component ---
const TickerCard = ({ ticker, price, direction }) => {
    // High-contrast colors
    const color = direction === 'up' ? '#10b981' : direction === 'down' ? '#ef4444' : '#4b5563'; 
    const arrow = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '-';
    
    const cardStyle = {
        padding: '20px',
        border: '1px solid #ddd', // Lighter border
        borderRadius: '8px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.05)', // Subtle shadow for depth
        backgroundColor: '#fff',
        transition: 'all 0.3s ease',
    };

    const priceStyle = {
        fontSize: '32px',
        fontWeight: 'bold',
        marginTop: '8px',
        color: color,
        transition: 'color 0.1s ease-in-out', 
    };

    return (
        <div style={cardStyle}>
            <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>{ticker}</h3>
            <p style={priceStyle}>
                ${price.toFixed(2)}
            </p>
            <span style={{ fontSize: '16px', color: color, fontWeight: 'bold' }}>{arrow}</span>
        </div>
    );
};

// --- Main Dashboard Component ---
function Dashboard({ userId, initialSubscriptions }) {
    const [stockPrices, setStockPrices] = useState({});
    const [subscribedStocks, setSubscribedStocks] = useState(initialSubscriptions || []);
    const [supportedStocks, setSupportedStocks] = useState([]);
    const [error, setError] = useState(null);
    const [isConnected, setIsConnected] = useState(socket.connected);

    // Socket.IO Connection Setup (Logic remains the same)
    useEffect(() => {
        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);
        const handleStockUpdate = (data) => {
            if (subscribedStocks.includes(data.ticker)) {
                setStockPrices(prevPrices => ({
                    ...prevPrices,
                    [data.ticker]: {
                        price: data.price,
                        direction: data.direction
                    }
                }));
            }
        };

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('stock_update', handleStockUpdate);
        socket.on('connect_error', (err) => {
            console.error("Socket Connection Error:", err.message);
            setError(`Real-time connection failed: ${err.message}. Check server status and CORS.`);
        });

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('stock_update', handleStockUpdate);
            socket.off('connect_error');
        };
    }, [subscribedStocks]); 

    // Fetch supported stocks (Logic remains the same)
    useEffect(() => {
        axios.get(`${API_URL}/supported-stocks`)
            .then(res => {
                setSupportedStocks(res.data.stocks);
                const initialPrices = {};
                res.data.stocks.forEach(ticker => {
                    initialPrices[ticker] = { price: 0, direction: 'neutral' };
                });
                setStockPrices(initialPrices);
            })
            .catch(err => {
                setError("Failed to fetch supported stocks. Is the Node.js server running?");
            });
    }, []);

    const handleSubscribe = useCallback((ticker) => {
        setError(null);
        axios.post(`${API_URL}/subscribe`, { userId, ticker })
            .then(res => {
                setSubscribedStocks(res.data.subscribedStocks); 
            })
            .catch(err => {
                const msg = err.response?.data?.message || `Request failed (${err.response?.status || 'Network Error'})`;
                setError(`Subscription error: ${msg}`);
            });
    }, [userId]);

    const availableStocks = supportedStocks.filter(ticker => !subscribedStocks.includes(ticker));

    return (
        // KEY LAYOUT FIX: Added maxWidth and margin: '0 auto' for centered container alignment
        <div style={{ 
            padding: '30px', 
            flexGrow: 1, 
            backgroundColor: '#f3f4f6', 
            maxWidth: '1200px', // Set a maximum width for a clean look
            margin: '0 auto', // Center the entire dashboard horizontally
            width: '100%', // Use full width within the max limit
            boxSizing: 'border-box' // Include padding in width/height calculations
        }}> 
            
            {/* Status and Error Messages */}
            {!isConnected && <div style={{ padding: '10px', backgroundColor: '#fcd34d', color: '#92400e', border: '1px solid #fbbd2d', borderRadius: '4px', marginBottom: '20px' }}>
                Connection Lost. Attempting to reconnect...
            </div>}
            {error && <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '4px', marginBottom: '20px' }}>
                **Error:** {error}
            </div>}

            {/* Dashboard Title */}
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>
                Broker Client Dashboard for User: {userId}
            </h1>
            
            {/* My Subscriptions */}
            <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '15px', borderBottom: '1px solid #ddd', paddingBottom: '5px', color: '#1f2937' }}>
                My Subscriptions
            </h2>
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', // Slightly wider minmax for better look
                gap: '20px',
                marginBottom: '40px' // Add space below the cards
            }}>
                {subscribedStocks.length > 0 ? (
                    subscribedStocks.map(ticker => (
                        <TickerCard 
                            key={ticker}
                            ticker={ticker}
                            price={stockPrices[ticker]?.price || 0}
                            direction={stockPrices[ticker]?.direction || 'neutral'}
                        />
                    ))
                ) : (
                    <p style={{ color: '#4b5563' }}>No stocks subscribed yet. Click a button below to start.</p>
                )}
            </div>

            {/* Subscription Manager */}
            <h2 style={{ fontSize: '22px', fontWeight: '600', marginTop: '40px', marginBottom: '15px', borderBottom: '1px solid #ddd', paddingBottom: '5px', color: '#1f2937' }}>
                Available Stocks to Subscribe
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '40px' }}>
                {availableStocks.map(ticker => (
                    <button
                        key={ticker}
                        onClick={() => handleSubscribe(ticker)}
                        style={{ 
                            backgroundColor: '#2563eb', 
                            color: 'white', 
                            padding: '10px 15px', 
                            borderRadius: '4px', 
                            border: 'none', 
                            cursor: 'pointer', 
                            transition: 'background-color 0.3s',
                            fontWeight: '600'
                        }}
                    >
                        Subscribe to {ticker}
                    </button>
                ))}
            </div>
            
            <p style={{ fontSize: '12px', color: '#6b7280' }}>
                *The Dashboard updates asynchronously via **Socket.IO*.
            </p>
        </div>
    );
}

export default Dashboard;