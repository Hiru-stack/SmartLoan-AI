// ============================================
// SmartLoan AI - Main JavaScript
// ============================================

// Configuration
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000/api'
    : 'https://smartloan-ai-backend.onrender.com/api'; // Replace with your live Render backend URL
let currentPrediction = null;
let isDarkMode = true;
let charts = {};

// Currency Formatter for Sri Lankan Rupees
function formatLKR(value) {
    return new Intl.NumberFormat('en-LK', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value).replace('LKR', 'Rs.');
}

// Initialize app on document load
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    initializeEventListeners();
    initializeCharts();
    loadDashboardData();
    
    // Set interval to refresh dashboard periodically
    setInterval(loadDashboardData, 30000);
});

// ============================================
// Theme Management
// ============================================

function initializeTheme() {
    const isDark = localStorage.getItem('theme') !== 'light';
    if (!isDark) {
        document.body.classList.add('light-mode');
        isDarkMode = false;
    }
}

document.getElementById('themeToggle').addEventListener('click', function() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('light-mode');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    
    // Redraw charts with correct colors
    setTimeout(() => {
        destroyCharts();
        initializeCharts();
        loadDashboardData();
    }, 200);
});

// ============================================
// Event Listeners
// ============================================

function initializeEventListeners() {
    // Sidebar toggle
    const toggleBtn = document.getElementById('toggleSidebar');
    const menuBtn = document.getElementById('menuBtn');
    const sidebar = document.getElementById('sidebar');
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
        });
    }
    
    if (menuBtn) {
        menuBtn.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Tab switching
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const tabName = this.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
    
    // Form submission
    const loanForm = document.getElementById('loanForm');
    if (loanForm) {
        loanForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Close sidebar on mobile when clicking nav item
    if (window.innerWidth <= 768) {
        navItems.forEach(item => {
            item.addEventListener('click', function() {
                sidebar.classList.remove('active');
            });
        });
    }

    // Connect PDF download button
    const downloadBtn = document.querySelector('.download-btn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', function() {
            if (currentPrediction) {
                downloadReportPDF(currentPrediction);
            }
        });
    }
}

// ============================================
// Tab Switching
// ============================================

function switchTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName + '-tab');
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Update active nav item
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    const activeNav = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    // Refresh data depending on tab
    if (tabName === 'dashboard') {
        loadDashboardData();
    } else if (tabName === 'analytics') {
        loadAnalytics();
    } else if (tabName === 'risk-analysis') {
        loadRiskData();
    }
}

// ============================================
// Form Submission & Prediction
// ============================================

