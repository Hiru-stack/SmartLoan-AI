"""
Create a mock pre-trained ML model for SmartLoan AI
This script generates a sample Random Forest model for testing purposes
"""

import pickle
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler

# Create a simple Random Forest model
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=15,
    random_state=42,
    n_jobs=-1
)

# Generate synthetic training data
# Features: 11 features as per the application
np.random.seed(42)
X_train = np.random.rand(1000, 11)  # 1000 samples, 11 features in 0-1 range

# Generate random labels (0 = Rejected, 1 = Approved)
# Bias towards more approvals (70% approved)
y_train = np.random.choice([0, 1], size=1000, p=[0.3, 0.7])

# Fit the model
model.fit(X_train, y_train)

# Save the model
with open('../loan_model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("✓ Mock loan_model.pkl created successfully!")
print(f"  Model Type: {type(model).__name__}")
print(f"  Number of estimators: {model.n_estimators}")
print(f"  Model accuracy on training data: {model.score(X_train, y_train):.2%}")
print(f"  Model saved to: loan_model.pkl")
