/**
 * AetherFace AI Web Dashboard Logic
 * Enterprise WebRTC camera integration, AI face bounding box overlay,
 * dynamic search filtering, and biometric student registration.
 */

const API_BASE = 'http://localhost:8080/api';

// State
let stream = null;
let captureInterval = null;
let activePage = 'dashboard';
let allStudents = [];
let allReports = [];
let singletonCanvas = null;

// Modal & Biometrics State
let modalStream = null;
let capturedSnapshots = [];

// Telemetry State
let frameTimes = [];
let lastInferenceLatency = 0;

// Security Sanitizer
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCameraControls();
    initStudentSearch();
    initRegisterModal();
    loadDashboardData();
    loadStudentDirectory();
    loadReportsData();

    // Auto Refresh Stats every 5 seconds
    setInterval(loadDashboardData, 5000);
});

// Single Page Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = item.getAttribute('data-page');
            switchPage(targetPage);
        });
    });
}

function switchPage(pageId) {
    activePage = pageId;

    // Update Nav
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const activeNav = document.querySelector(`.nav-item[data-page="${pageId}"]`);
    if (activeNav) activeNav.classList.add('active');

    // Update Sections
    document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
    const targetSection = document.getElementById(`page-${pageId}`);
    if (targetSection) targetSection.classList.add('active');

    // Titles
    const titleMap = {
        'dashboard': ['Dashboard Overview', 'Real-time biometric attendance metrics'],
        'camera': ['Live AI Recognition Stream', 'WebRTC camera integration & anti-spoofing'],
        'students': ['Student Directory', 'Enrolled biometric records'],
        'reports': ['Attendance Reports', 'Standardized CSV export & audit trail']
    };

    if (titleMap[pageId]) {
        document.getElementById('page-title').textContent = titleMap[pageId][0];
        document.getElementById('page-subtitle').textContent = titleMap[pageId][1];
    }
}

// Fetch Stats & Dashboard Data
async function loadDashboardData() {
    const banner = document.getElementById('offline-banner');
    try {
        const res = await fetch(`${API_BASE}/stats`);
        if (!res.ok) throw new Error('API response not OK');
        const data = await res.json();

        if (banner) banner.style.display = 'none';

        document.getElementById('val-total-students').textContent = data.totalStudents || 0;
        document.getElementById('val-total-embeddings').textContent = data.totalEmbeddings || 0;
        document.getElementById('val-attendance-today').textContent = data.attendanceToday || 0;

        // Fetch recent attendance
        const attRes = await fetch(`${API_BASE}/attendance`);
        if (attRes.ok) {
            const records = await attRes.json();
            renderRecentAttendanceTable(records);
        }
    } catch (err) {
        console.error('Failed to load stats (API offline check):', err);
        if (banner) banner.style.display = 'flex';
    }
}

function renderRecentAttendanceTable(records) {
    const tbody = document.getElementById('tbl-recent-attendance');
    if (!records || records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No attendance marked today.</td></tr>';
        return;
    }

    tbody.innerHTML = records.slice(0, 5).map(r => `
        <tr>
            <td><strong>${escapeHtml(r.studentName)}</strong></td>
            <td>${escapeHtml(r.course)}</td>
            <td>${escapeHtml(r.time)}</td>
            <td><span class="badge badge-info"><i data-lucide="shield-check"></i> VectorCache</span></td>
            <td><span class="badge badge-success">${escapeHtml(r.status)}</span></td>
        </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

// Fetch Student Roster & Dynamic Search
async function loadStudentDirectory() {
    try {
        const res = await fetch(`${API_BASE}/students`);
        if (!res.ok) return;
        allStudents = await res.json();
        renderStudentTable(allStudents);
    } catch (err) {
        console.error('Failed to load students:', err);
    }
}

function renderStudentTable(students) {
    const tbody = document.getElementById('tbl-students');
    if (!students || students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No registered students found.</td></tr>';
        return;
    }

    tbody.innerHTML = students.map(s => `
        <tr>
            <td>#${escapeHtml(s.id)}</td>
            <td><strong>${escapeHtml(s.name)}</strong></td>
            <td><code>${escapeHtml(s.rollNo)}</code></td>
            <td>${escapeHtml(s.course)}</td>
            <td><span class="badge badge-success">${escapeHtml(s.status)}</span></td>
        </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

function initStudentSearch() {
    const searchInput = document.getElementById('search-students');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim().toLowerCase();
        if (!query) {
            renderStudentTable(allStudents);
            return;
        }

        const filtered = allStudents.filter(s => 
            (s.name && s.name.toLowerCase().includes(query)) ||
            (s.rollNo && s.rollNo.toLowerCase().includes(query)) ||
            (s.course && s.course.toLowerCase().includes(query))
        );

        renderStudentTable(filtered);
    });
}

