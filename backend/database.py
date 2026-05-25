"""
SmartLoan AI - Database Module
Manages SQLite database for prediction history, activity logs, and real-time statistics
"""

import sqlite3
import os
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

DB_PATH = os.path.join(os.path.dirname(__file__), 'smartloan.db')

def get_db_connection():
    """Establish a connection to the SQLite database."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database tables and seed sample data if empty."""
    logger.info(f"Initializing database at {DB_PATH}")
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create predictions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            gender TEXT,
            married TEXT,
            dependents TEXT,
            education TEXT,
            self_employed TEXT,
            applicant_income REAL,
            coapplicant_income REAL,
            loan_amount REAL,
            loan_term INTEGER,
            credit_history INTEGER,
            property_area TEXT,
            prediction_outcome TEXT,
            approval_probability REAL,
            risk_score REAL,
            risk_category TEXT,
            confidence REAL,
            insights TEXT,
            timestamp TEXT
        )
    ''')
    
    # Create user_activities table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_activities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            activity_type TEXT,
            description TEXT,
            timestamp TEXT
        )
    ''')
    
    conn.commit()
    
    # Check if empty, seed baseline data
    cursor.execute("SELECT COUNT(*) FROM predictions")
    count = cursor.fetchone()[0]
    
    if count == 0:
        logger.info("Seeding baseline predictions into database...")
        seed_data = [
            # Low Risk / Approved
            ('Male', 'Yes', '1', 'Graduate', 'No', 450000.0, 150000.0, 2500000.0, 360, 1, 'Semiurban', 'APPROVED', 88.5, 18.0, 'LOW', 91.2, 
             json.dumps(["Strong credit history supports loan approval", "Stable family situation may positively influence approval decision", "Low risk profile - excellent approval prospects", "✓ Recommended for approval based on ML analysis"]), 
             "2026-05-19T10:15:30"),
            # High Risk / Rejected
            ('Male', 'No', '0', 'Not Graduate', 'Yes', 120000.0, 0.0, 3500000.0, 360, 0, 'Rural', 'REJECTED', 12.4, 85.0, 'HIGH', 88.0, 
             json.dumps(["Poor credit history increases loan default risk", "High loan-to-income ratio - consider reducing loan amount", "Self-employed status may require additional income documentation", "High risk profile - may require additional documentation and verification", "✗ Not recommended for approval - consider reapplication after improving profile"]), 
             "2026-05-19T11:20:45"),
            # Medium Risk / Approved
            ('Female', 'Yes', '2', 'Graduate', 'No', 280000.0, 180000.0, 1800000.0, 240, 1, 'Urban', 'APPROVED', 76.2, 42.0, 'MEDIUM', 79.5, 
             json.dumps(["Strong credit history supports loan approval", "Loan-to-income ratio is moderate - manageable monthly payments expected", "Medium risk profile - standard approval process applies", "✓ Recommended for approval based on ML analysis"]), 
             "2026-05-19T12:05:12"),
            # Medium Risk / Rejected
            ('Male', 'No', '3+', 'Graduate', 'No', 150000.0, 80000.0, 2000000.0, 360, 0, 'Rural', 'REJECTED', 28.5, 68.0, 'MEDIUM', 71.0, 
             json.dumps(["Poor credit history increases loan default risk", "High risk profile - may require additional documentation and verification", "✗ Not recommended for approval - consider reapplication after improving profile"]), 
             "2026-05-19T13:45:00"),
            # Low Risk / Approved
            ('Female', 'No', '0', 'Graduate', 'No', 350000.0, 0.0, 1200000.0, 180, 1, 'Semiurban', 'APPROVED', 92.0, 15.0, 'LOW', 95.0, 
             json.dumps(["Strong credit history supports loan approval", "Strong income-to-loan ratio indicates good repayment capacity", "Low risk profile - excellent approval prospects", "✓ Recommended for approval based on ML analysis"]), 
             "2026-05-19T14:10:18"),
        ]
        
        cursor.executemany('''
            INSERT INTO predictions (
                gender, married, dependents, education, self_employed, 
                applicant_income, coapplicant_income, loan_amount, loan_term, 
                credit_history, property_area, prediction_outcome, 
                approval_probability, risk_score, risk_category, confidence, 
                insights, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', seed_data)
        
        # Seed activities
        seed_activities = [
            ("SYSTEM", "SmartLoan AI Platform initialized", "2026-05-19T09:00:00"),
            ("PREDICTION", "Seeded baseline application for Applicant Roshan Perera (APPROVED)", "2026-05-19T10:15:30"),
            ("PREDICTION", "Seeded baseline application for Applicant Nirmala De Silva (REJECTED)", "2026-05-19T11:20:45"),
            ("PREDICTION", "Seeded baseline application for Applicant Anil Jayawardena (APPROVED)", "2026-05-19T12:05:12"),
            ("PREDICTION", "Seeded baseline application for Applicant Samanthi Koraluwa (APPROVED)", "2026-05-19T14:10:18"),
        ]
        
        cursor.executemany('''
            INSERT INTO user_activities (activity_type, description, timestamp)
            VALUES (?, ?, ?)
        ''', seed_activities)
        
        conn.commit()
        logger.info("Baseline seed successfully completed.")
        
    conn.close()

def save_prediction(data, outcome, probability, risk_score, risk_category, confidence, insights):
    """Save a loan prediction record and log corresponding user activity."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        timestamp = datetime.now().isoformat()
        
        # Save prediction
        cursor.execute('''
            INSERT INTO predictions (
                gender, married, dependents, education, self_employed, 
                applicant_income, coapplicant_income, loan_amount, loan_term, 
                credit_history, property_area, prediction_outcome, 
                approval_probability, risk_score, risk_category, confidence, 
                insights, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data.get('gender'),
            data.get('married'),
            data.get('dependents'),
            data.get('education'),
            data.get('self_employed'),
            float(data.get('applicant_income', 0)),
            float(data.get('coapplicant_income', 0)),
            float(data.get('loan_amount', 0)),
            int(data.get('loan_term', 360)),
            int(data.get('credit_history', 1)),
            data.get('property_area'),
            outcome,
            float(probability),
            float(risk_score),
            risk_category,
            float(confidence),
            json.dumps(insights),
            timestamp
        ))
        
        # Log activity
        applicant_desc = f"New prediction made: {outcome} (Risk: {risk_category}, Probability: {probability:.1f}%)"
        cursor.execute('''
            INSERT INTO user_activities (activity_type, description, timestamp)
            VALUES (?, ?, ?)
        ''', ('PREDICTION', applicant_desc, timestamp))
        
        conn.commit()
        conn.close()
        logger.info(f"Saved prediction successfully with outcome {outcome}")
        return True
    except Exception as e:
        logger.error(f"Error saving prediction to DB: {str(e)}")
        return False

