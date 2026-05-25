"""
Risk Analysis Module
Calculates credit risk scores and categorizes applicant risk levels
"""

import logging

logger = logging.getLogger(__name__)

class RiskAnalyzer:
    """Analyzes credit risk and generates financial insights."""
    
    def __init__(self):
        """Initialize risk analyzer with thresholds."""
        self.low_risk_threshold = 30
        self.high_risk_threshold = 70
        
    def calculate_risk_score(self, data):
        """
        Calculate a comprehensive risk score (0-100).
        
        Args:
            data (dict): Applicant information
            
        Returns:
            float: Risk score between 0 and 100
        """
        try:
            risk_score = 50  # Base score
            
            # Credit history (most important factor)
            credit_history = data.get('credit_history', 0)
            if credit_history == 0:
                risk_score += 30
            else:
                risk_score -= 15
            
            # Income analysis
            applicant_income = data.get('applicant_income', 0)
            coapplicant_income = data.get('coapplicant_income', 0)
            total_income = applicant_income + coapplicant_income
            loan_amount = data.get('loan_amount', 0)
            
            if loan_amount > 0 and total_income > 0:
                loan_to_income_ratio = loan_amount / total_income
                if loan_to_income_ratio > 3:
                    risk_score += 20
                elif loan_to_income_ratio > 2:
                    risk_score += 10
                elif loan_to_income_ratio > 1:
                    risk_score += 5
                else:
                    risk_score -= 10
            
            # Loan term analysis
            loan_term = data.get('loan_term', 360)
            if loan_term > 480:  # > 40 years
                risk_score += 10
            elif loan_term < 120:  # < 10 years
                risk_score += 5
            else:
                risk_score -= 5
            
            # Employment status
            self_employed = data.get('self_employed', 'No')
            if self_employed in ['Yes', 'yes', 1, '1']:
                risk_score += 10
            else:
                risk_score -= 5
            
            # Marital status (stability factor)
            married = data.get('married', 'No')
            if married in ['Yes', 'yes', 1, '1']:
                risk_score -= 5
            else:
                risk_score += 5
            
            # Dependents (responsibility factor)
            dependents = data.get('dependents', 0)
            if isinstance(dependents, str):
                if dependents == '3+':
                    dependents = 3
                else:
                    dependents = int(dependents)
            
            if dependents >= 3:
                risk_score += 15
            elif dependents >= 2:
                risk_score += 10
            elif dependents >= 1:
                risk_score += 5
            else:
                risk_score -= 5
            
            # Education (proxy for income stability)
            education = data.get('education', 'Not Graduate')
            if education in ['Graduate', 'graduate']:
                risk_score -= 5
            else:
                risk_score += 5
            
            # Property area
            property_area = data.get('property_area', 'Urban')
            if property_area == 'Rural':
                risk_score += 10
            elif property_area == 'Semiurban':
                risk_score += 5
            
            # Normalize score to 0-100 range
            risk_score = max(0, min(100, risk_score))
            
            return risk_score
            
        except Exception as e:
            logger.error(f"Error calculating risk score: {str(e)}")
            return 50.0  # Return neutral score on error
    
    def categorize_risk(self, risk_score):
        """
        Categorize risk level based on score.
        
        Args:
            risk_score (float): Risk score between 0 and 100
            
        Returns:
            str: Risk category (LOW, MEDIUM, HIGH)
        """
        if risk_score <= self.low_risk_threshold:
            return 'LOW'
        elif risk_score <= self.high_risk_threshold:
            return 'MEDIUM'
        else:
            return 'HIGH'
    
    def generate_insights(self, data, prediction, risk_score):
        """
        Generate actionable financial insights.
        
        Args:
            data (dict): Applicant information
            prediction (int): Loan approval prediction (1=approved, 0=rejected)
            risk_score (float): Calculated risk score
            
        Returns:
            list: List of insight strings
        """
        insights = []
        
        try:
            # Credit history insights
            credit_history = data.get('credit_history', 0)
            if credit_history == 0:
                insights.append("Building or maintaining a good credit history would improve loan prospects")
            else:
                insights.append("Strong credit history supports loan approval")
            
            # Income insights
            applicant_income = data.get('applicant_income', 0)
            coapplicant_income = data.get('coapplicant_income', 0)
            total_income = applicant_income + coapplicant_income
            loan_amount = data.get('loan_amount', 0)
            
            if total_income > 0:
                loan_to_income_ratio = loan_amount / total_income
                if loan_to_income_ratio > 3:
                    insights.append(f"Loan amount is {loan_to_income_ratio:.1f}x annual income - consider reducing loan amount")
                elif loan_to_income_ratio > 2:
                    insights.append("Loan-to-income ratio is moderate - manageable monthly payments expected")
                else:
                    insights.append("Strong income-to-loan ratio indicates good repayment capacity")
            
            # Employment insights
            self_employed = data.get('self_employed', 'No')
            if self_employed in ['Yes', 'yes', 1, '1']:
                insights.append("Self-employed status may require additional income documentation")
            else:
                insights.append("Salaried employment provides income stability")
            
            # Marital and dependent insights
            married = data.get('married', 'No')
            dependents = data.get('dependents', 0)
            if isinstance(dependents, str):
                dependents = 3 if dependents == '3+' else int(dependents)
            
            if married in ['Yes', 'yes', 1, '1'] and dependents > 0:
                insights.append("Stable family situation may positively influence approval decision")
            
            # Risk category insights
            risk_category = self.categorize_risk(risk_score)
            if risk_category == 'LOW':
                insights.append("Low risk profile - excellent approval prospects")
            elif risk_category == 'MEDIUM':
                insights.append("Medium risk profile - standard approval process applies")
            else:
                insights.append("High risk profile - may require additional documentation and verification")
            
            # Recommendations
            if prediction == 1:  # Approved
                insights.append("✓ Recommended for approval based on ML analysis")
            else:  # Rejected
                insights.append("✗ Not recommended for approval - consider reapplication after improving profile")
            
            return insights
            
        except Exception as e:
            logger.error(f"Error generating insights: {str(e)}")
            return ["Unable to generate insights at this time"]
    
    def get_risk_metrics_summary(self, data, risk_score):
        """
        Get a summary of key risk metrics.
        
        Args:
            data (dict): Applicant information
            risk_score (float): Risk score
            
        Returns:
            dict: Dictionary of metric names and values
        """
        try:
            applicant_income = data.get('applicant_income', 0)
            coapplicant_income = data.get('coapplicant_income', 0)
            total_income = applicant_income + coapplicant_income
            loan_amount = data.get('loan_amount', 0)
            
            loan_to_income = loan_amount / total_income if total_income > 0 else 0
            
            return {
                'total_income': round(total_income, 2),
                'loan_amount': round(loan_amount, 2),
                'loan_to_income_ratio': round(loan_to_income, 2),
                'monthly_income': round(total_income / 12, 2),
                'estimated_monthly_emi': round((loan_amount * 0.01) / (data.get('loan_term', 360) / 12), 2),
                'credit_history': bool(data.get('credit_history', 0)),
                'employment_type': 'Self-Employed' if data.get('self_employed') in ['Yes', 'yes', 1, '1'] else 'Salaried'
            }
        except Exception as e:
            logger.error(f"Error generating metrics summary: {str(e)}")
            return {}
