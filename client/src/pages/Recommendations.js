import React, { useState } from 'react';
import { Lightbulb, TrendingUp, Shield, DollarSign, Target, AlertCircle } from 'lucide-react';

const Recommendations = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Mock recommendations data
  const recommendations = [
    {
      id: 1,
      category: 'loan_amount',
      title: 'Optimal Loan Amount Suggestion',
      description: 'Based on your income and credit profile, consider a loan amount between LKR 1,500,000 - LKR 2,500,000',
      impact: 'High',
      type: 'suggestion',
      insights: [
        'Your debt-to-income ratio supports this range',
        'Market rates are favorable for this amount',
        'Matches your repayment capacity'
      ]
    },
    {
      id: 2,
      category: 'credit_improvement',
      title: 'Credit Score Enhancement Plan',
      description: 'Implement these steps to improve your credit score by 50-100 points within 6 months',
      impact: 'High',
      type: 'action',
      insights: [
        'Pay all bills on time for next 6 months',
        'Reduce credit utilization below 30%',
        'Monitor credit report regularly'
      ]
    },
    {
      id: 3,
      category: 'risk_reduction',
      title: 'Risk Mitigation Strategies',
      description: 'Strategies to reduce your loan risk assessment and improve approval chances',
      impact: 'Medium',
      type: 'strategy',
      insights: [
        'Increase down payment to reduce loan amount',
        'Add co-applicant with stable income',
        'Choose shorter loan term for better rates'
      ]
    },
    {
      id: 4,
      category: 'market_insights',
      title: 'Current Market Trends',
      description: 'Latest market insights that could affect your loan application',
      impact: 'Medium',
      type: 'insight',
      insights: [
        'Interest rates expected to rise by 0.5% in Q2',
        'Urban properties showing higher approval rates',
        'Government schemes available for first-time buyers'
      ]
    },
    {
      id: 5,
      category: 'eligibility',
      title: 'Eligibility Assessment',
      description: 'Your current profile shows strong eligibility for loan approval',
      impact: 'High',
      type: 'assessment',
      insights: [
        'Credit history meets lender requirements',
        'Income stability verified',
        'Property area has favorable approval rates'
      ]
    }
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getImpactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'high': return 'text-green-400 bg-green-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'low': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'suggestion': return <Target className="w-5 h-5 text-cyan-400" />;
      case 'action': return <TrendingUp className="w-5 h-5 text-green-400" />;
      case 'strategy': return <Shield className="w-5 h-5 text-yellow-400" />;
      case 'insight': return <Lightbulb className="w-5 h-5 text-purple-400" />;
      case 'assessment': return <DollarSign className="w-5 h-5 text-blue-400" />;
      default: return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const filteredRecommendations = selectedCategory === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.category === selectedCategory);

  const categories = [
    { value: 'all', label: 'All Recommendations' },
    { value: 'loan_amount', label: 'Loan Amount' },
    { value: 'credit_improvement', label: 'Credit Improvement' },
    { value: 'risk_reduction', label: 'Risk Reduction' },
    { value: 'market_insights', label: 'Market Insights' },
    { value: 'eligibility', label: 'Eligibility' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">AI Recommendations</h1>
        <p className="text-gray-400 mt-1">Personalized financial insights and recommendations</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category.value}
            onClick={() => setSelectedCategory(category.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === category.value
                ? 'bg-cyan-500 text-white'
                : 'bg-navy-700 text-gray-300 hover:bg-navy-600'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Recommendations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredRecommendations.map((rec) => (
          <div key={rec.id} className="card animate-slide-up">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getTypeIcon(rec.type)}
                <div>
                  <h3 className="text-lg font-semibold text-white">{rec.title}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${getImpactColor(rec.impact)}`}>
                    {rec.impact} Impact
                  </span>
                </div>
              </div>
            </div>
            
            <p className="text-gray-300 mb-4">{rec.description}</p>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-cyan-400">Key Insights:</h4>
              <ul className="space-y-1">
                {rec.insights.map((insight, index) => (
                  <li key={index} className="flex items-start text-sm text-gray-300">
                    <span className="text-cyan-400 mr-2 mt-1">•</span>
                    {insight}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="mt-4 pt-4 border-t border-navy-700">
              <button className="btn-primary text-sm">
                Apply Recommendation
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Card */}
      <div className="card">
        <h2 className="text-xl font-semibold text-white mb-4">Recommendation Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">5</div>
            <p className="text-gray-400">Active Recommendations</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-400 mb-2">3</div>
            <p className="text-gray-400">High Impact Actions</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400 mb-2">85%</div>
            <p className="text-gray-400">Implementation Rate</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="bg-navy-700 hover:bg-navy-600 p-4 rounded-lg transition-colors text-left">
            <DollarSign className="w-6 h-6 text-cyan-400 mb-2" />
            <h3 className="text-white font-medium">Recalculate Loan</h3>
            <p className="text-gray-400 text-sm">Update loan parameters</p>
          </button>
          
          <button className="bg-navy-700 hover:bg-navy-600 p-4 rounded-lg transition-colors text-left">
            <Shield className="w-6 h-6 text-green-400 mb-2" />
            <h3 className="text-white font-medium">Risk Assessment</h3>
            <p className="text-gray-400 text-sm">Detailed risk analysis</p>
          </button>
          
          <button className="bg-navy-700 hover:bg-navy-600 p-4 rounded-lg transition-colors text-left">
            <TrendingUp className="w-6 h-6 text-yellow-400 mb-2" />
            <h3 className="text-white font-medium">Market Trends</h3>
            <p className="text-gray-400 text-sm">Latest market insights</p>
          </button>
          
          <button className="bg-navy-700 hover:bg-navy-600 p-4 rounded-lg transition-colors text-left">
            <Lightbulb className="w-6 h-6 text-purple-400 mb-2" />
            <h3 className="text-white font-medium">AI Insights</h3>
            <p className="text-gray-400 text-sm">Advanced AI recommendations</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Recommendations;