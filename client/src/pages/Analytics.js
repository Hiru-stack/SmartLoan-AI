import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { TrendingUp, Users, DollarSign, Filter } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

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

  // Mock data for charts - replace with actual data from backend
  const approvalTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Approval Rate (%)',
      data: [65, 68, 72, 70, 75, 78],
      borderColor: '#00d4ff',
      backgroundColor: 'rgba(0, 212, 255, 0.1)',
      tension: 0.4,
    }]
  };

  const riskDistributionData = {
    labels: ['Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [{
      data: [analytics?.risk_distribution.low || 35, 
             analytics?.risk_distribution.medium || 45, 
             analytics?.risk_distribution.high || 20],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
    }]
  };

  const genderApprovalData = {
    labels: ['Male', 'Female'],
    datasets: [{
      label: 'Approval Rate (%)',
      data: [72, 68],
      backgroundColor: ['#00d4ff', '#0097a7'],
    }]
  };

  const educationApprovalData = {
    labels: ['Graduate', 'Not Graduate'],
    datasets: [{
      label: 'Approval Rate (%)',
      data: [75, 60],
      backgroundColor: ['#10b981', '#ef4444'],
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: '#e5e7eb',
        },
      },
    },
    scales: {
      y: {
        ticks: {
          color: '#e5e7eb',
        },
        grid: {
          color: '#374151',
        },
      },
      x: {
        ticks: {
          color: '#e5e7eb',
        },
        grid: {
          color: '#374151',
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-gray-400 mt-1">Comprehensive loan analytics and insights</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="input-field"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          
          <button className="btn-primary flex items-center">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Applications</p>
              <p className="text-2xl font-bold text-cyan-400">1,247</p>
              <p className="text-green-400 text-sm">+12% from last month</p>
            </div>
            <Users className="w-8 h-8 text-cyan-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Average Loan Amount</p>
              <p className="text-2xl font-bold text-yellow-400">{formatCurrency(1850000)}</p>
              <p className="text-green-400 text-sm">+8% from last month</p>
            </div>
            <DollarSign className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Approval Trend</p>
              <p className="text-2xl font-bold text-green-400">+15%</p>
              <p className="text-gray-400 text-sm">vs last period</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-400" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Approval Trend */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Loan Approval Trends</h3>
          <Line data={approvalTrendData} options={chartOptions} />
        </div>

        {/* Risk Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Risk Distribution</h3>
          <Doughnut 
            data={riskDistributionData} 
            options={{
              responsive: true,
              plugins: {
                legend: {
                  labels: {
                    color: '#e5e7eb',
                  },
                },
              },
            }}
          />
        </div>

        {/* Gender-based Approval */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Approval Rate by Gender</h3>
          <Bar data={genderApprovalData} options={chartOptions} />
        </div>

        {/* Education-based Approval */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Approval Rate by Education</h3>
          <Bar data={educationApprovalData} options={chartOptions} />
        </div>
      </div>

      {/* Detailed Analytics Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Detailed Analytics</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-700">
                <th className="text-left py-3 px-4 text-gray-300">Category</th>
                <th className="text-left py-3 px-4 text-gray-300">Total Applications</th>
                <th className="text-left py-3 px-4 text-gray-300">Approved</th>
                <th className="text-left py-3 px-4 text-gray-300">Approval Rate</th>
                <th className="text-left py-3 px-4 text-gray-300">Avg Loan Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-navy-700">
                <td className="py-3 px-4 text-white">Urban</td>
                <td className="py-3 px-4 text-gray-300">523</td>
                <td className="py-3 px-4 text-green-400">375</td>
                <td className="py-3 px-4 text-cyan-400">72%</td>
                <td className="py-3 px-4 text-yellow-400">{formatCurrency(2100000)}</td>
              </tr>
              <tr className="border-b border-navy-700">
                <td className="py-3 px-4 text-white">Semiurban</td>
                <td className="py-3 px-4 text-gray-300">412</td>
                <td className="py-3 px-4 text-green-400">320</td>
                <td className="py-3 px-4 text-cyan-400">78%</td>
                <td className="py-3 px-4 text-yellow-400">{formatCurrency(1800000)}</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-white">Rural</td>
                <td className="py-3 px-4 text-gray-300">312</td>
                <td className="py-3 px-4 text-green-400">210</td>
                <td className="py-3 px-4 text-cyan-400">67%</td>
                <td className="py-3 px-4 text-yellow-400">{formatCurrency(1500000)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;