async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Collect form data
    const formData = {
        gender: document.getElementById('gender').value,
        married: document.getElementById('married').value,
        dependents: document.getElementById('dependents').value,
        education: document.getElementById('education').value,
        self_employed: document.getElementById('self_employed').value,
        applicant_income: parseFloat(document.getElementById('applicant_income').value),
        coapplicant_income: parseFloat(document.getElementById('coapplicant_income').value),
        loan_amount: parseFloat(document.getElementById('loan_amount').value),
        loan_term: parseInt(document.getElementById('loan_term').value),
        credit_history: parseInt(document.getElementById('credit_history').value),
        property_area: document.getElementById('property_area').value
    };
    
    // Show loading state
    const submitBtn = document.querySelector('.btn-submit');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    submitBtn.disabled = true;
    
    try {
        // Send prediction request
        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || response.statusText);
        }
        
        const result = await response.json();
        currentPrediction = result;
        
        // Display results
        displayPredictionResults(result);
        showSuccess('Prediction generated successfully!');
        
    } catch (error) {
        console.error('Prediction error:', error);
        showError(`Error: ${error.message}`);
    } finally {
        // Restore button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function displayPredictionResults(result) {
    const resultSection = document.getElementById('resultSection');
    
    // Update result status
    const statusDiv = document.getElementById('resultStatus');
    const isApproved = result.prediction === 'APPROVED';
    statusDiv.className = `result-status ${isApproved ? 'approved' : 'rejected'}`;
    statusDiv.innerHTML = `
        <i class="fas fa-${isApproved ? 'check-circle' : 'times-circle'}"></i>
        <div>LOAN ${result.prediction}</div>
    `;
    
    // Update probability
    const probability = result.approval_probability;
    const probBar = document.getElementById('probabilityBar');
    probBar.style.width = '0%';
    setTimeout(() => {
        probBar.style.width = probability + '%';
        // Add color indicators
        if (probability > 70) {
            probBar.style.background = 'linear-gradient(90deg, #10b981, #059669)';
        } else if (probability > 40) {
            probBar.style.background = 'linear-gradient(90deg, #f59e0b, #d97706)';
        } else {
            probBar.style.background = 'linear-gradient(90deg, #ef4444, #dc2626)';
        }
    }, 100);
    document.getElementById('probabilityText').textContent = probability.toFixed(1) + '%';
    
    // Update risk score and category
    document.getElementById('riskScore').textContent = result.risk_score.toFixed(0);
    document.getElementById('riskCategory').textContent = result.risk_category;
    
    // Color code risk category
    const riskCategory = document.getElementById('riskCategory');
    riskCategory.className = `risk-level-${result.risk_category.toLowerCase()}`;
    
    // Update confidence
    const confidence = result.confidence;
    const confidenceFill = document.getElementById('confidenceFill');
    confidenceFill.style.width = '0%';
    setTimeout(() => {
        confidenceFill.style.width = confidence + '%';
    }, 100);
    document.getElementById('confidenceText').textContent = confidence.toFixed(1) + '%';
    
    // Update insights
    const insightsList = document.getElementById('insightsList');
    insightsList.innerHTML = result.insights.map(insight => 
        `<div class="insight-item"><i class="fas fa-info-circle text-cyan"></i> <span>${insight}</span></div>`
    ).join('');
    
    // Update summary in LKR
    const summaryGrid = document.getElementById('summaryGrid');
    const summary = result.applicant_summary;
    summaryGrid.innerHTML = `
        <div class="summary-item">
            <div class="summary-item-label">Total Monthly Income</div>
            <div class="summary-item-value">${formatLKR(summary.total_income)}</div>
        </div>
        <div class="summary-item">
            <div class="summary-item-label">Requested Loan Amount</div>
            <div class="summary-item-value">${formatLKR(summary.loan_amount)}</div>
        </div>
        <div class="summary-item">
            <div class="summary-item-label">Credit History Status</div>
            <div class="summary-item-value">${summary.credit_history ? 'Good' : 'None/Unsatisfactory'}</div>
        </div>
        <div class="summary-item">
            <div class="summary-item-label">Property Location Area</div>
            <div class="summary-item-value">${summary.property_area}</div>
        </div>
    `;
    
    // Show results section
    resultSection.style.display = 'block';
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// Charts Initialization
// ============================================

function destroyCharts() {
    Object.keys(charts).forEach(key => {
        if (charts[key]) {
            charts[key].destroy();
        }
    });
    charts = {};
}

function initializeCharts() {
    const textThemeColor = isDarkMode ? '#e2e8f0' : '#1e293b';
    const gridThemeColor = isDarkMode ? 'rgba(51, 65, 85, 0.2)' : 'rgba(203, 213, 225, 0.3)';

    // Approval Rate by Area
    const areaCtx = document.getElementById('areaChart');
    if (areaCtx) {
        charts.areaChart = new Chart(areaCtx, {
            type: 'bar',
            data: {
                labels: ['Urban', 'Semi-Urban', 'Rural'],
                datasets: [{
                    label: 'Approval Rate (%)',
                    data: [70, 60, 55],
                    backgroundColor: [
                        'rgba(0, 212, 255, 0.8)',
                        'rgba(0, 102, 255, 0.8)',
                        'rgba(16, 185, 129, 0.8)'
                    ],
                    borderColor: [
                        'rgb(0, 212, 255)',
                        'rgb(0, 102, 255)',
                        'rgb(16, 185, 129)'
                    ],
                    borderWidth: 2,
                    borderRadius: 8,
                    barThickness: 35
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { color: textThemeColor, callback: v => v + '%' },
                        grid: { color: gridThemeColor }
                    },
                    x: {
                        ticks: { color: textThemeColor },
                        grid: { display: false }
                    }
                }
            }
        });
    }
    
    // Risk Distribution
    const riskCtx = document.getElementById('riskChart');
    if (riskCtx) {
        charts.riskChart = new Chart(riskCtx, {
            type: 'doughnut',
            data: {
                labels: ['Low Risk', 'Medium Risk', 'High Risk'],
                datasets: [{
                    data: [40, 40, 20],
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.85)',
                        'rgba(245, 158, 11, 0.85)',
                        'rgba(239, 68, 68, 0.85)'
                    ],
                    borderColor: isDarkMode ? '#0f172a' : '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: textThemeColor,
                            font: { family: 'Outfit, sans-serif', size: 12 },
                            padding: 15
                        }
                    }
                }
            }
        });
    }
    
    // Approval Rate by Income
    const incomeCtx = document.getElementById('incomeChart');
    if (incomeCtx) {
        charts.incomeChart = new Chart(incomeCtx, {
            type: 'bar',
            data: {
                labels: ['Low (<200K)', 'Medium (200K-500K)', 'High (500K+)'],
                datasets: [{
                    data: [40, 70, 85],
                    backgroundColor: 'rgba(0, 212, 255, 0.8)',
                    borderColor: 'rgb(0, 212, 255)',
                    borderWidth: 2,
                    borderRadius: 8,
                    barThickness: 25
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { color: textThemeColor, callback: v => v + '%' },
                        grid: { color: gridThemeColor }
                    },
                    y: {
                        ticks: { color: textThemeColor },
                        grid: { display: false }
                    }
                }
            }
        });
    }
    
    // Trends Over Time
    const trendsCtx = document.getElementById('trendsChart');
    if (trendsCtx) {
        charts.trendsChart = new Chart(trendsCtx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
                datasets: [{
                    label: 'Avg approval Rate',
                    data: [75, 78, 80, 82, 80],
                    borderColor: 'rgb(0, 212, 255)',
                    backgroundColor: 'rgba(0, 212, 255, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 6,
                    pointBackgroundColor: 'rgb(0, 212, 255)',
                    pointBorderColor: isDarkMode ? '#0f172a' : '#ffffff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { color: textThemeColor, callback: v => v + '%' },
                        grid: { color: gridThemeColor }
                    },
                    x: {
                        ticks: { color: textThemeColor },
                        grid: { display: false }
                    }
                }
            }
        });
    }
}