// Fetch Reports Data
async function loadReportsData() {
    try {
        const res = await fetch(`${API_BASE}/attendance`);
        if (!res.ok) return;
        allReports = await res.json();

        const tbody = document.getElementById('tbl-reports-attendance');
        if (!allReports || allReports.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No report logs available.</td></tr>';
            return;
        }

        tbody.innerHTML = allReports.map(r => `
            <tr>
                <td>#${escapeHtml(r.id)}</td>
                <td><strong>${escapeHtml(r.studentName)}</strong></td>
                <td>${escapeHtml(r.course)}</td>
                <td>${escapeHtml(r.time)}</td>
                <td><span class="badge badge-success">${escapeHtml(r.status)}</span></td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Failed to load reports:', err);
    }
}

// WebRTC Camera Controls
function initCameraControls() {
    const btnStart = document.getElementById('btn-start-cam');
    const btnStop = document.getElementById('btn-stop-cam');
    const video = document.getElementById('webcam-video');
    const placeholder = document.getElementById('video-placeholder');

    btnStart.addEventListener('click', async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
            video.srcObject = stream;
            placeholder.style.display = 'none';

            btnStart.disabled = true;
            btnStop.disabled = false;

            addLogEntry('Camera stream active. High-definition frame inference online...');

            // Start capture interval
            captureInterval = setInterval(captureAndRecognize, 600);

        } catch (err) {
            alert('Could not access webcam: ' + err.message + '\nPlease check camera permissions.');
            addLogEntry('Camera error: ' + err.message);
        }
    });

    btnStop.addEventListener('click', () => {
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            stream = null;
        }
        if (captureInterval) {
            clearInterval(captureInterval);
            captureInterval = null;
        }

        video.srcObject = null;
        placeholder.style.display = 'flex';

        // Clear overlay canvas
        const overlay = document.getElementById('overlay-canvas');
        if (overlay) {
            const ctx = overlay.getContext('2d');
            ctx.clearRect(0, 0, overlay.width, overlay.height);
        }

        btnStart.disabled = false;
        btnStop.disabled = true;

        addLogEntry('Camera stream stopped.');
    });

    document.getElementById('btn-refresh').addEventListener('click', () => {
        loadDashboardData();
        loadStudentDirectory();
        loadReportsData();
    });

    document.getElementById('btn-export-csv').addEventListener('click', triggerCsvExport);
}

// Singleton Canvas & Frame Processing
async function captureAndRecognize() {
    const video = document.getElementById('webcam-video');
    if (!video || !stream || video.paused || video.ended) return;

    const tStart = performance.now();

    // Reusable Singleton Canvas to prevent Garbage Collection stutter
    if (!singletonCanvas) {
        singletonCanvas = document.createElement('canvas');
    }
    singletonCanvas.width = video.videoWidth || 640;
    singletonCanvas.height = video.videoHeight || 480;

    const ctx = singletonCanvas.getContext('2d');
    ctx.drawImage(video, 0, 0, singletonCanvas.width, singletonCanvas.height);
    const base64Image = singletonCanvas.toDataURL('image/jpeg', 0.8);

    try {
        const res = await fetch(`${API_BASE}/recognize`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: base64Image })
        });

        const tEnd = performance.now();
        lastInferenceLatency = Math.round(tEnd - tStart);
        updateTelemetry();

        if (!res.ok) return;
        const data = await res.json();

        // Draw face bounding box overlay
        drawFaceOverlay(data.box, data.recognized, data.studentName, data.confidence);

        if (data.recognized) {
            showToast(data.studentName, data.confidence);
            addLogEntry(`RECOGNIZED: ${data.studentName} (${data.confidence}%)`);
            loadDashboardData();
        }
    } catch (err) {
        console.error('Frame recognition error:', err);
    }
}

// Draw Face Bounding Box Overlay
function drawFaceOverlay(box, recognized, name, confidence) {
    const overlay = document.getElementById('overlay-canvas');
    const video = document.getElementById('webcam-video');
    if (!overlay || !video) return;

    overlay.width = video.clientWidth || 640;
    overlay.height = video.clientHeight || 480;

    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    if (!box) return;

    // Scale factors
    const scaleX = overlay.width / (video.videoWidth || 640);
    const scaleY = overlay.height / (video.videoHeight || 480);

    const x = box.x * scaleX;
    const y = box.y * scaleY;
    const w = box.w * scaleX;
    const h = box.h * scaleY;

    // Box colors
    const color = recognized ? '#10b981' : '#38bdf8';
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;

    // Outer rectangle
    ctx.strokeRect(x, y, w, h);

    // Label tag above face
    const tagText = recognized ? `${name} (${Math.round(confidence)}%)` : 'Face Detected';
    ctx.font = '600 13px Inter, sans-serif';
    const textWidth = ctx.measureText(tagText).width;

    ctx.fillStyle = recognized ? 'rgba(16, 185, 129, 0.9)' : 'rgba(56, 189, 248, 0.9)';
    ctx.fillRect(x, Math.max(0, y - 26), textWidth + 16, 24);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(tagText, x + 8, Math.max(16, y - 9));
}

// Telemetry Calculation
function updateTelemetry() {
    const now = performance.now();
    frameTimes.push(now);

    // Keep frame times for the last 1 second
    while (frameTimes.length > 0 && frameTimes[0] <= now - 1000) {
        frameTimes.shift();
    }

    const fps = frameTimes.length;
    document.getElementById('telemetry-fps').textContent = `${fps} FPS`;
    document.getElementById('telemetry-latency').textContent = `${lastInferenceLatency} ms`;
}

// Toast Alert
function showToast(name, confidence) {
    const toast = document.getElementById('rec-toast');
    document.getElementById('toast-name').textContent = name;
    document.getElementById('toast-meta').textContent = `Match Confidence: ${confidence}% | Anti-Spoof Live`;

    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Log Stream Output
function addLogEntry(msg) {
    const streamContainer = document.getElementById('log-stream');
    const time = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span class="time">${time}</span><span class="msg">${msg}</span>`;
    streamContainer.prepend(entry);
}

// CSV Export Trigger
function triggerCsvExport() {
    window.location.href = `${API_BASE}/export/csv`;
}

// Student Registration Modal & Snapshot Logic
function initRegisterModal() {
    const openBtn = document.getElementById('btn-open-register');
    const closeBtn = document.getElementById('btn-close-modal');
    const cancelBtn = document.getElementById('btn-cancel-register');
    const modal = document.getElementById('modal-register');
    const form = document.getElementById('form-register-student');

    const camStartBtn = document.getElementById('btn-modal-cam-start');
    const captureBtn = document.getElementById('btn-modal-capture');

    if (openBtn) openBtn.addEventListener('click', openRegisterModal);
    if (closeBtn) closeBtn.addEventListener('click', closeRegisterModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeRegisterModal);

    if (camStartBtn) {
        camStartBtn.addEventListener('click', async () => {
            const video = document.getElementById('modal-webcam');
            const placeholder = document.getElementById('modal-cam-placeholder');

            try {
                modalStream = await navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 300 } });
                video.srcObject = modalStream;
                if (placeholder) placeholder.style.display = 'none';

                camStartBtn.disabled = true;
                captureBtn.disabled = false;
            } catch (err) {
                alert('Could not access webcam for enrollment: ' + err.message);
            }
        });
    }

    if (captureBtn) {
        captureBtn.addEventListener('click', () => {
            if (capturedSnapshots.length >= 5) return;

            const video = document.getElementById('modal-webcam');
            const canvas = document.createElement('canvas');
            canvas.width = 400;
            canvas.height = 300;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const base64Data = canvas.toDataURL('image/jpeg', 0.85);
            capturedSnapshots.push(base64Data);

            // Add thumbnail
            const strip = document.getElementById('snapshots-strip');
            const img = document.createElement('img');
            img.src = base64Data;
            img.className = 'snapshot-thumb';
            strip.appendChild(img);

            // Counter
            document.getElementById('snapshot-counter').textContent = `${capturedSnapshots.length} / 5 Snapshots`;

            if (capturedSnapshots.length >= 1) {
                document.getElementById('btn-submit-register').disabled = false;
            }
            if (capturedSnapshots.length >= 5) {
                captureBtn.disabled = true;
            }
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value.trim();
            const rollNo = document.getElementById('reg-roll').value.trim();
            const course = document.getElementById('reg-course').value;
            const email = document.getElementById('reg-email').value.trim();

            const submitBtn = document.getElementById('btn-submit-register');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i data-lucide="loader-2"></i> Registering...';

            try {
                const res = await fetch(`${API_BASE}/students/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name,
                        rollNo,
                        course,
                        email,
                        snapshots: capturedSnapshots
                    })
                });

                const data = await res.json();
                if (res.ok && data.success) {
                    alert(`Student "${name}" registered successfully with ${data.embeddingsSaved} biometric embeddings!`);
                    closeRegisterModal();
                    loadDashboardData();
                    loadStudentDirectory();
                } else {
                    alert('Registration failed: ' + (data.error || 'Unknown error'));
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i data-lucide="check"></i> Save Student & Vectors';
                }
            } catch (err) {
                alert('Server connection error during registration: ' + err.message);
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i data-lucide="check"></i> Save Student & Vectors';
            }
        });
    }
}

function openRegisterModal() {
    const modal = document.getElementById('modal-register');
    if (modal) modal.style.display = 'flex';
    capturedSnapshots = [];
    document.getElementById('snapshots-strip').innerHTML = '';
    document.getElementById('snapshot-counter').textContent = '0 / 5 Snapshots';
    document.getElementById('btn-submit-register').disabled = true;
}

function closeRegisterModal() {
    const modal = document.getElementById('modal-register');
    if (modal) modal.style.display = 'none';

    if (modalStream) {
        modalStream.getTracks().forEach(t => t.stop());
        modalStream = null;
    }

    const video = document.getElementById('modal-webcam');
    if (video) video.srcObject = null;

    const placeholder = document.getElementById('modal-cam-placeholder');
    if (placeholder) placeholder.style.display = 'flex';

    document.getElementById('btn-modal-cam-start').disabled = false;
    document.getElementById('btn-modal-capture').disabled = true;
}

