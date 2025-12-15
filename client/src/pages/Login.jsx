// client/src/pages/Login.jsx

import React, { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:4000/api';

function Login({ onLoginSuccess }) {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        try {
            const response = await axios.post(`${API_URL}/login`, { email });
            const { userId, subscribedStocks } = response.data;
            
            onLoginSuccess(userId, subscribedStocks);
        } catch (err) {
            console.error("Login Error:", err);
            // Enhanced error message for the user
            setError("Login failed. Please ensure the Node.js server is running on port 4000."); 
        }
    };

    const containerStyle = {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1f2937' // Dark background for the login screen
    };

    const formContainerStyle = {
        backgroundColor: '#fff',
        padding: '32px',
        borderRadius: '8px',
        boxShadow: '0 10px 15px rgba(0,0,0,0.3)',
        width: '100%',
        maxWidth: '400px'
    };

    const inputStyle = {
        marginTop: '4px',
        display: 'block',
        width: '100%',
        padding: '10px 12px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        outline: 'none',
    };
    
    const buttonStyle = {
        width: '100%',
        backgroundColor: '#2563eb',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
        border: 'none',
        transition: 'background-color 0.3s'
    };


    return (
        <div style={containerStyle}>
            <div style={formContainerStyle}>
                <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '24px', textAlign: 'center' }}>
                    Broker Dashboard Login
                </h1>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label htmlFor="email" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#4b5563', marginBottom: '4px' }}>
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={inputStyle}
                            placeholder="userA@test.com"
                        />
                    </div>
                    <button
                        type="submit"
                        style={buttonStyle}
                    >
                        Login / Register
                    </button>
                    {error && <p style={{ color: 'red', fontSize: '14px', marginTop: '8px', textAlign: 'center' }}>{error}</p>}
                </form>
                <p style={{ marginTop: '16px', fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
                    Use any email to create a new user profile.
                </p>
            </div>
        </div>
    );
}

export default Login;