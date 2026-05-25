import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Calculator, 
  TrendingUp, 
  Shield, 
  Lightbulb,
  Moon,
  Sun
} from 'lucide-react';

const Sidebar = ({ darkMode, setDarkMode }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: BarChart3, label: 'Dashboard' },
    { path: '/prediction', icon: Calculator, label: 'Loan Prediction' },
    { path: '/analytics', icon: TrendingUp, label: 'Analytics' },
    { path: '/risk', icon: Shield, label: 'Risk Analysis' },
    { path: '/recommendations', icon: Lightbulb, label: 'Recommendations' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-navy-800 border-r border-navy-700 z-10">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-cyan-400">SmartLoan AI</h1>
        <p className="text-sm text-gray-400 mt-1">Fintech Analytics Platform</p>
      </div>
      
      <nav className="px-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 mb-2 rounded-lg transition-colors duration-200 ${
                isActive 
                  ? 'bg-cyan-500 text-white' 
                  : 'text-gray-300 hover:bg-navy-700 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      
      <div className="absolute bottom-6 left-4 right-4">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center w-full px-4 py-3 text-gray-300 hover:bg-navy-700 hover:text-white rounded-lg transition-colors duration-200"
        >
          {darkMode ? <Sun className="w-5 h-5 mr-3" /> : <Moon className="w-5 h-5 mr-3" />}
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;