def log_activity(activity_type, description):
    """Log an arbitrary user activity."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        timestamp = datetime.now().isoformat()
        cursor.execute('''
            INSERT INTO user_activities (activity_type, description, timestamp)
            VALUES (?, ?, ?)
        ''', (activity_type, description, timestamp))
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        logger.error(f"Error logging activity: {str(e)}")
        return False

def get_recent_predictions(limit=10):
    """Retrieve the most recent predictions."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT * FROM predictions 
            ORDER BY id DESC LIMIT ?
        ''', (limit,))
        rows = cursor.fetchall()
        predictions = [dict(row) for row in rows]
        
        # Parse insights JSON back to list
        for p in predictions:
            if p['insights']:
                p['insights'] = json.loads(p['insights'])
        conn.close()
        return predictions
    except Exception as e:
        logger.error(f"Error fetching recent predictions: {str(e)}")
        return []

def get_recent_activities(limit=10):
    """Retrieve the most recent user activities."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT * FROM user_activities 
            ORDER BY id DESC LIMIT ?
        ''', (limit,))
        rows = cursor.fetchall()
        activities = [dict(row) for row in rows]
        conn.close()
        return activities
    except Exception as e:
        logger.error(f"Error fetching recent activities: {str(e)}")
        return []

def get_statistics():
    """Calculate and return system stats dynamically from SQLite DB."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Total counts
        cursor.execute("SELECT COUNT(*) FROM predictions")
        total = cursor.fetchone()[0]
        
        if total == 0:
            conn.close()
            return None
            
        # Approval counts
        cursor.execute("SELECT COUNT(*) FROM predictions WHERE prediction_outcome = 'APPROVED'")
        approved = cursor.fetchone()[0]
        approval_rate = round((approved / total) * 100, 1)
        
        # Averages
        cursor.execute("SELECT AVG(loan_amount) FROM predictions WHERE prediction_outcome = 'APPROVED'")
        avg_loan = cursor.fetchone()[0] or 0.0
        
        cursor.execute("SELECT AVG(risk_score) FROM predictions")
        avg_risk = round(cursor.fetchone()[0] or 0.0, 1)
        
        # Risk distribution
        cursor.execute("SELECT COUNT(*) FROM predictions WHERE risk_category = 'LOW'")
        low_risk = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM predictions WHERE risk_category = 'MEDIUM'")
        med_risk = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM predictions WHERE risk_category = 'HIGH'")
        high_risk = cursor.fetchone()[0]
        
        # Approval rate by area
        cursor.execute("SELECT property_area, COUNT(*), SUM(CASE WHEN prediction_outcome = 'APPROVED' THEN 1 ELSE 0 END) FROM predictions GROUP BY property_area")
        area_rows = cursor.fetchall()
        approval_by_area = {}
        for row in area_rows:
            area, cnt, app_cnt = row[0], row[1], row[2]
            approval_by_area[area] = round((app_cnt / cnt) * 100, 1) if cnt > 0 else 0
            
        # Approval rate by gender
        cursor.execute("SELECT gender, COUNT(*), SUM(CASE WHEN prediction_outcome = 'APPROVED' THEN 1 ELSE 0 END) FROM predictions GROUP BY gender")
        gender_rows = cursor.fetchall()
        approval_by_gender = {}
        for row in gender_rows:
            gender, cnt, app_cnt = row[0], row[1], row[2]
            approval_by_gender[gender] = round((app_cnt / cnt) * 100, 1) if cnt > 0 else 0

        # Approval rate by education
        cursor.execute("SELECT education, COUNT(*), SUM(CASE WHEN prediction_outcome = 'APPROVED' THEN 1 ELSE 0 END) FROM predictions GROUP BY education")
        edu_rows = cursor.fetchall()
        approval_by_education = {}
        for row in edu_rows:
            edu, cnt, app_cnt = row[0], row[1], row[2]
            approval_by_education[edu] = round((app_cnt / cnt) * 100, 1) if cnt > 0 else 0
            
        # Approval by income range
        # Low (<200k), Medium (200k - 500k), High (500k+)
        cursor.execute('''
            SELECT 
                SUM(CASE WHEN (applicant_income + coapplicant_income) < 200000 THEN 1 ELSE 0 END) as low_count,
                SUM(CASE WHEN (applicant_income + coapplicant_income) < 200000 AND prediction_outcome = 'APPROVED' THEN 1 ELSE 0 END) as low_app,
                SUM(CASE WHEN (applicant_income + coapplicant_income) >= 200000 AND (applicant_income + coapplicant_income) <= 500000 THEN 1 ELSE 0 END) as med_count,
                SUM(CASE WHEN (applicant_income + coapplicant_income) >= 200000 AND (applicant_income + coapplicant_income) <= 500000 AND prediction_outcome = 'APPROVED' THEN 1 ELSE 0 END) as med_app,
                SUM(CASE WHEN (applicant_income + coapplicant_income) > 500000 THEN 1 ELSE 0 END) as high_count,
                SUM(CASE WHEN (applicant_income + coapplicant_income) > 500000 AND prediction_outcome = 'APPROVED' THEN 1 ELSE 0 END) as high_app
            FROM predictions
        ''')
        income_row = cursor.fetchone()
        income_ranges = {
            'Low (0-2L)': round((income_row[1] / income_row[0]) * 100, 1) if income_row[0] and income_row[0] > 0 else 0,
            'Medium (2-5L)': round((income_row[3] / income_row[2]) * 100, 1) if income_row[2] and income_row[2] > 0 else 0,
            'High (5L+)': round((income_row[5] / income_row[4]) * 100, 1) if income_row[4] and income_row[4] > 0 else 0,
        }
        
        # High Risk Applicants
        cursor.execute("SELECT * FROM predictions WHERE risk_category = 'HIGH' ORDER BY id DESC LIMIT 10")
        high_risk_rows = cursor.fetchall()
        high_risk_applicants = []
        for idx, r in enumerate(high_risk_rows):
            ins = json.loads(r['insights']) if r['insights'] else []
            reasons = [item for item in ins if ("Poor" in item or "High" in item or "Unstable" in item or "Self-employed" in item or "Not recommended" in item or "risk" in item.lower())]
            if not reasons:
                reasons = ["High-risk profile flagged"]
            high_risk_applicants.append({
                'id': f"APP{r['id']:03d}",
                'name': f"Applicant #{r['id']}",
                'riskScore': r['risk_score'],
                'riskLevel': 'High',
                'reasons': reasons[:3],
                'loanAmount': r['loan_amount'],
                'status': 'Approved' if r['prediction_outcome'] == 'APPROVED' else 'Rejected'
            })
            
        stats = {
            'system_stats': {
                'total_predictions': total,
                'approval_rate': approval_rate,
                'average_risk_score': avg_risk,
                'average_loan_amount': avg_loan
            },
            'risk_distribution': {
                'low': round((low_risk / total) * 100, 1),
                'medium': round((med_risk / total) * 100, 1),
                'high': round((high_risk / total) * 100, 1),
                'low_count': low_risk,
                'medium_count': med_risk,
                'high_count': high_risk
            },
            'approval_by_area': {
                'Urban': approval_by_area.get('Urban', 0.0),
                'Semiurban': approval_by_area.get('Semiurban', 0.0),
                'Rural': approval_by_area.get('Rural', 0.0)
            },
            'approval_by_gender': {
                'Male': approval_by_gender.get('Male', 0.0),
                'Female': approval_by_gender.get('Female', 0.0)
            },
            'approval_by_education': {
                'Graduate': approval_by_education.get('Graduate', 0.0),
                'Not Graduate': approval_by_education.get('Not Graduate', 0.0)
            },
            'income_ranges': income_ranges,
            'high_risk_applicants': high_risk_applicants
        }
        
        conn.close()
        return stats
    except Exception as e:
        logger.error(f"Error computing DB statistics: {str(e)}")
        return None