// ============================================
// Data Fetching & Sync
// ============================================

async function loadDashboardData() {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics`);
        if (!response.ok) return;
        const data = await response.json();
        
        // Update stats cards
        const stats = data.system_stats;
        document.getElementById('statApprovalRate').textContent = stats.approval_rate.toFixed(1) + '%';
        document.getElementById('statTotalPredictions').textContent = stats.total_predictions.toLocaleString();
        document.getElementById('statAvgRiskScore').textContent = stats.average_risk_score.toFixed(1);
        document.getElementById('statAvgLoan').textContent = formatLKR(stats.average_loan_amount);

        // Fetch recent predictions
        const predResponse = await fetch(`${API_BASE_URL}/predictions?limit=6`);
        if (predResponse.ok) {
            const predictions = await predResponse.json();
            const listContainer = document.getElementById('recentPredictionsList');
            if (listContainer) {
                if (predictions.length === 0) {
                    listContainer.innerHTML = '<div class="small-text text-muted p-3 text-center">No predictions logged yet</div>';
                } else {
                    listContainer.innerHTML = predictions.map((pred, i) => {
                        const amount = formatLKR(pred.loan_amount);
                        const isApproved = pred.prediction_outcome === 'APPROVED';
                        const name = `Applicant #${pred.id}`;
                        const badgeClass = isApproved ? 'badge success' : 'badge danger';
                        return `
                            <div class="recent-item ${isApproved ? 'approved' : 'rejected'}">
                                <div class="item-left">
                                    <span class="applicant-id">#${pred.id}</span>
                                    <span class="applicant-meta">${pred.gender} | ${pred.education}</span>
                                </div>
                                <div class="item-right">
                                    <span class="applicant-amt">${amount}</span>
                                    <span class="${badgeClass}">${pred.prediction_outcome}</span>
                                </div>
                            </div>
                        `;
                    }).join('');
                }
            }
        }
    } catch (e) {
        console.error('Error fetching dashboard stats:', e);
    }
}

