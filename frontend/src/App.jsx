import React, { useState, useEffect } from 'react';
import IntakeForm from './components/IntakeForm';
import CheckerPortal from './components/CheckerPortal';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('intake');

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-section">
          <div className="logo-icon"></div>
          <h1>Intelligent Account Servicing</h1>
        </div>
        <nav className="nav-menu">
          <button 
            className={`nav-btn ${activeTab === 'intake' ? 'active' : ''}`}
            onClick={() => setActiveTab('intake')}
          >
            Intake form
          </button>
          <button 
            className={`nav-btn ${activeTab === 'checker' ? 'active' : ''}`}
            onClick={() => setActiveTab('checker')}
          >
            Checker Portal
          </button>
        </nav>
      </header>
      
      <main className="main-content">
        {activeTab === 'intake' ? <IntakeForm /> : <CheckerPortal />}
      </main>
    </div>
  );
}

export default App;
