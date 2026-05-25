"""
Data Preprocessing Module
Handles feature engineering, encoding, and normalization for loan applications
"""

import numpy as np
import logging
from sklearn.preprocessing import LabelEncoder, StandardScaler

logger = logging.getLogger(__name__)

class DataPreprocessor:
    """Preprocesses raw loan application data for model prediction."""
    
    def __init__(self):
        """Initialize the preprocessor with encoding mappings."""
        # Label encodings based on typical loan dataset structure
        self.gender_map = {'Male': 1, 'Female': 0}
        self.married_map = {'Yes': 1, 'No': 0}
        self.education_map = {'Graduate': 1, 'Not Graduate': 0}
        self.self_employed_map = {'Yes': 1, 'No': 0}
        self.property_area_map = {'Urban': 2, 'Semiurban': 1, 'Rural': 0}
        self.dependents_map = {'0': 0, '1': 1, '2': 2, '3+': 3}
        
        # Feature column order (must match model training)
        self.feature_columns = [
            'Gender', 'Married', 'Dependents', 'Education', 'Self_Employed',
            'ApplicantIncome', 'CoapplicantIncome', 'LoanAmount', 'Loan_Amount_Term',
            'Credit_History', 'Property_Area'
        ]
        
    def preprocess(self, data):
        """
        Preprocess raw applicant data.
        
        Args:
            data (dict): Raw applicant information
            
        Returns:
            np.ndarray: Preprocessed features ready for model prediction
        """
        try:
            # Create a copy to avoid modifying original data
            processed = {}
            
            # Encode categorical variables
            processed['Gender'] = self.gender_map.get(data.get('gender'), 0)
            processed['Married'] = self.married_map.get(data.get('married'), 0)
            processed['Dependents'] = self._encode_dependents(data.get('dependents', 0))
            processed['Education'] = self.education_map.get(data.get('education'), 0)
            processed['Self_Employed'] = self.self_employed_map.get(data.get('self_employed'), 0)
            
            # Handle numerical features
            processed['ApplicantIncome'] = float(data.get('applicant_income', 0))
            processed['CoapplicantIncome'] = float(data.get('coapplicant_income', 0))
            processed['LoanAmount'] = float(data.get('loan_amount', 0)) / 1000  # Normalize to thousands
            processed['Loan_Amount_Term'] = float(data.get('loan_term', 360))
            processed['Credit_History'] = int(data.get('credit_history', 0))
            
            # Encode property area
            processed['Property_Area'] = self.property_area_map.get(data.get('property_area'), 0)
            
            # Create feature array in correct order
            features = np.array([
                [processed[col] for col in self.feature_columns]
            ])
            
            # Apply normalization/scaling to numerical features
            features = self._normalize_features(features)
            
            logger.info("Data preprocessing completed successfully")
            return features
            
        except ValueError as e:
            logger.error(f"Error during preprocessing: {str(e)}")
            raise ValueError(f"Invalid data format: {str(e)}")
        except Exception as e:
            logger.error(f"Unexpected error during preprocessing: {str(e)}")
            raise
    
    def _encode_dependents(self, value):
        """Encode dependents field."""
        try:
            if isinstance(value, int):
                if value == 0:
                    return 0
                elif value == 1:
                    return 1
                elif value == 2:
                    return 2
                elif value >= 3:
                    return 3
            elif isinstance(value, str):
                return self.dependents_map.get(value, 0)
            return 0
        except:
            return 0
    
    def _normalize_features(self, features):
        """
        Apply feature normalization.
        Note: In production, use a fitted scaler loaded from training.
        """
        try:
            # Indices of numerical columns that should be scaled
            # ApplicantIncome(5), CoapplicantIncome(6), LoanAmount(7), Loan_Amount_Term(8)
            numerical_indices = [5, 6, 7, 8]
            
            # Simple min-max normalization for key features
            # Note: These ranges are approximate based on typical loan datasets
            # In production, load actual training data statistics
            
            if features[0, 5] > 0:  # ApplicantIncome
                features[0, 5] = min(features[0, 5] / 100000, 1)
            
            if features[0, 6] > 0:  # CoapplicantIncome
                features[0, 6] = min(features[0, 6] / 100000, 1)
            
            if features[0, 7] > 0:  # LoanAmount
                features[0, 7] = min(features[0, 7] / 500, 1)
            
            if features[0, 8] > 0:  # Loan_Amount_Term
                features[0, 8] = features[0, 8] / 360
            
            return features
            
        except Exception as e:
            logger.warning(f"Error during normalization: {str(e)}, returning original features")
            return features
    
    def get_feature_importance_labels(self):
        """Get human-readable feature labels."""
        return {
            'Gender': 'Gender',
            'Married': 'Marital Status',
            'Dependents': 'Number of Dependents',
            'Education': 'Education Level',
            'Self_Employed': 'Employment Type',
            'ApplicantIncome': 'Applicant Income',
            'CoapplicantIncome': 'Co-applicant Income',
            'LoanAmount': 'Loan Amount',
            'Loan_Amount_Term': 'Loan Term (Months)',
            'Credit_History': 'Credit History',
            'Property_Area': 'Property Area'
        }
