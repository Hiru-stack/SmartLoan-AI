import React, { useState } from 'react';
import axios from 'axios';
import { Calculator, Download, Loader } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const LoanPrediction = () => {
  const [formData, setFormData] = useState({
    gender: '',
    married: '',
    dependents: '',
    education: '',
    self_employed: '',
    applicant_income: '',
    coapplicant_income: '',
    loan_amount: '',
    loan_term: '',
    credit_history: '',
    property_area: ''
  });
  
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:5000/api/predict', formData);
      setPrediction(response.data);
    } catch (error) {
      console.error('Prediction error:', error);
      alert('Error making prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const downloadReport = async () => {
    const element = document.getElementById('prediction-result');
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF();
    pdf.addImage(imgData, 'PNG', 10, 10, 190, 0);
    pdf.save('loan_prediction_report.pdf');
  };

  const getRiskColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'low risk': return 'text-green-400';
      case 'medium risk': return 'text-yellow-400';
      case 'high risk': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Loan Prediction</h1>
        <p className="text-gray-400 mt-1">AI-powered loan approval prediction</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prediction Form */}
        <div className="card">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
            <Calculator className="w-6 h-6 mr-2 text-cyan-400" />
            Applicant Information
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Marital Status</label>
                <select
                  name="married"
                  value={formData.married}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select Status</option>
                  <option value="Yes">Married</option>
                  <option value="No">Single</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Dependents</label>
                <select
                  name="dependents"
                  value={formData.dependents}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select Dependents</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3+">3+</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Education</label>
                <select
                  name="education"
                  value={formData.education}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select Education</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Not Graduate">Not Graduate</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Self Employed</label>
                <select
                  name="self_employed"
                  value={formData.self_employed}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Credit History</label>
                <select
                  name="credit_history"
                  value={formData.credit_history}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select</option>
                  <option value="1">Good</option>
                  <option value="0">Poor</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Property Area</label>
                <select
                  name="property_area"
                  value={formData.property_area}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select Area</option>
                  <option value="Urban">Urban</option>
                  <option value="Semiurban">Semiurban</option>
                  <option value="Rural">Rural</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Loan Term (Months)</label>
                <input
                  type="number"
                  name="loan_term"
                  value={formData.loan_term}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  placeholder="360"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Applicant Income (LKR)</label>
                <input
                  type="number"
                  name="applicant_income"
                  value={formData.applicant_income}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  placeholder="500000"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Coapplicant Income (LKR)</label>
                <input
                  type="number"
                  name="coapplicant_income"
                  value={formData.coapplicant_income}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  placeholder="200000"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Loan Amount (LKR)</label>
                <input
                  type="number"
                  name="loan_amount"
                  value={formData.loan_amount}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  placeholder="2000000"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Calculator className="w-5 h-5 mr-2" />
                  Predict Loan Approval
                </>
              )}
            </button>
          </form>
        </div>

        {/* Prediction Result */}
        {prediction && (
          <div id="prediction-result" className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Prediction Result</h2>
              <button
                onClick={downloadReport}
                className="btn-primary flex items-center"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="text-center">
                <div className={`text-4xl font-bold mb-2 ${
                  prediction.prediction === 'APPROVED' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {prediction.prediction}
                </div>
                <div className="text-gray-400">Confidence: {prediction.confidence}%</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-navy-700 p-4 rounded-lg">
                  <div className="text-sm text-gray-400">Approval Probability</div>
                  <div className="text-2xl font-bold text-cyan-400">{prediction.approval_probability}%</div>
                </div>
                
                <div className="bg-navy-700 p-4 rounded-lg">
                  <div className="text-sm text-gray-400">Risk Score</div>
                  <div className={`text-2xl font-bold ${getRiskColor(prediction.risk_category)}`}>
                    {prediction.risk_score}
                  </div>
                </div>
              </div>
              
              <div className="bg-navy-700 p-4 rounded-lg">
                <div className="text-sm text-gray-400 mb-2">Risk Category</div>
                <div className={`text-lg font-semibold ${getRiskColor(prediction.risk_category)}`}>
                  {prediction.risk_category}
                </div>
              </div>
              
              {prediction.insights && (
                <div className="bg-navy-700 p-4 rounded-lg">
                  <div className="text-sm text-gray-400 mb-2">AI Insights</div>
                  <ul className="text-sm text-white space-y-1">
                    {prediction.insights.map((insight, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-cyan-400 mr-2">•</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanPrediction;