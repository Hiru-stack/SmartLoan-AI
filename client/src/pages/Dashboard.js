import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle,
  Search,
  Bell,
  User
} from 'lucide-react';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [recentPredictions, setRecentPredictions] = useState([]);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/analytics');
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Welcome to SmartLoan AI Analytics Platform</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              className="input-field pl-10 w-64"
            />
          </div>
          
          <button className="p-2 bg-navy-700 rounded-lg hover:bg-navy-600 transition-colors">
            <Bell className="w-5 h-5 text-gray-300" />
          </button>
          
          <button className="p-2 bg-navy-700 rounded-lg hover:bg-navy-600 transition-colors">
            <User className="w-5 h-5 text-gray-300" />
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Predictions</p>
                <p className="text-2xl font-bold text-cyan-400">{analytics.system_stats.total_predictions}</p>
              </div>
              <Users className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
          
          <div className="card animate-fade-in" style={{animationDelay: '0.1s'}}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Approval Rate</p>
                <p className="text-2xl font-bold text-green-400">{analytics.system_stats.approval_rate}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
          </div>
          
          <div className="card animate-fade-in" style={{animationDelay: '0.2s'}}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Avg Loan Amount</p>
                <p className="text-2xl font-bold text-yellow-400">{formatCurrency(analytics.system_stats.average_loan_amount)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-yellow-400" />
            </div>
          </div>
          
          <div className="card animate-fade-in" style={{animationDelay: '0.3s'}}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Avg Risk Score</p>
                <p className="text-2xl font-bold text-red-400">{analytics.system_stats.average_risk_score}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
          </div>
        </div>
      )}

      {/* Recent Predictions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Predictions</h2>
        <div className="space-y-3">
          {/* Mock data - replace with actual recent predictions */}
          <div className="flex items-center justify-between p-3 bg-navy-700 rounded-lg">
            <div>
              <p className="text-white font-medium">Applicant #12345</p>
              <p className="text-gray-400 text-sm">Loan Amount: {formatCurrency(2500000)}</p>
            </div>
            <span className="px-3 py-1 bg-green-500 text-white text-sm rounded-full">APPROVED</span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-navy-700 rounded-lg">
            <div>
              <p className="text-white font-medium">Applicant #12346</p>
              <p className="text-gray-400 text-sm">Loan Amount: {formatCurrency(1800000)}</p>
            </div>
            <span className="px-3 py-1 bg-red-500 text-white text-sm rounded-full">REJECTED</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;