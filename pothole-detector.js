// Global State
const state = {
    currentMode: 'camera',
    cameraActive: false,
    sensorActive: false,
    voiceEnabled: true,
    userPoints: 0,
    detectionCounts: { minor: 0, moderate: 0, severe: 0 },
    recentReports: [],
    achievements: {
        firstReport: false,
        eagleEye: false,
        validator: false
    },
    currentLocation: null,
    selectedSeverity: null
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeModeSelector();
    initializeCameraMode();
    initializeSensorMode();
    initializeMapMode();
    initializeReportMode();
    initializeGamification();
    loadUserData();
});

// Mode Selector
function initializeModeSelector() {
    const modeBtns = document.querySelectorAll('.mode-btn');
    
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            switchMode(mode);
        });
    });
}

function switchMode(mode) {
    state.currentMode = mode;
    
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) btn.classList.add('active');
    });
    
    document.querySelectorAll('.detection-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.getElementById(`${mode}-mode`).classList.add('active');

    if (mode === 'map') {
        // Small delay so the panel is visible before Leaflet initialises / resizes
        setTimeout(() => initializeMapMode(), 100);
    }
}

// Camera Mode
function initializeCameraMode() {
    const toggleBtn = document.getElementById('toggle-camera');
    const captureBtn = document.getElementById('capture-snapshot');
    const voiceBtn = document.getElementById('toggle-voice');
    
    toggleBtn.addEventListener('click', toggleCamera);
    captureBtn.addEventListener('click', captureSnapshot);
    voiceBtn.addEventListener('click', toggleVoice);
    
    // Simulate detections when camera is active
    setInterval(() => {
        if (state.cameraActive) {
            simulateDetection();
        }
    }, 3000);
}

 function toggleCamera() {
    const btn = document.getElementById('toggle-camera');
    const video = document.getElementById('camera-feed');

    if (!state.cameraActive) {
        video.play();
        state.cameraActive = true;

        btn.querySelector('span:last-child').textContent = 'Stop Video';
        btn.classList.add('active');

        document.querySelector('.status-indicator')
            .classList.add('scanning');

    } else {
        video.pause();
        state.cameraActive = false;

        btn.querySelector('span:last-child').textContent = 'Start Video';
        btn.classList.remove('active');
    }
}


function captureSnapshot() {
    if (!state.cameraActive) {
        showNotification('Please start camera first', 'warning');
        return;
    }
    
    // Simulate capture
    showNotification('Snapshot captured!', 'success');
    addPoints(5);
    
    // Flash effect
    const overlay = document.getElementById('detection-overlay');
    overlay.style.background = 'rgba(255,255,255,0.5)';
    setTimeout(() => {
        overlay.style.background = 'transparent';
    }, 100);
}

function toggleVoice() {
    state.voiceEnabled = !state.voiceEnabled;
    const btn = document.getElementById('toggle-voice');
    btn.querySelector('span:last-child').textContent = `Voice: ${state.voiceEnabled ? 'ON' : 'OFF'}`;
    
    showNotification(`Voice alerts ${state.voiceEnabled ? 'enabled' : 'disabled'}`, 'info');
}

function simulateDetection() {
    const severities = ['minor', 'moderate', 'severe'];
    const probabilities = [0.6, 0.3, 0.1]; // 60% minor, 30% moderate, 10% severe
    
    // Random detection based on probabilities
    const rand = Math.random();
    let severity;
    
    if (rand < probabilities[0]) {
        severity = 'minor';
    } else if (rand < probabilities[0] + probabilities[1]) {
        severity = 'moderate';
    } else {
        severity = 'severe';
    }
    
    // Update counts
    state.detectionCounts[severity]++;
    updateDetectionStats();
    
    // Show live detection badge
    showLiveDetection(severity);
    
    // Voice alert for moderate and severe
    if (severity !== 'minor' && state.voiceEnabled) {
        showVoiceAlert(severity);
    }
    
    // Draw bounding box on canvas
    drawBoundingBox(severity);
    
    // Award points
    const points = severity === 'severe' ? 15 : severity === 'moderate' ? 10 : 5;
    addPoints(points);
}

function updateDetectionStats() {
    document.getElementById('minor-count').textContent = state.detectionCounts.minor;
    document.getElementById('moderate-count').textContent = state.detectionCounts.moderate;
    document.getElementById('severe-count').textContent = state.detectionCounts.severe;
}

function showLiveDetection(severity) {
    const container = document.getElementById('live-detections');
    
    const labels = {
        minor: 'Surface Wear',
        moderate: 'Pothole Detected',
        severe: 'HAZARD!'
    };
    
    const badge = document.createElement('div');
    badge.className = `detection-badge ${severity}`;
    badge.innerHTML = `
        <strong>${labels[severity]}</strong>
        <div style="font-size: 0.85rem; margin-top: 0.25rem;">
            ${new Date().toLocaleTimeString()}
        </div>
    `;
    
    container.insertBefore(badge, container.firstChild);
    
    // Keep only last 5 detections
    while (container.children.length > 5) {
        container.removeChild(container.lastChild);
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        badge.style.opacity = '0';
        setTimeout(() => badge.remove(), 300);
    }, 5000);
}

function showVoiceAlert(severity) {
    const alertEl = document.getElementById('voice-alert');
    const textEl = alertEl.querySelector('.alert-text');
    
    const messages = {
        moderate: 'Caution: Pothole detected ahead',
        severe: '⚠️ WARNING: Severe pothole in 50 meters!'
    };
    
    textEl.textContent = messages[severity];
    alertEl.classList.remove('hidden');
    
    // Speak the alert (if supported)
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(messages[severity]);
        utterance.rate = 1.2;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
    }
    
    setTimeout(() => {
        alertEl.classList.add('hidden');
    }, 4000);
}

function drawBoundingBox(severity) {
    const canvas = document.getElementById('detection-overlay');
    const ctx = canvas.getContext('2d');
    
    // Match canvas size to video
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    // Random position
    const x = Math.random() * (canvas.width - 200);
    const y = Math.random() * (canvas.height - 150);
    const width = 150 + Math.random() * 100;
    const height = 100 + Math.random() * 80;
    
    // Color based on severity
    const colors = {
        minor: '#00cc66',
        moderate: '#ff9800',
        severe: '#ff3366'
    };
    
    ctx.strokeStyle = colors[severity];
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, width, height);
    
    // Label
    ctx.fillStyle = colors[severity];
    ctx.fillRect(x, y - 30, width, 30);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 16px Space Grotesk';
    ctx.fillText(severity.toUpperCase(), x + 10, y - 10);
    
    // Clear after 2 seconds
    setTimeout(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 2000);
}

// Sensor Mode
function initializeSensorMode() {
    const toggleBtn = document.getElementById('toggle-sensor');
    const sensitivitySlider = document.getElementById('sensitivity');
    const sensitivityValue = document.getElementById('sensitivity-value');
    
    toggleBtn.addEventListener('click', toggleSensor);
    
    sensitivitySlider.addEventListener('input', (e) => {
        sensitivityValue.textContent = e.target.value;
    });
    
    // Simulate accelerometer data
    setInterval(() => {
        if (state.sensorActive) {
            updateSensorReadings();
        }
    }, 100);
}

function toggleSensor() {
    const btn = document.getElementById('toggle-sensor');
    
    if (!state.sensorActive) {
        // Request device motion permission (iOS)
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
            DeviceMotionEvent.requestPermission()
                .then(permissionState => {
                    if (permissionState === 'granted') {
                        startSensorMonitoring();
                    }
                })
                .catch(console.error);
        } else {
            startSensorMonitoring();
        }
    } else {
        stopSensorMonitoring();
    }
}

function startSensorMonitoring() {
    state.sensorActive = true;
    const btn = document.getElementById('toggle-sensor');
    btn.querySelector('span:last-child').textContent = 'Stop Monitoring';
    btn.classList.add('active');
    
    document.querySelector('.jolt-status').textContent = 'Active';
    
    // Listen to device motion (if available)
    if (window.DeviceMotionEvent) {
        window.addEventListener('devicemotion', handleDeviceMotion);
    }
    
    showNotification('Sensor monitoring started', 'success');
}

function stopSensorMonitoring() {
    state.sensorActive = false;
    const btn = document.getElementById('toggle-sensor');
    btn.querySelector('span:last-child').textContent = 'Start Monitoring';
    btn.classList.remove('active');
    
    document.querySelector('.jolt-status').textContent = 'Monitoring...';
    
    if (window.DeviceMotionEvent) {
        window.removeEventListener('devicemotion', handleDeviceMotion);
    }
}

function handleDeviceMotion(event) {
    const x = event.acceleration.x || 0;
    const y = event.acceleration.y || 0;
    const z = event.acceleration.z || 0;
    
    updateAxisDisplay('x', x);
    updateAxisDisplay('y', y);
    updateAxisDisplay('z', z);
    
    // Detect jolt (significant acceleration)
    const magnitude = Math.sqrt(x*x + y*y + z*z);
    const sensitivity = parseInt(document.getElementById('sensitivity').value);
    const threshold = 15 - sensitivity; // Higher sensitivity = lower threshold
    
    if (magnitude > threshold) {
        detectPothole('sensor', magnitude);
    }
}

function updateSensorReadings() {
    // Simulate sensor data for demo
    const baseNoise = () => (Math.random() - 0.5) * 2;
    
    let x = baseNoise();
    let y = baseNoise();
    let z = 9.8 + baseNoise(); // Gravity + noise
    
    // Occasionally simulate a bump
    if (Math.random() < 0.05) {
        const spike = 10 + Math.random() * 10;
        z += spike;
        
        setTimeout(() => {
            detectPothole('sensor', spike);
        }, 100);
    }
    
    updateAxisDisplay('x', x);
    updateAxisDisplay('y', y);
    updateAxisDisplay('z', z);
}

function updateAxisDisplay(axis, value) {
    const fillEl = document.getElementById(`${axis}-axis-fill`);
    const valueEl = document.getElementById(`${axis}-value`);
    
    // Normalize to 0-100% for display
    const normalized = Math.min(Math.abs(value) * 5, 100);
    fillEl.style.width = `${normalized}%`;
    valueEl.textContent = value.toFixed(2);
}

function detectPothole(source, magnitude) {
    // Determine severity based on magnitude
    let severity;
    if (magnitude < 8) {
        severity = 'minor';
    } else if (magnitude < 15) {
        severity = 'moderate';
    } else {
        severity = 'severe';
    }
    
    // Visual feedback
    const joltRing = document.getElementById('jolt-ring');
    joltRing.classList.add('active');
    setTimeout(() => joltRing.classList.remove('active'), 500);
    
    // Log the detection
    addSensorLog(severity, magnitude);
    
    // Award points
    const points = severity === 'severe' ? 20 : severity === 'moderate' ? 12 : 7;
    addPoints(points);
    
    // Auto-report if significant
    if (severity !== 'minor') {
        autoReportPothole(severity);
    }
}

function addSensorLog(severity, magnitude) {
    const logEntries = document.querySelector('.log-entries');
    
    const entry = document.createElement('div');
    entry.className = `log-entry ${severity}`;
    entry.innerHTML = `
        <div>
            <strong>${severity.toUpperCase()}</strong>
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem;">
                Magnitude: ${magnitude.toFixed(2)}
            </div>
        </div>
        <div style="text-align: right; font-size: 0.85rem;">
            ${new Date().toLocaleTimeString()}
        </div>
    `;
    
    logEntries.insertBefore(entry, logEntries.firstChild);
    
    // Keep only last 10 entries
    while (logEntries.children.length > 10) {
        logEntries.removeChild(logEntries.lastChild);
    }
}

function autoReportPothole(severity) {
    if (!state.currentLocation) {
        getCurrentLocation();
    }
    
    const report = {
        id: Date.now(),
        severity,
        location: state.currentLocation || 'Unknown',
        timestamp: new Date(),
        source: 'auto-sensor',
        status: 'detected'
    };
    
    state.recentReports.unshift(report);
    showNotification(`Auto-reported ${severity} pothole`, 'success');
    
    // Check achievements
    checkAchievements();
}

 let potholeMap = null;

function initializeMapMode() {
    // id="map" is the correct id in the HTML
    const mapElement = document.getElementById("map");
    if (!mapElement) return;

    // Attach route button listeners once
    if (!initializeMapMode._listenersAdded) {
        document.querySelectorAll('.route-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.route-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                updateRouteDisplay(btn.dataset.route);
            });
        });
        populateNearbyHazards();
        setInterval(updateRoadHealth, 6000);
        initializeMapMode._listenersAdded = true;
    }

    // Prevent re-initializing the Leaflet map
    if (potholeMap) {
        setTimeout(() => potholeMap.invalidateSize(), 250);
        return;
    }

    potholeMap = L.map("map").setView([19.0760, 72.8777], 13); // Mumbai default

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors"
    }).addTo(potholeMap);

    // Colour-coded markers
    const severityColour = { Severe: '#ff3366', Moderate: '#ff9800', Minor: '#00cc66' };
    const potholes = [
        { lat: 19.0760, lng: 72.8777, severity: "Severe",   label: "Hazard - Deep crater" },
        { lat: 19.0800, lng: 72.8830, severity: "Moderate", label: "Pothole - 30cm wide" },
        { lat: 19.0710, lng: 72.8700, severity: "Minor",    label: "Surface Wear" },
        { lat: 19.0840, lng: 72.8760, severity: "Severe",   label: "Hazard - Causes jolt" },
        { lat: 19.0680, lng: 72.8850, severity: "Moderate", label: "Pothole - Active lane" }
    ];

    potholes.forEach(p => {
        const icon = L.divIcon({
            className: '',
            html: `<div style="
                width:18px;height:18px;border-radius:50%;
                background:${severityColour[p.severity]};
                border:3px solid white;
                box-shadow:0 2px 6px rgba(0,0,0,0.4);
            "></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9]
        });
        L.marker([p.lat, p.lng], { icon })
            .addTo(potholeMap)
            .bindPopup(`<strong>⚠ ${p.severity} Pothole</strong><br>${p.label}`);
    });

    setTimeout(() => potholeMap.invalidateSize(), 300);
}


function updateRouteDisplay(route) {
    // In a real app, this would fetch route data from a mapping API
    showNotification(`Switched to ${route} route`, 'info');
}

function populateNearbyHazards() {
    const hazardList = document.getElementById('hazard-list');
    
    const hazards = [
        { distance: '120m', severity: 'severe', location: 'Main St & 5th Ave' },
        { distance: '350m', severity: 'moderate', location: 'Park Road' },
        { distance: '580m', severity: 'moderate', location: 'Oak Street' }
    ];
    
    hazardList.innerHTML = hazards.map(hazard => `
        <div class="hazard-item">
            <strong>${hazard.distance} ahead</strong>
            <div style="font-size: 0.85rem; margin-top: 0.25rem; color: var(--text-muted);">
                ${hazard.location}
            </div>
        </div>
    `).join('');
}

function updateRoadHealth() {
    const score = 70 + Math.random() * 20;
    const scoreEl = document.getElementById('health-score');
    const fillEl = document.getElementById('health-fill');
    const labelEl = document.getElementById('health-label');
    
    scoreEl.textContent = Math.round(score);
    fillEl.style.width = `${score}%`;
    
    if (score >= 80) {
        labelEl.textContent = 'Excellent Condition';
        labelEl.style.color = 'var(--success)';
    } else if (score >= 60) {
        labelEl.textContent = 'Good Condition';
        labelEl.style.color = 'var(--primary)';
    } else if (score >= 40) {
        labelEl.textContent = 'Fair Condition';
        labelEl.style.color = 'var(--warning)';
    } else {
        labelEl.textContent = 'Poor Condition';
        labelEl.style.color = 'var(--danger)';
    }
}

// Report Mode
function initializeReportMode() {
    const form = document.getElementById('report-form');
    const detectBtn = document.getElementById('detect-location');
    const photoInput = document.getElementById('photo');
    const severityBtns = document.querySelectorAll('.severity-btn');
    
    detectBtn.addEventListener('click', getCurrentLocation);
    
    photoInput.addEventListener('change', handlePhotoUpload);
    
    severityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            severityBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.selectedSeverity = btn.dataset.severity;
        });
    });
    
    form.addEventListener('submit', handleReportSubmit);
    
    // Load recent submissions
    updateSubmissionGallery();
}

function getCurrentLocation() {
    const locationInput = document.getElementById('location');
    const coordinatesEl = document.getElementById('coordinates');
    
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(6);
                const lon = position.coords.longitude.toFixed(6);
                
                state.currentLocation = { lat, lon };
                
                // In a real app, reverse geocode to get address
                locationInput.value = `Detected Location`;
                coordinatesEl.textContent = `📍 ${lat}, ${lon}`;
                
                showNotification('Location detected!', 'success');
            },
            (error) => {
                showNotification('Location access denied', 'error');
                // Use mock location for demo
                state.currentLocation = { lat: 19.0760, lon: 72.8777 }; // Mumbai
                locationInput.value = 'Mumbai, Maharashtra';
                coordinatesEl.textContent = '📍 19.0760, 72.8777';
            }
        );
    } else {
        showNotification('Geolocation not supported', 'error');
    }
}

function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const preview = document.getElementById('photo-preview');
        preview.innerHTML = `<img src="${event.target.result}" alt="Pothole photo">`;
    };
    reader.readAsDataURL(file);
}

function handleReportSubmit(e) {
    e.preventDefault();
    
    if (!state.selectedSeverity) {
        showNotification('Please select severity level', 'warning');
        return;
    }
    
    if (!state.currentLocation) {
        showNotification('Please detect location first', 'warning');
        return;
    }
    
    const notes = document.getElementById('notes').value;
    const photo = document.getElementById('photo').files[0];
    
    const report = {
        id: Date.now(),
        severity: state.selectedSeverity,
        location: state.currentLocation,
        notes,
        hasPhoto: !!photo,
        timestamp: new Date(),
        status: 'detected'
    };
    
    state.recentReports.unshift(report);
    
    // Award points
    let points = 25;
    if (photo) points += 10; // Bonus for photo
    if (notes.length > 20) points += 5; // Bonus for detailed notes
    
    addPoints(points);
    
    // Reset form
    e.target.reset();
    document.getElementById('photo-preview').innerHTML = '';
    document.getElementById('coordinates').textContent = '';
    document.querySelectorAll('.severity-btn').forEach(b => b.classList.remove('active'));
    state.selectedSeverity = null;
    
    showNotification(`Report submitted! +${points} points`, 'success');
    
    // Update gallery
    updateSubmissionGallery();
    
    // Check achievements
    checkAchievements();
}

function updateSubmissionGallery() {
    const gallery = document.getElementById('submission-gallery');
    
    if (state.recentReports.length === 0) {
        gallery.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No reports yet. Submit your first pothole report!</p>';
        return;
    }
    
    gallery.innerHTML = state.recentReports.slice(0, 6).map(report => `
        <div class="submission-card">
            <div class="submission-image" style="background: linear-gradient(135deg, #${Math.random().toString(16).substr(2,6)}, #${Math.random().toString(16).substr(2,6)}); display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem;">
                ${report.hasPhoto ? '📸' : '📍'}
            </div>
            <div class="submission-info">
                <div class="submission-status ${report.status}">
                    ${report.status}
                </div>
                <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 0.5rem;">
                    ${report.severity} severity
                </div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">
                    ${new Date(report.timestamp).toLocaleDateString()}
                </div>
            </div>
        </div>
    `).join('');
}

// Gamification
function initializeGamification() {
    updatePointsDisplay();
    updateAchievements();
}

function addPoints(points) {
    state.userPoints += points;
    updatePointsDisplay();
    saveUserData();
    
    // Animate points
    const pointsEl = document.querySelector('.points-value');
    pointsEl.style.transform = 'scale(1.2)';
    setTimeout(() => {
        pointsEl.style.transform = 'scale(1)';
    }, 300);
}

function updatePointsDisplay() {
    document.getElementById('user-points').textContent = state.userPoints;
}

function checkAchievements() {
    let unlocked = false;
    
    // First Report
    if (!state.achievements.firstReport && state.recentReports.length >= 1) {
        state.achievements.firstReport = true;
        unlockAchievement('firstReport', 'First Report', 50);
        unlocked = true;
    }
    
    // Eagle Eye (10 detections)
    const totalDetections = state.detectionCounts.minor + state.detectionCounts.moderate + state.detectionCounts.severe;
    if (!state.achievements.eagleEye && totalDetections >= 10) {
        state.achievements.eagleEye = true;
        unlockAchievement('eagleEye', 'Eagle Eye', 100);
        unlocked = true;
    }
    
    // Validator (5 reports)
    if (!state.achievements.validator && state.recentReports.length >= 5) {
        state.achievements.validator = true;
        unlockAchievement('validator', 'Validator', 150);
        unlocked = true;
    }
    
    if (unlocked) {
        updateAchievements();
        saveUserData();
    }
}

function unlockAchievement(key, name, points) {
    const achievement = document.querySelector(`.achievement[data-achievement="${key}"]`);
    if (achievement) {
        achievement.classList.remove('locked');
        achievement.classList.add('unlocked');
    }
    
    addPoints(points);
    showNotification(`🏆 Achievement Unlocked: ${name}! +${points} points`, 'success');
}

function updateAchievements() {
    const achievements = document.querySelectorAll('.achievement');
    achievements.forEach((ach, index) => {
        const keys = ['firstReport', 'eagleEye', 'validator'];
        ach.dataset.achievement = keys[index];
        
        if (state.achievements[keys[index]]) {
            ach.classList.remove('locked');
            ach.classList.add('unlocked');
        }
    });
}

// Notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `rg-toast ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(20px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 350);
    }, 3000);
}

// Data Persistence
function saveUserData() {
    const data = {
        points: state.userPoints,
        achievements: state.achievements,
        detectionCounts: state.detectionCounts,
        recentReports: state.recentReports.slice(0, 10) // Keep last 10 reports
    };
    
    localStorage.setItem('potholeDetectorData', JSON.stringify(data));
}

function loadUserData() {
    const saved = localStorage.getItem('potholeDetectorData');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            state.userPoints = data.points || 0;
            state.achievements = data.achievements || {};
            state.detectionCounts = data.detectionCounts || { minor: 0, moderate: 0, severe: 0 };
            state.recentReports = data.recentReports || [];
            
            updatePointsDisplay();
            updateAchievements();
            updateDetectionStats();
            updateSubmissionGallery();
        } catch (e) {
            console.error('Failed to load user data', e);
        }
    }
}

// Export for debugging
window.potholeDetector = {
    state,
    addPoints,
    simulateDetection,
    detectPothole
};