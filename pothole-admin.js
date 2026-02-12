// Admin Dashboard State
const adminState = {
    potholes: [],
    stats: {
        total: 247,
        pending: 89,
        scheduled: 34,
        fixed: 124
    },
    workOrders: [],
    recentReports: []
};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    initializeStats();
    initializePipeline();
    initializeReportsFeed();
    loadMockData();
    startLiveUpdates();
});

// Initialize Stats
function initializeStats() {
    updateStatsDisplay();
    
    // Animate numbers on load
    animateNumbers();
}

function updateStatsDisplay() {
    document.getElementById('total-potholes').textContent = adminState.stats.total;
    document.getElementById('pending-potholes').textContent = adminState.stats.pending;
    document.getElementById('scheduled-repairs').textContent = adminState.stats.scheduled;
    document.getElementById('fixed-potholes').textContent = adminState.stats.fixed;
}

function animateNumbers() {
    const counters = document.querySelectorAll('.stat-value');
    counters.forEach(counter => {
        const target = parseInt(counter.textContent);
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                counter.textContent = target;
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(current);
            }
        }, 20);
    });
}

// Initialize Pipeline
function initializePipeline() {
    populatePipelineStages();
}

function populatePipelineStages() {
    const stages = {
        detected: [
            'Main St & 5th Ave - Severe',
            'Park Road Junction - Moderate',
            'Oak Street - Minor',
            'Highway Exit 12 - Severe'
        ],
        verified: [
            'Industrial Zone - Moderate',
            'City Center Plaza - Minor',
            'River Bridge Approach - Severe'
        ],
        scheduled: [
            'Downtown Loop - Feb 15',
            'School Zone Area - Feb 16',
            'Shopping District - Feb 18'
        ],
        fixed: [
            'Market Street - Feb 8',
            'Library Avenue - Feb 7',
            'Sports Complex - Feb 6'
        ]
    };
    
    Object.keys(stages).forEach(stageKey => {
        const container = document.getElementById(`${stageKey}-items`);
        if (container) {
            container.innerHTML = stages[stageKey].map(item => `
                <div class="stage-item">
                    ${item}
                </div>
            `).join('');
        }
    });
}

// Reports Feed
function initializeReportsFeed() {
    const feed = document.getElementById('reports-feed');
    
    // Start with some initial reports
    const initialReports = [
        { severity: 'severe', location: 'Main Street & 5th Ave', time: '2 min ago', user: 'User #A4523' },
        { severity: 'moderate', location: 'Park Road', time: '8 min ago', user: 'User #B7821' },
        { severity: 'minor', location: 'Oak Street', time: '15 min ago', user: 'User #C1456' },
        { severity: 'moderate', location: 'Highway Junction 5', time: '23 min ago', user: 'User #D8902' },
        { severity: 'severe', location: 'Industrial Zone', time: '31 min ago', user: 'User #E5674' }
    ];
    
    initialReports.forEach(report => {
        addReportToFeed(report);
    });
}

function addReportToFeed(report) {
    const feed = document.getElementById('reports-feed');
    
    const reportEl = document.createElement('div');
    reportEl.className = `report-item ${report.severity}`;
    reportEl.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <strong style="text-transform: uppercase;">${report.severity}</strong>
            <span style="font-size: 0.85rem; color: var(--text-muted);">${report.time}</span>
        </div>
        <div style="font-size: 0.9rem; margin-bottom: 0.5rem;">
            📍 ${report.location}
        </div>
        <div style="font-size: 0.85rem; color: var(--text-muted);">
            Reported by ${report.user}
        </div>
        <div style="display: flex; gap: 0.5rem; margin-top: 0.75rem;">
            <button class="btn-link" onclick="verifyReport(this)">✓ Verify</button>
            <button class="btn-link" onclick="scheduleRepair(this)">📅 Schedule</button>
            <button class="btn-link" onclick="viewDetails(this)">👁️ Details</button>
        </div>
    `;
    
    feed.insertBefore(reportEl, feed.firstChild);
    
    // Keep only last 10 reports
    while (feed.children.length > 10) {
        feed.removeChild(feed.lastChild);
    }
    
    // Update stats
    adminState.stats.pending++;
    adminState.stats.total++;
    updateStatsDisplay();
}

// Report Actions
function verifyReport(btn) {
    const reportItem = btn.closest('.report-item');
    reportItem.style.opacity = '0.5';
    
    setTimeout(() => {
        reportItem.remove();
        showNotification('Report verified and moved to pipeline', 'success');
        adminState.stats.pending--;
        updateStatsDisplay();
    }, 300);
}

function scheduleRepair(btn) {
    const reportItem = btn.closest('.report-item');
    showNotification('Repair scheduled', 'success');
    
    adminState.stats.scheduled++;
    adminState.stats.pending--;
    updateStatsDisplay();
    
    reportItem.style.opacity = '0.5';
    setTimeout(() => reportItem.remove(), 300);
}

function viewDetails(btn) {
    showNotification('Opening detailed view...', 'info');
}

// Live Updates
function startLiveUpdates() {
    // Simulate new reports coming in
    setInterval(() => {
        if (Math.random() < 0.3) { // 30% chance every 10 seconds
            const severities = ['minor', 'moderate', 'severe'];
            const locations = [
                'Market Street', 'Library Avenue', 'Sports Complex',
                'Central Park Road', 'University Campus', 'Riverside Drive'
            ];
            
            const newReport = {
                severity: severities[Math.floor(Math.random() * severities.length)],
                location: locations[Math.floor(Math.random() * locations.length)],
                time: 'Just now',
                user: `User #${Math.random().toString(36).substr(2, 5).toUpperCase()}`
            };
            
            addReportToFeed(newReport);
            
            // Visual notification
            flashStatsCard('pending');
        }
    }, 10000);
    
    // Update time stamps
    setInterval(updateTimeStamps, 60000);
}

function flashStatsCard(type) {
    const card = document.querySelector(`.stat-card.${type}`);
    if (card) {
        card.style.transform = 'scale(1.05)';
        card.style.boxShadow = '0 8px 24px rgba(0,128,128,0.3)';
        setTimeout(() => {
            card.style.transform = '';
            card.style.boxShadow = '';
        }, 500);
    }
}

function updateTimeStamps() {
    document.querySelectorAll('.report-item').forEach(item => {
        const timeEl = item.querySelector('span');
        if (timeEl && timeEl.textContent !== 'Just now') {
            // Increment time (simplified)
            const current = timeEl.textContent;
            const match = current.match(/(\d+) min ago/);
            if (match) {
                const mins = parseInt(match[1]) + 1;
                timeEl.textContent = `${mins} min ago`;
            }
        }
    });
}

// Heatmap Functions
function refreshHeatmap() {
    showNotification('Refreshing heatmap data...', 'info');
    
    const heatmap = document.getElementById('heatmap');
    heatmap.style.opacity = '0.5';
    
    setTimeout(() => {
        heatmap.style.opacity = '1';
        showNotification('Heatmap updated', 'success');
    }, 1000);
}

// Pipeline Functions
function refreshPipeline() {
    showNotification('Refreshing pipeline...', 'info');
    
    setTimeout(() => {
        populatePipelineStages();
        showNotification('Pipeline updated', 'success');
    }, 800);
}

// Mock Data Loading
function loadMockData() {
    // This would normally fetch from an API
    console.log('Loading mock data...');
}

// Notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = 'admin-notification';
    
    const colors = {
        success: '#00cc66',
        error: '#ff3366',
        warning: '#ff9800',
        info: '#4285F4'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 2rem;
        background: var(--surface-2);
        color: var(--text-primary);
        padding: 1rem 1.5rem;
        border-radius: 12px;
        border-left: 4px solid ${colors[type]};
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 350px;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(20px)';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Chart Placeholders (would use Chart.js in production)
window.addEventListener('load', () => {
    const chartCanvases = document.querySelectorAll('canvas');
    chartCanvases.forEach(canvas => {
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        
        // Simple placeholder visual
        ctx.fillStyle = 'rgba(0,128,128,0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = '14px Space Grotesk';
        ctx.fillStyle = '#6e7681';
        ctx.textAlign = 'center';
        ctx.fillText('Chart Visualization', canvas.width / 2, canvas.height / 2);
    });
});

// Export for debugging
window.adminDashboard = {
    state: adminState,
    addReport: addReportToFeed,
    updateStats: updateStatsDisplay
};