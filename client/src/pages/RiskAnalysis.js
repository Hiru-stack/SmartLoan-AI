import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, AlertTriangle, CheckCircle, XCircle, Search } from 'lucide-react';

const RiskAnalysis = () => {
  const [riskData, setRiskData] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState('all');

  useEffect(() => {
    fetchRiskData();
  }, []);

  const fetchRiskData = async () => {
    try {
      // Mock data - replace with actual API call
      const mockData = {
        totalApplicants: 1247,
        riskSummary: {
          low: 435,
          medium: 562,
          high: 250
        },
        highRiskApplicants: [
          {
            id: 'APP001',
            name: 'John Doe',
            riskScore: 85,
            riskLevel: 'High',
            reasons: ['Poor credit history', 'High debt-to-income ratio', 'Unstable employment'],
            loanAmount: 3000000,
            status: 'Rejected'
          },
          {
            id: 'APP002',
            name: 'Jane Smith',
            riskScore: 78,
            riskLevel: 'High',
            reasons: ['Multiple loan defaults', 'Low credit score'],
            loanAmount: 2500000,
            status: 'Under Review'
          }
        ],
        fraudIndicators: [
          {
            type: 'Identity Verification',
            count: 23,
            severity: 'High'
          },
          {
            type: 'Income Discrepancy',
            count: 45,
            severity: 'Medium'
          },
          {
            type: 'Address Mismatch',
            count: 12,
            severity: 'Low'
          }
        ]
      };
      setRiskData(mockData);
    } catch (error) {
      console.error('Error fetching risk data:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'text-green-400 bg-green-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'high': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-400" />;
      case 'under review': return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      default: return <Shield className="w-5 h-5 text-gray-400" />;
    }
  };

  const filteredApplicants = riskData?.highRiskApplicants.filter(applicant => {
    const matchesSearch = applicant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         applicant.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = selectedRiskLevel === 'all' || applicant.riskLevel.toLowerCase() === selectedRiskLevel;
    return matchesSearch && matchesRisk;
  }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Risk Analysis</h1>
        <p className="text-gray-400 mt-1">Advanced risk assessment and fraud detection</p>
      </div>

      {/* Risk Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Applicants</p>
              <p className="text-2xl font-bold text-cyan-400">{riskData?.totalApplicants || 0}</p>
            </div>
            <Shield className="w-8 h-8 text-cyan-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Low Risk</p>
              <p className="text-2xl font-bold text-green-400">{riskData?.riskSummary.low || 0}</p>
              <p className="text-green-400 text-sm">35%</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Medium Risk</p>
              <p className="text-2xl font-bold text-yellow-400">{riskData?.riskSummary.medium || 0}</p>
              <p className="text-yellow-400 text-sm">45%</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">High Risk</p>
              <p className="text-2xl font-bold text-red-400">{riskData?.riskSummary.high || 0}</p>
              <p className="text-red-400 text-sm">20%</p>
            </div>
            <XCircle className="w-8 h-8 text-red-400" />
          </div>
        </div>
      </div>

      {/* Fraud Indicators */}
      <div className="card">
        <h2 className="text-xl font-semibold text-white mb-4">Fraud Detection Indicators</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {riskData?.fraudIndicators.map((indicator, index) => (
            <div key={index} className="bg-navy-700 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white font-medium">{indicator.type}</h3>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  indicator.severity === 'High' ? 'bg-red-500/20 text-red-400' :
                  indicator.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-green-500/20 text-green-400'
                }`}>
                  {indicator.severity}
                </span>
              </div>
              <p className="text-2xl font-bold text-cyan-400">{indicator.count}</p>
              <p className="text-gray-400 text-sm">incidents detected</p>
            </div>
          ))}
        </div>
      </div>

      {/* High Risk Applicants */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-white">High Risk Applicants</h2>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search applicants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10 w-64"
              />
            </div>
            
            <select
              value={selectedRiskLevel}
              onChange={(e) => setSelectedRiskLevel(e.target.value)}
              className="input-field"
            >
              <option value="all">All Risk Levels</option>
              <option value="high">High Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="low">Low Risk</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredApplicants.map((applicant) => (
            <div key={applicant.id} className="bg-navy-700 p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  {getStatusIcon(applicant.status)}
                  <div>
                    <h3 className="text-white font-semibold">{applicant.name}</h3>
                    <p className="text-gray-400 text-sm">ID: {applicant.id}</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <span className={`px-3 py-1 text-sm rounded-full ${getRiskColor(applicant.riskLevel)}`}>
                    {applicant.riskLevel} Risk
                  </span>
                  <p className="text-gray-400 text-sm mt-1">Score: {applicant.riskScore}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-gray-400 text-sm">Loan Amount</p>
                  <p className="text-white font-semibold">{formatCurrency(applicant.loanAmount)}</p>
                </div>
                
                <div>
                  <p className="text-gray-400 text-sm">Status</p>
                  <p className={`font-semibold ${
                    applicant.status === 'Approved' ? 'text-green-400' :
                    applicant.status === 'Rejected' ? 'text-red-400' :
                    'text-yellow-400'
                  }`}>
                    {applicant.status}
                  </p>
                </div>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm mb-2">Risk Factors:</p>
                <div className="flex flex-wrap gap-2">
                  {applicant.reasons.map((reason, index) => (
                    <span key={index} className="px-3 py-1 bg-red-500/20 text-red-400 text-sm rounded-full">
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredApplicants.length === 0 && (
          <div className="text-center py-8">
            <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-400">No applicants match the current filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiskAnalysis;