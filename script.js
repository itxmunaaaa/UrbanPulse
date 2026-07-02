/* ====================================================
   URBAN PULSE — script.js
   All features functional:
   - GPS location detection
   - Photo upload with preview & drag-drop
   - Form validation & localStorage persistence
   - Live reports feed & dashboard counter
   - Chart.js trend chart
   - Leaflet flood map + monitoring network map
   - Budget doughnut chart (modal)
   - Urban planning modals
   - Dark mode, hamburger, scroll animations
   - Carousel, counter animation, scroll-to-top
==================================================== */

// ===== DARK MODE =====
const darkModeToggle = document.getElementById('darkModeToggle');

if (localStorage.getItem('darkMode') === 'false') {
    document.body.classList.add('light-mode');
    darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
}

darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isDark = !document.body.classList.contains('light-mode');
    localStorage.setItem('darkMode', isDark);
    darkModeToggle.innerHTML = isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
});

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ===== SMOOTH SCROLLING =====
document.querySelectorAll('[data-scroll]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

// ===== SCROLL UTILITIES =====
function scrollToAbout() { document.getElementById('about').scrollIntoView({ behavior: 'smooth' }); }
function scrollToReport() { document.getElementById('report').scrollIntoView({ behavior: 'smooth' }); }
function scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

// ===== SOLUTION CARD NAVIGATION =====
function navigateToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== NAVBAR SHADOW ON SCROLL =====
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    navbar.style.boxShadow = window.pageYOffset > 100 ? '0 8px 32px rgba(0,0,0,0.3)' : 'none';
});

// ===== CAROUSEL =====
let currentSlide = 0;
function updateCarousel() {
    document.getElementById('carouselTrack').style.transform = `translateX(${-currentSlide * 100}%)`;
}
function nextSlide() {
    currentSlide = (currentSlide + 1) % document.querySelectorAll('.carousel-slide').length;
    updateCarousel();
}
function prevSlide() {
    const len = document.querySelectorAll('.carousel-slide').length;
    currentSlide = (currentSlide - 1 + len) % len;
    updateCarousel();
}
setInterval(nextSlide, 5000);
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
});

// ===== COUNTER ANIMATION =====
let countersAnimated = false;
function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;
    document.querySelectorAll('.stat-number').forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        const update = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current).toLocaleString();
                requestAnimationFrame(update);
            } else {
                counter.textContent = target.toLocaleString();
            }
        };
        update();
    });
}
window.addEventListener('scroll', () => {
    const dash = document.getElementById('dashboard');
    if (dash && dash.getBoundingClientRect().top < window.innerHeight * 0.85) animateCounters();
    if (dash && dash.getBoundingClientRect().top > window.innerHeight) countersAnimated = false;
});

// ===== SCROLL ANIMATIONS =====
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.problem-card, .solution-card, .stat-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// ===== SCROLL TO TOP BUTTON =====
const scrollTopBtn = document.createElement('button');
scrollTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
Object.assign(scrollTopBtn.style, {
    position: 'fixed', bottom: '30px', right: '30px', width: '50px', height: '50px',
    borderRadius: '50%', background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white',
    border: 'none', fontSize: '1.2rem', cursor: 'pointer', display: 'none', zIndex: '999',
    boxShadow: '0 4px 15px rgba(102,126,234,0.3)', transition: 'all 0.3s ease',
    alignItems: 'center', justifyContent: 'center'
});
document.body.appendChild(scrollTopBtn);
scrollTopBtn.addEventListener('click', scrollToTop);
scrollTopBtn.addEventListener('mouseover', () => { scrollTopBtn.style.transform = 'translateY(-3px)'; });
scrollTopBtn.addEventListener('mouseout', () => { scrollTopBtn.style.transform = 'translateY(0)'; });
window.addEventListener('scroll', () => {
    const show = window.pageYOffset > 300;
    scrollTopBtn.style.display = show ? 'flex' : 'none';
});

// =============================================
// GPS LOCATION DETECTION
// =============================================
function detectLocation() {
    const btn = document.getElementById('gpsBtn');
    const label = document.getElementById('gps-label');
    const input = document.getElementById('location');

    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser. Please enter your location manually.');
        return;
    }

    btn.classList.add('loading');
    btn.querySelector('i').className = 'fas fa-spinner';
    label.textContent = '...';
    btn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        async (pos) => {
            const { latitude, longitude } = pos.coords;
            try {
                // Reverse geocode using OpenStreetMap Nominatim (free, no key needed)
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=16&addressdetails=1`,
                    { headers: { 'Accept-Language': 'en' } }
                );
                const data = await res.json();
                const addr = data.address;
                const parts = [
                    addr.road || addr.pedestrian,
                    addr.suburb || addr.neighbourhood || addr.quarter,
                    addr.city || addr.town || addr.village
                ].filter(Boolean);
                input.value = parts.join(', ') || data.display_name.split(',').slice(0,3).join(',');
            } catch {
                input.value = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
            }
            resetGpsBtn();
        },
        (err) => {
            const msgs = {
                1: 'Location access denied. Please enter your address manually.',
                2: 'Location unavailable. Please enter your address manually.',
                3: 'Location request timed out. Please enter your address manually.'
            };
            alert(msgs[err.code] || 'Could not get location. Please enter it manually.');
            resetGpsBtn();
        },
        { timeout: 10000, enableHighAccuracy: true }
    );
}

function resetGpsBtn() {
    const btn = document.getElementById('gpsBtn');
    btn.classList.remove('loading');
    btn.querySelector('i').className = 'fas fa-crosshairs';
    document.getElementById('gps-label').textContent = 'Detect';
    btn.disabled = false;
}

// =============================================
// PHOTO UPLOAD
// =============================================
let selectedPhotos = [];

function handlePhotoSelect(e) {
    const files = Array.from(e.target.files);
    addPhotos(files);
    e.target.value = '';
}

function addPhotos(files) {
    const maxPhotos = 5;
    const maxSize = 5 * 1024 * 1024;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    const remaining = maxPhotos - selectedPhotos.length;
    let added = 0;

    for (const file of files) {
        if (added >= remaining) { alert(`Maximum ${maxPhotos} photos allowed.`); break; }
        if (!allowed.includes(file.type)) { alert(`${file.name} is not a supported format (JPG, PNG, WEBP only).`); continue; }
        if (file.size > maxSize) { alert(`${file.name} is too large. Maximum file size is 5MB.`); continue; }
        selectedPhotos.push(file);
        added++;
    }
    renderPhotoPreviews();
}

function renderPhotoPreviews() {
    const grid = document.getElementById('photoPreviewGrid');
    grid.innerHTML = '';
    selectedPhotos.forEach((file, idx) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const item = document.createElement('div');
            item.className = 'photo-preview-item';
            item.innerHTML = `
                <img src="${e.target.result}" alt="Preview ${idx + 1}">
                <button class="photo-remove-btn" onclick="removePhoto(${idx})" title="Remove photo">
                    <i class="fas fa-times"></i>
                </button>`;
            grid.appendChild(item);
        };
        reader.readAsDataURL(file);
    });
}

function removePhoto(idx) {
    selectedPhotos.splice(idx, 1);
    renderPhotoPreviews();
}

// Drag and drop
const uploadZone = document.getElementById('photoUploadZone');
if (uploadZone) {
    uploadZone.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
    uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        addPhotos(Array.from(e.dataTransfer.files));
    });
}

// =============================================
// REPORT FORM — SAVE TO LOCALSTORAGE
// =============================================
function getReports() {
    try { return JSON.parse(localStorage.getItem('urbanpulse_reports') || '[]'); } catch { return []; }
}
function saveReport(report) {
    const reports = getReports();
    reports.unshift(report);
    localStorage.setItem('urbanpulse_reports', JSON.stringify(reports.slice(0, 100)));
}

function validateField(id, errorId, message) {
    const el = document.getElementById(id);
    const err = document.getElementById(errorId);
    const valid = el.value.trim() !== '';
    el.classList.toggle('error', !valid);
    err.textContent = valid ? '' : message;
    return valid;
}

function validateEmail(id, errorId) {
    const el = document.getElementById(id);
    const err = document.getElementById(errorId);
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid = re.test(el.value.trim());
    el.classList.toggle('error', !valid);
    err.textContent = valid ? '' : 'Please enter a valid email address.';
    return valid;
}

const reportForm = document.getElementById('reportForm');
const successMessage = document.getElementById('successMessage');

reportForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const ok = [
        validateField('name', 'name-error', 'Full name is required.'),
        validateEmail('email', 'email-error'),
        validateField('location', 'location-error', 'Please enter or detect your location.'),
        validateField('category', 'category-error', 'Please select a category.'),
        validateField('description', 'description-error', 'Please describe the issue.')
    ].every(Boolean);

    if (!ok) return;

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

    // Simulate network delay (replace with real API call in production)
    await new Promise(r => setTimeout(r, 1000));

    const report = {
        id: Date.now(),
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        location: document.getElementById('location').value.trim(),
        category: document.getElementById('category').value,
        priority: document.getElementById('priority').value,
        description: document.getElementById('description').value.trim(),
        photoCount: selectedPhotos.length,
        submittedAt: new Date().toISOString()
    };

    saveReport(report);

    // Show success
    document.getElementById('submitter-name').textContent = report.name;
    reportForm.style.display = 'none';
    successMessage.classList.add('show');
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Update live feed and dashboard
    prependLiveFeedReport(report);
    refreshDashboardStats();

    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Report';
    selectedPhotos = [];
    document.getElementById('photoPreviewGrid').innerHTML = '';
});

function resetForm() {
    reportForm.reset();
    reportForm.style.display = 'block';
    successMessage.classList.remove('show');
    selectedPhotos = [];
    document.getElementById('photoPreviewGrid').innerHTML = '';
    document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    scrollToReport();
}

// =============================================
// LIVE REPORTS FEED (citizen-reporting section)
// =============================================
function prependLiveFeedReport(report) {
    const feed = document.getElementById('live-reports-feed');
    if (!feed) return;
    const priorityClass = { high: 'high', medium: 'medium', low: 'low' }[report.priority] || 'medium';
    const priorityLabel = { high: 'HIGH PRIORITY', medium: 'MEDIUM PRIORITY', low: 'LOW PRIORITY' }[report.priority];
    const categoryLabel = {
        flooding: 'Urban Flooding', drainage: 'Drainage Issue',
        emergency: 'Emergency', road: 'Road Damage', other: 'Infrastructure'
    }[report.category] || report.category;
    const item = document.createElement('div');
    item.className = 'report-item';
    item.innerHTML = `
        <div class="report-status ${priorityClass}">${priorityLabel}</div>
        <h4>${categoryLabel} — ${report.location}</h4>
        <p>${report.description.substring(0, 100)}${report.description.length > 100 ? '...' : ''}</p>
        <span class="report-date">Just now · Reported by ${report.name}</span>`;
    feed.prepend(item);
}

// Populate dashboard reports table from localStorage
function refreshDashboardStats() {
    const reports = getReports();

    // Counter badge
    const todayEl = document.getElementById('live-reports-today');
    if (todayEl) {
        const today = new Date().toDateString();
        const todayCount = reports.filter(r => new Date(r.submittedAt).toDateString() === today).length;
        todayEl.textContent = todayCount;
    }

    // Reports table
    const tbody = document.getElementById('reports-tbody');
    const table = document.getElementById('reports-table');
    const noMsg = document.getElementById('no-reports-msg');
    if (!tbody) return;

    if (reports.length === 0) {
        table.style.display = 'none';
        if (noMsg) noMsg.style.display = 'block';
        return;
    }

    table.style.display = 'table';
    if (noMsg) noMsg.style.display = 'none';

    tbody.innerHTML = reports.slice(0, 20).map(r => {
        const d = new Date(r.submittedAt);
        const dateStr = d.toLocaleDateString('en-KE', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const catLabel = {
            flooding: 'Flooding', drainage: 'Drainage',
            emergency: 'Emergency', road: 'Road', other: 'Other'
        }[r.category] || r.category;
        return `<tr>
            <td>${escHtml(r.name)}</td>
            <td>${catLabel}</td>
            <td>${escHtml(r.location)}</td>
            <td><span class="priority-pill ${r.priority}">${r.priority.charAt(0).toUpperCase() + r.priority.slice(1)}</span></td>
            <td>${dateStr}</td>
        </tr>`;
    }).join('');
}

function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// =============================================
// LEAFLET FLOOD MAP
// =============================================
function initFloodMap() {
    const mapEl = document.getElementById('mombasa-map');
    if (!mapEl || typeof L === 'undefined') return;

    const map = L.map('mombasa-map', { zoomControl: true, scrollWheelZoom: false }).setView([-4.043477, 39.668206], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(map);

    const zones = [
        { center: [-4.016, 39.716], radius: 1200, color: '#ef4444', name: 'Nyali', risk: 'HIGH RISK', detail: 'Recurring flooding during long rains. Drainage capacity at 30%.' },
        { center: [-4.073, 39.661], radius: 1000, color: '#f59e0b', name: 'Likoni', risk: 'MEDIUM RISK', detail: 'Ferry junction prone to flash flooding. Monitoring active.' },
        { center: [-4.043, 39.668], radius: 800, color: '#10b981', name: 'Mvita (Old Town)', risk: 'LOW RISK', detail: 'Conditions currently stable. Historical flooding recorded.' },
        { center: [-4.048, 39.626], radius: 1100, color: '#f59e0b', name: 'Changamwe', risk: 'MEDIUM RISK', detail: 'Industrial drainage blockage reported. Response dispatched.' },
        { center: [-3.999, 39.680], radius: 900, color: '#ef4444', name: 'Bamburi', risk: 'HIGH RISK', detail: 'Coastal erosion increasing flood risk. Early alert issued.' }
    ];

    zones.forEach(z => {
        L.circle(z.center, {
            radius: z.radius,
            color: z.color,
            fillColor: z.color,
            fillOpacity: 0.25,
            weight: 2
        }).addTo(map).bindPopup(`
            <strong>${z.name}</strong><br>
            <span style="color:${z.color};font-weight:600">${z.risk}</span><br>
            <small>${z.detail}</small>
        `);

        L.marker(z.center, {
            icon: L.divIcon({
                className: '',
                html: `<div style="background:${z.color};color:white;padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.3)">${z.name}</div>`,
                iconAnchor: [0, 0]
            })
        }).addTo(map);
    });
}

// =============================================
// CHART.JS — TREND CHART
// =============================================
function initTrendChart() {
    const ctx = document.getElementById('trendChart');
    if (!ctx || typeof Chart === 'undefined') return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Flood Reports',
                data: [112, 178, 134, 221, 163, 254, 189, 301, 267, 198, 145, 89],
                backgroundColor: 'rgba(102,126,234,0.6)',
                borderColor: '#667eea',
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: '#cbd5e1', font: { family: 'Inter', size: 13 } } },
                tooltip: {
                    callbacks: { label: ctx => ` ${ctx.parsed.y} reports` }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255,255,255,0.08)' },
                    ticks: { color: '#cbd5e1', font: { family: 'Inter' } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#cbd5e1', font: { family: 'Inter' } }
                }
            }
        }
    });
}

// =============================================
// MODALS — PLANNING SECTION
// =============================================
function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (id === 'budget-modal') initBudgetChart();
    if (id === 'network-modal') initNetworkMap();
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function closeModalOutside(e, id) {
    if (e.target === e.currentTarget) closeModal(id);
}

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => {
            m.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

let budgetChartInited = false;
function initBudgetChart() {
    if (budgetChartInited) return;
    budgetChartInited = true;
    const ctx = document.getElementById('budgetChart');
    if (!ctx || typeof Chart === 'undefined') return;
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Drainage Infrastructure', 'Flood Sensors', 'Community Programs', 'Emergency Response', 'Research & Data', 'Administration'],
            datasets: [{
                data: [35, 20, 15, 15, 10, 5],
                backgroundColor: ['#667eea','#f59e0b','#10b981','#ef4444','#8b5cf6','#64748b'],
                borderColor: 'transparent',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#cbd5e1', font: { family: 'Inter', size: 12 }, padding: 16 }
                },
                tooltip: { callbacks: { label: ctx => ` ${ctx.parsed}% of budget` } }
            }
        }
    });
}

let networkMapInited = false;
function initNetworkMap() {
    if (networkMapInited) return;
    networkMapInited = true;
    const el = document.getElementById('network-map');
    if (!el || typeof L === 'undefined') return;

    setTimeout(() => {
        const map = L.map('network-map', { scrollWheelZoom: false }).setView([-4.043477, 39.668206], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        // Monitoring sensor points
        const sensors = [
            [-4.016, 39.716], [-4.073, 39.661], [-4.043, 39.668],
            [-4.048, 39.626], [-3.999, 39.680], [-4.030, 39.650],
            [-4.060, 39.700], [-4.010, 39.640], [-4.080, 39.640],
            [-4.020, 39.700]
        ];
        sensors.forEach((pos, i) => {
            L.circleMarker(pos, {
                radius: 7, color: '#667eea', fillColor: '#667eea', fillOpacity: 0.8, weight: 2
            }).addTo(map).bindPopup(`Sensor #${String(i + 1).padStart(3, '0')}<br><small>Status: Online</small>`);
        });
    }, 100);
}

// =============================================
// REPORT DOWNLOAD (Urban Planning)
// =============================================
function downloadReport() {
    const content = `URBAN PULSE — MOMBASA FLOOD RISK REPORT 2024
Generated: ${new Date().toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' })}

EXECUTIVE SUMMARY
Urban Pulse has been monitoring Mombasa's flood-prone areas since January 2024,
collecting data from 156 monitoring points across the county.

KEY FINDINGS
- 2,847 flood reports received across 5 sub-counties
- Nyali and Bamburi identified as highest-risk areas
- Average emergency response time improved by 87%
- 14,829 citizens actively participating in the platform

TOP HIGH-RISK ZONES
1. Nyali Beach Road — Recurring drainage overflow
2. Bamburi Coastal Area — Shoreline erosion risk
3. Changamwe Industrial — Blocked stormwater channels
4. Likoni Ferry Junction — Flash flood events
5. Kisauni Estate — Inadequate drainage network

RECOMMENDATIONS
- Priority investment in Nyali drainage upgrade (KSh 45M)
- Bamburi seawall reinforcement (KSh 28M)
- Changamwe industrial drain clearing (KSh 8M)
- Community early-warning network expansion

DATA SOURCES
OpenStreetMap, Kenya Meteorological Department, County Government of Mombasa,
Urban Pulse citizen reporting platform.

© 2024 Urban Pulse | info@urbanpulse.co.ke`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'UrbanPulse_Mombasa_Report_2024.txt';
    a.click();
    URL.revokeObjectURL(url);
}

// =============================================
// FORM INPUT FOCUS EFFECTS
// =============================================
document.querySelectorAll('input, textarea, select').forEach(input => {
    input.addEventListener('focus', function () { this.parentElement.style.transform = 'scale(1.01)'; });
    input.addEventListener('blur', function () { this.parentElement.style.transform = 'scale(1)'; });
});

// =============================================
// INIT ON LOAD
// =============================================
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
    initFloodMap();
    initTrendChart();
    refreshDashboardStats();
});