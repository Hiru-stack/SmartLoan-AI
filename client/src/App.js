import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import LoanPrediction from './pages/LoanPrediction';
import Analytics from './pages/Analytics';
import RiskAnalysis from './pages/RiskAnalysis';
import Recommendations from './pages/Recommendations';

function App() {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <Router>
      <div className={`min-h-screen ${darkMode ? 'bg-navy-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
        <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} />
        <main className="ml-64 p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/prediction" element={<LoanPrediction />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/risk" element={<RiskAnalysis />} />
            <Route path="/recommendations" element={<Recommendations />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;