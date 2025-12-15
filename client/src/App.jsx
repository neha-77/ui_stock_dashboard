// client/src/App.jsx

import React, { useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';

function App() {
    const [userData, setUserData] = useState(null); 
    
    const handleLoginSuccess = (userId, subscribedStocks) => {
        setUserData({ userId, subscribedStocks });
    };

    const handleLogout = () => {
        setUserData(null);
    };

    const headerStyle = {
        backgroundColor: '#1f2937', 
        padding: '16px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: 'white',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
    };
    
    const logoutButtonStyle = {
        backgroundColor: '#ef4444', 
        color: 'white',
        padding: '8px 15px',
        borderRadius: '4px',
        border: 'none',
        cursor: 'pointer',
        fontWeight: '600'
    };
    
    const titleStyle = {
        fontSize: '18px', 
        fontWeight: '600'
    };

    return (
        // IMPORTANT: This wrapper ensures the whole application uses the full screen height
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {userData ? (
                <>
                    <header style={headerStyle}>
                        <span style={titleStyle}>Real-Time Stock Broker</span>
                        <button 
                            onClick={handleLogout} 
                            style={logoutButtonStyle}
                        >
                            Logout
                        </button>
                    </header>
                    {/* The Dashboard component will now fill the rest of the available vertical space */}
                    <Dashboard 
                        userId={userData.userId} 
                        initialSubscriptions={userData.subscribedStocks} 
                    />
                </>
            ) : (
                <Login onLoginSuccess={handleLoginSuccess} />
            )}
        </div>
    );
}

export default App;