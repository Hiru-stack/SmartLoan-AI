# SmartLoan AI - API Documentation

## Overview

The SmartLoan AI backend provides a comprehensive RESTful API for loan predictions, risk analysis, and analytics. All endpoints return JSON responses and follow REST conventions.

---

## Base URL

```
http://localhost:5000/api
```

In production, replace `localhost:5000` with your server URL.

---

## Authentication

Currently, no authentication is required. In production, implement:
- API Keys
- JWT tokens
- OAuth 2.0
- Rate limiting

---

## Response Format

All successful responses follow this format:

```json
{
    "status": "success",
    "data": { /* response data */ },
    "timestamp": "2024-05-12T10:30:00",
    "request_id": "unique-request-id"
}
```

Error responses:

```json
{
    "error": "Error message",
    "error_code": "ERROR_CODE",
    "timestamp": "2024-05-12T10:30:00"
}
```

---

## Endpoints

### 1. Health Check

Check if the API is running and model is loaded.

**Endpoint:**
```
GET /api/health
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/health
```

**Response (200 OK):**
```json
{
    "status": "healthy",
    "timestamp": "2024-05-12T10:30:00",
    "model_loaded": true
}
```

**Status Codes:**
- `200 OK` - API is healthy and model is loaded
- `500 Internal Server Error` - Model failed to load

---

### 2. Loan Prediction

Predict loan approval for a single applicant.

**Endpoint:**
```
POST /api/predict
```

**Content-Type:** `application/json`

**Request Body:**

```json
{
    "gender": "Male",
    "married": "Yes",
    "dependents": 2,
    "education": "Graduate",
    "self_employed": "No",
    "applicant_income": 500000,
    "coapplicant_income": 150000,
    "loan_amount": 400000,
    "loan_term": 360,
    "credit_history": 1,
    "property_area": "Urban"
}
```

**Field Descriptions:**

| Field | Type | Valid Values | Example |
|-------|------|--------------|---------|
| `gender` | string | "Male", "Female" | "Male" |
| `married` | string | "Yes", "No" | "Yes" |
| `dependents` | integer/string | 0, 1, 2, "3+" | 2 |
| `education` | string | "Graduate", "Not Graduate" | "Graduate" |
| `self_employed` | string | "Yes", "No" | "No" |
| `applicant_income` | number | > 0 | 500000 |
| `coapplicant_income` | number | ≥ 0 | 150000 |
| `loan_amount` | number | > 0 | 400000 |
| `loan_term` | integer | 12-480 months | 360 |
| `credit_history` | integer | 0, 1 | 1 |
| `property_area` | string | "Urban", "Semiurban", "Rural" | "Urban" |

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "gender": "Male",
    "married": "Yes",
    "dependents": 2,
    "education": "Graduate",
    "self_employed": "No",
    "applicant_income": 500000,
    "coapplicant_income": 150000,
    "loan_amount": 400000,
    "loan_term": 360,
    "credit_history": 1,
    "property_area": "Urban"
  }'