async function loadAnalytics() {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics`);
        if (!response.ok) return;
        const data = await response.json();

        // Update charts dynamically
        if (charts.areaChart) {
            charts.areaChart.data.datasets[0].data = [
                data.approval_by_area.Urban,
                data.approval_by_area.Semiurban,
                data.approval_by_area.Rural
            ];
            charts.areaChart.update();
        }

        if (charts.riskChart) {
            charts.riskChart.data.datasets[0].data = [
                data.risk_distribution.low_count,
                data.risk_distribution.medium_count,
                data.risk_distribution.high_count
            ];
            charts.riskChart.update();
        }

        if (charts.incomeChart) {
            charts.incomeChart.data.datasets[0].data = [
                data.income_ranges['Low (0-2L)'],
                data.income_ranges['Medium (2-5L)'],
                data.income_ranges['High (5L+)']
            ];
            charts.incomeChart.update();
        }
        
        // Dynamic Rolling Average trend
        const predResponse = await fetch(`${API_BASE_URL}/predictions?limit=10`);
        if (predResponse.ok && charts.trendsChart) {
            const predictions = await predResponse.json();
            if (predictions.length > 0) {
                // Reverse to chronological order
                const cronPreds = [...predictions].reverse();
                const labels = cronPreds.map((p, idx) => `Case ${p.id}`);
                
                // Rolling average approval rate
                let approvedAccum = 0;
                const rates = cronPreds.map((p, idx) => {
                    if (p.prediction_outcome === 'APPROVED') {
                        approvedAccum++;
                    }
                    return ((approvedAccum / (idx + 1)) * 100);
                });
                
                charts.trendsChart.data.labels = labels;
                charts.trendsChart.data.datasets[0].data = rates;
                charts.trendsChart.update();
            }
        }
    } catch (e) {
        console.error('Error loading analytics graphs:', e);
    }
}

async function loadRiskData() {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics`);
        if (!response.ok) return;
        const data = await response.json();
        
        const container = document.getElementById('highRiskApplicantsList');
        if (container) {
            const highRisk = data.high_risk_applicants || [];
            if (highRisk.length === 0) {
                container.innerHTML = '<tr><td colspan="6" style="padding: 20px; text-align: center; color: var(--text-muted);">No high-risk applicants logged yet.</td></tr>';
            } else {
                container.innerHTML = highRisk.map(app => {
                    const factors = app.reasons.map(r => `<span class="factor-badge"><i class="fas fa-exclamation-triangle"></i> ${r}</span>`).join('');
                    const badgeClass = app.status === 'Approved' ? 'badge success' : 'badge danger';
                    return `
                        <tr style="border-bottom: 1px solid var(--border-color); color: var(--text-light); transition: background 0.2s;">
                            <td style="padding: 15px; font-weight: bold; color: var(--cyan);">${app.id}</td>
                            <td><span style="font-weight: 700; color: #ef4444;">${app.riskScore.toFixed(0)}</span>/100</td>
                            <td><span class="risk-level-high" style="padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; background: rgba(239,68,68,0.1); color: #ef4444; border: 1px solid rgba(239,68,68,0.2);">HIGH</span></td>
                            <td style="max-width: 400px; padding-right: 15px;">
                                <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                                    ${factors}
                                </div>
                            </td>
                            <td style="font-weight: 600;">${formatLKR(app.loanAmount)}</td>
                            <td><span class="${badgeClass}">${app.status.toUpperCase()}</span></td>
                        </tr>
                    `;
                }).join('');
            }
        }
    } catch (e) {
        console.error('Error loading risk assessment data:', e);
    }
}

// ============================================
// PDF Export Report Generation (Vector jsPDF)
// ============================================

function downloadReportPDF(prediction) {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        // Styles & Colors
        const primaryColor = [15, 23, 42];  // Slate-900 (#0f172a)
        const accentColor = [6, 182, 212];   // Cyan-500 (#06b6d4)
        const dangerColor = [239, 68, 68];   // Red-500 (#ef4444)
        const successColor = [16, 185, 129]; // Green-500 (#10b981)
        const lightGray = [241, 245, 249];  // Slate-100
        const textDark = [30, 41, 59];       // Slate-800
        const textMuted = [100, 116, 139];   // Slate-500

        // Page setup
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        let yPos = 20;

        // 1. Header Band
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, pageWidth, 40, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(22);
        doc.text("SMARTLOAN AI", margin, 18);
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(...accentColor);
        doc.text("INTELLIGENT CREDIT DECISION REPORT", margin, 25);
        
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text(`Report ID: SL-${Date.now().toString().slice(-8)}`, pageWidth - margin - 40, 15);
        doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - margin - 40, 20);
        doc.text("Currency: Sri Lankan Rupee (LKR)", pageWidth - margin - 40, 25);

        yPos = 55;

        // 2. Decision Status Section (APPROVED / REJECTED)
        const isApproved = prediction.prediction === 'APPROVED';
        const decisionColor = isApproved ? successColor : dangerColor;
        
        doc.setFillColor(...lightGray);
        doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 25, 3, 3, 'F');
        
        // Status Badge
        doc.setFillColor(...decisionColor);
        doc.roundedRect(margin + 5, yPos + 4, 35, 17, 2, 2, 'F');
        
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(255, 255, 255);
        doc.text(prediction.prediction, margin + 8, yPos + 15);
        
        // Decision details
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(...textDark);
        doc.text(`AI Approval Probability: ${prediction.approval_probability.toFixed(1)}%`, margin + 46, yPos + 10);
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...textMuted);
        doc.text(`Model classification confidence: ${prediction.confidence.toFixed(1)}%`, margin + 46, yPos + 18);
        
        yPos += 35;

        // 3. Customer Profile Summary Table
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...primaryColor);
        doc.text("1. Applicant Profile Summary", margin, yPos);
        yPos += 5;
        
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 6;

        const summary = prediction.applicant_summary;
        const profileData = [
            ["Gender Status", prediction.gender || "Male", "Monthly Personal Income", formatLKR(prediction.applicant_income || (summary.total_income * 0.7))],
            ["Marital Status", prediction.married || "Yes", "Co-Applicant Income", formatLKR(prediction.coapplicant_income || (summary.total_income * 0.3))],
            ["Dependents Count", prediction.dependents || "0", "Total Combined Income", formatLKR(summary.total_income)],
            ["Education Status", prediction.education || "Graduate", "Requested Loan Amount", formatLKR(summary.loan_amount)],
            ["Self Employed", prediction.self_employed || "No", "Amortization Term", `${prediction.loan_term || 360} Months`],
            ["Property Location", summary.property_area, "Credit History Repayment", summary.credit_history ? "Satisfactory (Good)" : "No History / Bad Record"]
        ];

        doc.setFontSize(9);
        profileData.forEach((row) => {
            // Draw column 1
            doc.setFont('Helvetica', 'bold');
            doc.setTextColor(...textMuted);
            doc.text(row[0], margin + 2, yPos);
            
            doc.setFont('Helvetica', 'normal');
            doc.setTextColor(...textDark);
            doc.text(String(row[1]), margin + 45, yPos);

            // Draw column 2
            doc.setFont('Helvetica', 'bold');
            doc.setTextColor(...textMuted);
            doc.text(row[2], margin + 92, yPos);
            
            doc.setFont('Helvetica', 'normal');
            doc.setTextColor(...textDark);
            doc.text(String(row[3]), margin + 140, yPos);
            
            yPos += 7;
        });

        yPos += 5;

        // 4. Credit Risk Assessment Breakdown
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...primaryColor);
        doc.text("2. Credit Risk Assessment Profile", margin, yPos);
        yPos += 5;
        
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 8;

        // Risk Category and Score Display
        const riskVal = prediction.risk_score;
        const riskCat = prediction.risk_category;
        
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'bold');
        doc.setTextColor(...textDark);
        doc.text("Overall Calculated Risk Score:", margin + 2, yPos);
        
        let scoreColor = successColor;
        if (riskCat === 'HIGH') scoreColor = dangerColor;
        else if (riskCat === 'MEDIUM') scoreColor = [245, 158, 11];

        doc.setFontSize(14);
        doc.setTextColor(...scoreColor);
        doc.text(`${riskVal.toFixed(0)} / 100`, margin + 60, yPos);
        
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'bold');
        doc.setTextColor(...textDark);
        doc.text(`Risk Categorization level:`, margin + 110, yPos);
        
        doc.setFontSize(11);
        doc.setTextColor(...scoreColor);
        doc.text(riskCat, margin + 160, yPos);

        yPos += 10;

        // Draw visual risk bar
        doc.setFillColor(...lightGray);
        doc.roundedRect(margin + 2, yPos, pageWidth - (margin * 2) - 4, 4, 1, 1, 'F');
        
        doc.setFillColor(...scoreColor);
        const barWidth = (pageWidth - (margin * 2) - 4) * (riskVal / 100);
        doc.roundedRect(margin + 2, yPos, barWidth, 4, 1, 1, 'F');

        yPos += 15;

        // 5. Automated Financial Insights
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...primaryColor);
        doc.text("3. Automated Credit Underwriting Insights", margin, yPos);
        yPos += 5;
        
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 8;

        doc.setFontSize(9);
        doc.setFont('Helvetica', 'normal');
        
        (prediction.insights || []).forEach((insight) => {
            if (yPos > pageHeight - 30) {
                doc.addPage();
                yPos = 20;
            }
            
            // Draw bullet indicator
            doc.setFillColor(...accentColor);
            doc.circle(margin + 4, yPos - 1.2, 1, 'F');
            
            // Wrap text if needed
            doc.setTextColor(...textDark);
            const wrappedText = doc.splitTextToSize(insight, pageWidth - (margin * 2) - 15);
            doc.text(wrappedText, margin + 10, yPos);
            yPos += (wrappedText.length * 5) + 2;
        });

        // 6. Report Footer
        yPos = pageHeight - 25;
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        
        doc.setFontSize(7.5);
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(...textMuted);
        doc.text("CONFIDENTIAL CREDIT ASSESSMENT REPORT - FOR INTERNAL USE ONLY", margin, yPos + 6);
        doc.text("Processed via SmartLoan AI Neural Forest Pipeline. Final authorization lies with institutional credit underwriters.", margin, yPos + 10);
        doc.text("SmartLoan AI, 2026. Sri Lankan Rupee Compliance Standard V1.0", margin, yPos + 14);

        // Save PDF
        doc.save(`SmartLoan_CreditReport_${Date.now().toString().slice(-6)}.pdf`);
        showSuccess('PDF decision report downloaded successfully!');
    } catch (error) {
        console.error("PDF generation failed:", error);
        showError("PDF Generation Failed: Please verify browser library access");
    }
}

// ============================================
// Notification / Error Utility Functions
// ============================================

function showError(message) {
    const notification = document.createElement('div');
    notification.className = 'notification error';
    notification.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);
    setTimeout(() => { notification.remove(); }, 5000);
}

function showSuccess(message) {
    const notification = document.createElement('div');
    notification.className = 'notification success';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);
    setTimeout(() => { notification.remove(); }, 5000);
}

// Responsive behavior
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        document.getElementById('sidebar').classList.remove('active');
    }
});

// Prevent default form submission on Enter key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
        if (e.target.tagName === 'INPUT' && e.target.form === document.getElementById('loanForm')) {
            // Let form submit
        } else {
            e.preventDefault();
        }
    }
});

console.log('SmartLoan AI Dashboard script initialized successfully');