```

**Response (200 OK):**

```json
{
    "prediction": "APPROVED",
    "approval_probability": 85.5,
    "risk_score": 25.3,
    "risk_category": "LOW",
    "confidence": 92.1,
    "timestamp": "2024-05-12T10:30:00",
    "insights": [
        "Strong credit history supports loan approval",
        "Strong income-to-loan ratio indicates good repayment capacity",
        "Low risk profile - excellent approval prospects",
        "✓ Recommended for approval based on ML analysis"
    ],
    "applicant_summary": {
        "total_income": 650000,
        "loan_amount": 400000,
        "credit_history": true,
        "property_area": "Urban"
    }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `prediction` | string | "APPROVED" or "REJECTED" |
| `approval_probability` | number | Probability of approval (0-100%) |
| `risk_score` | number | Credit risk score (0-100) |
| `risk_category` | string | "LOW", "MEDIUM", or "HIGH" |
| `confidence` | number | Model confidence level (0-100%) |
| `timestamp` | string | ISO 8601 timestamp |
| `insights` | array | Financial insights and recommendations |
| `applicant_summary` | object | Summary of applicant financial data |

**Error Response (400 Bad Request):**
```json
{
    "error": "Missing required fields",
    "missing_fields": ["gender", "loan_amount"],
    "timestamp": "2024-05-12T10:30:00"
}
```

**Error Response (400 Validation Error):**
```json
{
    "error": "Validation error: Invalid loan term",
    "timestamp": "2024-05-12T10:30:00"
}
```

**Status Codes:**
- `200 OK` - Prediction successful
- `400 Bad Request` - Missing or invalid fields
- `500 Internal Server Error` - Server error during prediction

---

### 3. Batch Prediction

Process multiple loan applications in a single request.

**Endpoint:**
```
POST /api/batch-predict
```

**Content-Type:** `application/json`

**Request Body:**

```json
{
    "applications": [
        {
            "gender": "Male",
            "married": "Yes",
            "dependents": 2,
            "education": "Graduate",
            "self_employed": "No",
            "applicant_income": 500000,
            "coapplicant_income": 150000,
            "loan_amount": 400000,
            "loan_term": 360,
            "credit_history": 1,
            "property_area": "Urban"
        },
        {
            "gender": "Female",
            "married": "No",
            "dependents": 0,
            "education": "Not Graduate",
            "self_employed": "Yes",
            "applicant_income": 300000,
            "coapplicant_income": 0,
            "loan_amount": 200000,
            "loan_term": 180,
            "credit_history": 0,
            "property_area": "Rural"
        }
    ]
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/batch-predict \
  -H "Content-Type: application/json" \
  -d @batch_request.json
```

**Response (200 OK):**

```json
{
    "total_applications": 2,
    "processed": 2,
    "failed": 0,
    "results": [
        {
            "index": 0,
            "prediction": "APPROVED",
            "approval_probability": 85.5,
            "risk_score": 25.3
        },
        {
            "index": 1,
            "prediction": "REJECTED",
            "approval_probability": 35.2,
            "risk_score": 72.1
        }
    ],
    "timestamp": "2024-05-12T10:30:00"
}
```

**Batch Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `total_applications` | integer | Total applications in request |
| `processed` | integer | Successfully processed applications |
| `failed` | integer | Failed applications |
| `results` | array | Results for each application |

**Status Codes:**
- `200 OK` - Batch processing completed
- `400 Bad Request` - Invalid request format
- `500 Internal Server Error` - Server error

---

### 4. Analytics Data

Get system analytics and statistics.

**Endpoint:**
```
GET /api/analytics
```

**Query Parameters:** None

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/analytics
```

**Response (200 OK):**

```json
{
    "system_stats": {
        "total_predictions": 1234,
        "approval_rate": 65.5,
        "average_risk_score": 45.3,
        "average_loan_amount": 150000
    },
    "risk_distribution": {
        "low": 35,
        "medium": 45,
        "high": 20
    },
    "approval_by_area": {
        "Urban": 70,
        "Semiurban": 60,
        "Rural": 55
    },
    "income_ranges": {
        "Low (0-2L)": 40,
        "Medium (2-5L)": 70,
        "High (5L+)": 85
    },
    "timestamp": "2024-05-12T10:30:00"
}
```

**Status Codes:**
- `200 OK` - Analytics retrieved successfully
- `500 Internal Server Error` - Failed to retrieve analytics

---

### 5. Risk Guidelines

Get risk assessment guidelines and thresholds.

**Endpoint:**
```
GET /api/risk-guidelines
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/risk-guidelines
```

**Response (200 OK):**

```json
{
    "low_risk": {
        "score_range": "0-30",
        "description": "Low risk applicant",
        "recommendation": "Approve with standard terms",
        "color": "green"
    },
    "medium_risk": {
        "score_range": "31-70",
        "description": "Medium risk applicant",
        "recommendation": "Approve with additional verification",
        "color": "yellow"
    },
    "high_risk": {
        "score_range": "71-100",
        "description": "High risk applicant",
        "recommendation": "Requires manual review",
        "color": "red"
    }
}
```

**Status Codes:**
- `200 OK` - Guidelines retrieved successfully
- `500 Internal Server Error` - Failed to retrieve guidelines

---

## Error Handling

### Common Error Codes

| Code | Message | Solution |
|------|---------|----------|
| 400 | Missing required fields | Ensure all fields are provided |
| 400 | Invalid data format | Check data types and valid values |
| 400 | Validation error | Review field values against requirements |
| 500 | Model not loaded | Ensure model file exists at correct path |
| 500 | Internal server error | Check server logs for details |

### Error Response Example

```json
{
    "error": "Missing required fields",
    "missing_fields": ["gender", "loan_amount"],
    "timestamp": "2024-05-12T10:30:00"
}
```

---

## Rate Limiting

Currently not implemented. For production:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1620864600
```

---

## Data Validation Rules

### Gender
- Must be "Male" or "Female"
- Case-sensitive

### Marital Status
- Must be "Yes" or "No"
- For married/unmarried

### Dependents
- Must be 0, 1, 2, or "3+"
- String or integer accepted

### Education
- Must be "Graduate" or "Not Graduate"

### Employment
- Must be "Yes" or "No"
- For self-employed status

### Income Fields
- Must be non-negative numbers
- Can be 0 for co-applicant income
- Measured in currency units

### Loan Amount
- Must be positive number
- Cannot be zero

### Loan Term
- Must be 12-480 months
- Typically 36, 60, 120, 180, 240, 360

### Credit History
- Must be 0 (no/bad) or 1 (yes/good)

### Property Area
- Must be "Urban", "Semiurban", or "Rural"

---

## Integration Examples

### Python with Requests

```python
import requests
import json

API_URL = "http://localhost:5000/api"

def predict_loan(applicant_data):
    response = requests.post(
        f"{API_URL}/predict",
        json=applicant_data,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"Error: {response.status_code}")
        return None

# Example usage
applicant = {
    "gender": "Male",
    "married": "Yes",
    "dependents": 2,
    "education": "Graduate",
    "self_employed": "No",
    "applicant_income": 500000,
    "coapplicant_income": 150000,
    "loan_amount": 400000,
    "loan_term": 360,
    "credit_history": 1,
    "property_area": "Urban"
}

result = predict_loan(applicant)
print(json.dumps(result, indent=2))
```

### JavaScript with Fetch

```javascript
const API_URL = "http://localhost:5000/api";

async function predictLoan(applicantData) {
    try {
        const response = await fetch(`${API_URL}/predict`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(applicantData)
        });
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }
        
        const result = await response.json();
        return result;
    } catch (error) {
        console.error("Error:", error);
        return null;
    }
}

// Example usage
const applicant = {
    gender: "Male",
    married: "Yes",
    dependents: 2,
    education: "Graduate",
    self_employed: "No",
    applicant_income: 500000,
    coapplicant_income: 150000,
    loan_amount: 400000,
    loan_term: 360,
    credit_history: 1,
    property_area: "Urban"
};

predictLoan(applicant).then(result => {
    console.log(JSON.stringify(result, null, 2));
});
```

### cURL Request

```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{\
    "gender": "Male",\
    "married": "Yes",\
    "dependents": 2,\
    "education": "Graduate",\
    "self_employed": "No",\
    "applicant_income": 500000,\
    "coapplicant_income": 150000,\
    "loan_amount": 400000,\
    "loan_term": 360,\
    "credit_history": 1,\
    "property_area": "Urban"\
  }'
```

---

## Performance Metrics

- **Average Response Time**: 150-300ms
- **Batch Processing**: ~500ms for 100 applications
- **Throughput**: 100+ requests/second on standard hardware
- **Model Latency**: <100ms per prediction
- **Data Preprocessing**: <50ms

---

## CORS Configuration

Enable CORS for frontend integration:

```python
# In app.py
from flask_cors import CORS

CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:8000", "http://localhost:3000"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type"]
    }
})
```

---

## Security Recommendations

1. **Validate All Input**: Implement strict input validation
2. **Use HTTPS**: Always use HTTPS in production
3. **API Authentication**: Implement JWT or OAuth2
4. **Rate Limiting**: Limit requests per user/IP
5. **Data Encryption**: Encrypt sensitive data in transit and at rest
6. **Error Handling**: Don't expose internal errors to clients
7. **CORS**: Restrict to known domains
8. **Logging**: Log all API requests for audit trails

---

## Versioning

Current API Version: **v1.0**

Future versions will include:
- Versioned endpoints (`/api/v2/predict`)
- Backward compatibility support
- Deprecation notices

---

## Changelog

### v1.0.0 (2024-05-12)
- Initial API release
- Prediction endpoint
- Batch prediction support
- Analytics endpoint
- Risk guidelines endpoint

---

## Support & Troubleshooting

### Common Issues

**Q: Getting CORS errors?**
A: Update CORS_ORIGINS in .env file with your frontend URL

**Q: Model loading fails?**
A: Ensure loan_model.pkl exists at models/loan_model.pkl

**Q: Prediction taking too long?**
A: Check model file size and system resources

**Q: Invalid response format?**
A: Verify Content-Type header is application/json

---

**Last Updated**: May 12, 2024
**API Version**: 1.0.0
