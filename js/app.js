// app.js - Main logic for Smart Institution Management System

document.addEventListener('DOMContentLoaded', () => {
    window.isManagement = false;

    // === Navigation Logic ===
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Update active nav
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Update active section
            const targetId = item.getAttribute('data-target');
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetId) {
                    section.classList.add('active');
                }
            });

            // Trigger specific section initializations
            if (targetId === 'analytics') {
                updateAnalytics();
            } else if (targetId === 'facility') {
                renderComplaints();
            }
        });
    });

    // === Search Logic ===
    const searchInput = document.getElementById('inst-search');
    const searchResults = document.getElementById('search-results');

    if (searchInput && searchResults) {
        let allInstitutions = [];
        for (const type in institutionData) {
            for (const name in institutionData[type]) {
                allInstitutions.push({ type, name });
            }
        }

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (!query) {
                searchResults.classList.add('hidden');
                return;
            }

            const matches = allInstitutions.filter(inst => inst.name.toLowerCase().includes(query));

            if (matches.length > 0) {
                searchResults.innerHTML = matches.map(m => `
                    <div class="search-result-item" data-type="${m.type}" data-name="${m.name}">
                        <div style="font-weight:600; color:var(--text-primary);">${m.name}</div>
                        <div style="font-size:0.8rem; color:var(--text-secondary);">${m.type}</div>
                    </div>
                `).join('');
                searchResults.classList.remove('hidden');

                searchResults.querySelectorAll('.search-result-item').forEach(item => {
                    item.addEventListener('click', () => {
                        currentSelection.type = item.getAttribute('data-type');
                        currentSelection.name = item.getAttribute('data-name');
                        currentSelection.dept = null;
                        currentSelection.person = null;

                        searchInput.value = '';
                        searchResults.classList.add('hidden');

                        // Jump directly to Step 2 (Select Department)
                        renderStep(2);
                    });
                });
            } else {
                searchResults.innerHTML = `<div style="padding: 1rem; color: var(--text-secondary); text-align: center;">No matches found</div>`;
                searchResults.classList.remove('hidden');
            }
        });

        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.classList.add('hidden');
            }
        });
    }

    // === Find Location Logic (Wizard) ===
    const stepContent = document.getElementById('step-content');
    const stepProgress = document.querySelector('.step-progress');
    const resultCard = document.getElementById('result-card');
    const mapVisualization = document.getElementById('map-visualization');
    const btnReset = document.getElementById('btn-reset');

    let currentSelection = {
        type: null,
        name: null,
        dept: null,
        person: null
    };

    function renderStep(stepIndex) {
        resultCard.classList.add('hidden');
        mapVisualization.innerHTML = `
            <div class="placeholder-map">
                <span class="material-symbols-rounded map-icon-large">map</span>
                <p>Select a destination to view on map</p>
            </div>`;

        let html = '';
        let stepTitle = '';
        let options = [];

        // Generate Breadcrumbs
        let breadcrumbsHTML = '';
        if (currentSelection.type) breadcrumbsHTML += `<div class="crumb" onclick="resetTo(0)">${currentSelection.type}</div>`;
        if (currentSelection.name) breadcrumbsHTML += `<span class="crumb-separator">›</span><div class="crumb" onclick="resetTo(1)">${currentSelection.name}</div>`;
        if (currentSelection.dept) breadcrumbsHTML += `<span class="crumb-separator">›</span><div class="crumb" onclick="resetTo(2)">${currentSelection.dept}</div>`;

        stepProgress.innerHTML = breadcrumbsHTML;

        // Build current step
        if (stepIndex === 0) {
            stepTitle = 'Select Institution Type';
            options = Object.keys(institutionData);
            html = buildOptionsList(options, 'domain', (opt) => {
                currentSelection.type = opt;
                currentSelection.name = null; currentSelection.dept = null; currentSelection.person = null;
                renderStep(1);
            });
        } else if (stepIndex === 1) {
            stepTitle = 'Select Institution Name';
            options = Object.keys(institutionData[currentSelection.type]);
            html = buildOptionsList(options, 'apartment', (opt) => {
                currentSelection.name = opt;
                currentSelection.dept = null; currentSelection.person = null;
                renderStep(2);
            });
        } else if (stepIndex === 2) {
            stepTitle = 'Select Department';
            options = Object.keys(institutionData[currentSelection.type][currentSelection.name]);
            html = buildOptionsList(options, 'category', (opt) => {
                currentSelection.dept = opt;
                currentSelection.person = null;
                renderStep(3);
            });
        } else if (stepIndex === 3) {
            stepTitle = 'Select Person / Room';
            const people = institutionData[currentSelection.type][currentSelection.name][currentSelection.dept];
            html = '<div class="options-list">';
            people.forEach(person => {
                const btn = document.createElement('div');
                btn.className = 'option-btn';
                btn.innerHTML = `
                    <div>
                        <div style="font-weight: 600;">${person.name}</div>
                        <div style="font-size: 0.85rem; color: var(--text-secondary);">${person.role}</div>
                    </div>
                    <span class="material-symbols-rounded">chevron_right</span>
                `;
                btn.onclick = () => showResult(person);
                html += btn.outerHTML;
            });
            html += '</div>';
        }

        stepContent.innerHTML = `
            <h2 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem; color: var(--primary-green-dark);">${stepTitle}</h2>
            ${html}
        `;

        // Setup click listeners for generated HTML (since outerHTML turns it to string)
        if (stepIndex < 3) {
            const btns = stepContent.querySelectorAll('.option-btn');
            btns.forEach((btn, idx) => {
                btn.onclick = () => {
                    if (stepIndex === 0) { currentSelection.type = options[idx]; renderStep(1); }
                    if (stepIndex === 1) { currentSelection.name = options[idx]; renderStep(2); }
                    if (stepIndex === 2) { currentSelection.dept = options[idx]; renderStep(3); }
                };
            });
        } else {
            const people = institutionData[currentSelection.type][currentSelection.name][currentSelection.dept];
            const btns = stepContent.querySelectorAll('.option-btn');
            btns.forEach((btn, idx) => {
                btn.onclick = () => showResult(people[idx]);
            });
        }
    }

    function buildOptionsList(options, iconStr, callback) {
        let html = '<div class="options-list">';
        options.forEach(opt => {
            html += `
                <div class="option-btn">
                    <span style="display:flex; align-items:center; gap:0.5rem;">
                        <span class="material-symbols-rounded">${iconStr}</span>
                        ${opt}
                    </span>
                    <span class="material-symbols-rounded">chevron_right</span>
                </div>
            `;
        });
        html += '</div>';
        return html;
    }

    window.resetTo = function (stepIndex) {
        renderStep(stepIndex);
    }

    function showResult(person) {
        // Hide step content, show result card
        stepContent.innerHTML = `
            <div style="text-align:center; padding: 2rem;">
                <span class="material-symbols-rounded" style="font-size: 4rem; color: var(--primary-green); font-variation-settings: 'FILL' 1;">check_circle</span>
                <h2 style="margin-top: 1rem; color: var(--text-primary);">Destination Found!</h2>
                <p style="color: var(--text-secondary);">See map and details for directions.</p>
                <button class="primary-btn mt-4 full-width" onclick="window.openBookingModal('${person.name}', currentSelection.type)">Book Appointment</button>
                <button class="secondary-btn mt-4 full-width" onclick="resetTo(0)">Find Another Location</button>
            </div>
        `;

        document.getElementById('r-name').innerText = person.name;
        document.getElementById('r-dept').innerText = currentSelection.dept;
        document.getElementById('r-role').innerText = person.role;
        document.getElementById('r-location').innerText = person.location;
        document.getElementById('r-directions').innerText = person.directions || ("Please proceed to " + person.location);

        resultCard.classList.remove('hidden');
        renderMapMock();
    }

    function renderMapMock() {
        // Simple CSS-based mock of a map UI
        mapVisualization.innerHTML = `
            <div style="position: absolute; top:0; left:0; width:100%; height:100%; background: #e2e8f0; opacity:0.5; background-image: radial-gradient(#cbd5e1 2px, transparent 2px); background-size: 30px 30px;"></div>
            
            <div style="position: absolute; bottom: 20px; left: 20px; background: white; padding: 0.5rem; border-radius: 8px; font-weight: bold; border: 2px solid var(--text-primary); z-index:10;">You Are Here</div>
            <div class="map-node" style="bottom: 35px; left: 60px;"></div>
            
            <div class="map-path" id="anim-path" style="width: 0px; bottom: 45px; left: 70px;"></div>

            <div style="position: absolute; top: 40px; right: 40px; background: var(--primary-green); color: white; padding: 0.5rem; border-radius: 8px; font-weight: bold; z-index:10; box-shadow: 0 4px 10px rgba(16,185,129,0.3);">Destination</div>
            <div class="map-node" style="top: 80px; right: 80px;"></div>
        `;

        // Animate path line (Diagonal line logic simplified for mock)
        setTimeout(() => {
            const path = document.getElementById('anim-path');
            if (path) {
                // Approximate math for visual mock
                const mapW = mapVisualization.clientWidth;
                const mapH = mapVisualization.clientHeight;
                const dx = mapW - 140; // Approx distance right
                const dy = mapH - 120; // Approx distance up
                const length = Math.sqrt(dx * dx + dy * dy);
                const angle = -Math.atan2(dy, dx) * 180 / Math.PI;

                path.style.transition = 'width 1.5s ease-out';
                path.style.transform = `rotate(${angle}deg)`;

                // trigger layout
                void path.offsetWidth;
                path.style.width = `${length}px`;
            }
        }, 100);
    }

    if (btnReset) {
        btnReset.addEventListener('click', () => {
            currentSelection = { type: null, name: null, dept: null, person: null };
            renderStep(0);
        });
    }

    // Initialize Find Location
    renderStep(0);


    // === Facility Management Logic ===
    const complaintForm = document.getElementById('complaint-form');
    const complaintsList = document.getElementById('complaints-list');
    const filterSelect = document.getElementById('complaint-filter');

    function renderComplaints() {
        if (!complaintsList) return;

        const filterVal = filterSelect.value;
        let filteredData = complaintsData;

        if (filterVal !== 'all') {
            filteredData = complaintsData.filter(c => c.type === filterVal);
        }

        // Sort by timestamp newly first
        filteredData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        if (filteredData.length === 0) {
            complaintsList.innerHTML = `<div style="text-align:center; padding: 2rem; color: var(--text-secondary);">No issues found.</div>`;
            return;
        }

        let html = '';
        filteredData.forEach(c => {
            const iconMap = {
                'waste': 'delete',
                'toilet': 'wc',
                'maintenance': 'build'
            };

            let statusAction = '';
            if (window.isManagement) {
                if (c.status === 'pending') {
                    statusAction = `<button class="update-status-btn" onclick="updateStatus(${c.id}, 'inprogress')">Mark In Progress</button>`;
                } else if (c.status === 'inprogress') {
                    statusAction = `<button class="update-status-btn" onclick="updateStatus(${c.id}, 'completed')">Mark Completed</button>`;
                }
            }

            html += `
                <div class="complaint-item">
                    <div class="c-header">
                        <div class="c-type">
                            <span class="material-symbols-rounded">${iconMap[c.type] || 'assignment_late'}</span>
                            ${c.type}
                        </div>
                        <div class="c-status status-${c.status}">
                            ${c.status.replace('inprogress', 'In Progress')}
                        </div>
                    </div>
                    <div class="c-location">
                        <span class="material-symbols-rounded" style="font-size: 1.1rem;">location_on</span>
                        ${c.location}
                    </div>
                    <div class="c-desc">${c.desc}</div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem; border-top: 1px solid var(--border-color); padding-top: 0.5rem;">
                        <span class="c-time">${getRelativeTime(c.timestamp)}</span>
                        ${statusAction}
                    </div>
                </div>
            `;
        });
        complaintsList.innerHTML = html;
    }

    // Expose updateStatus to global scope for the onclick handler
    window.updateStatus = function (id, newStatus) {
        const item = complaintsData.find(c => c.id === id);
        if (item) {
            item.status = newStatus;
            renderComplaints();
            updateAnalytics(); // Update stats if chart is rendered
        }
    };

    if (filterSelect) {
        filterSelect.addEventListener('change', renderComplaints);
    }

    if (complaintForm) {
        complaintForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const type = document.querySelector('input[name="issueType"]:checked').value;
            const location = document.getElementById('issueLocation').value;
            const desc = document.getElementById('issueDesc').value;

            const newIssue = {
                id: Date.now(),
                type: type,
                location: location,
                desc: desc,
                status: 'pending',
                timestamp: new Date().toISOString(),
                image: null
            };

            complaintsData.push(newIssue);

            // Show success, reset and re-render
            const submitBtn = complaintForm.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="material-symbols-rounded">check</span> Submitted!';
            submitBtn.style.background = 'var(--primary-green-dark)';

            // Generate notification mock

            setTimeout(() => {
                complaintForm.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.style.background = '';
            }, 2000);

            renderComplaints();
        });
    }

    // === Analytics Dashboard Logic ===
    let distChartInstance = null;
    let freqChartInstance = null;

    function updateAnalytics() {
        const total = complaintsData.length;
        const pending = complaintsData.filter(c => c.status === 'pending').length;
        const inprogress = complaintsData.filter(c => c.status === 'inprogress').length;
        const completed = complaintsData.filter(c => c.status === 'completed').length;

        document.getElementById('stat-total').innerText = total;
        document.getElementById('stat-pending').innerText = pending;
        document.getElementById('stat-inprogress').innerText = inprogress;
        document.getElementById('stat-completed').innerText = completed;

        // Tally types
        const types = { waste: 0, toilet: 0, maintenance: 0 };
        complaintsData.forEach(c => {
            if (types[c.type] !== undefined) types[c.type]++;
        });

        const distCtx = document.getElementById('distributionChart');
        if (distCtx) {
            if (distChartInstance) {
                distChartInstance.destroy();
            }
            // Use chart.js to draw
            distChartInstance = new Chart(distCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Waste', 'Toilet', 'Maintenance'],
                    datasets: [{
                        data: [types.waste, types.toilet, types.maintenance],
                        backgroundColor: [
                            '#f59e0b', // orange
                            '#3b82f6', // blue
                            '#64748b'  // slate
                        ],
                        borderWidth: 0,
                        hoverOffset: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom' }
                    },
                    cutout: '70%'
                }
            });
        }

        const freqCtx = document.getElementById('frequencyChart');
        if (freqCtx) {
            if (freqChartInstance) {
                freqChartInstance.destroy();
            }

            // Generate mock array for last 5 days
            const labels = ['Day -4', 'Day -3', 'Day -2', 'Yesterday', 'Today'];
            const dataMock = [
                Math.floor(Math.random() * 5) + 1,
                Math.floor(Math.random() * 8) + 2,
                Math.floor(Math.random() * 4) + 1,
                Math.floor(Math.random() * 6) + 3,
                total > 0 ? 3 : 0 // approx today
            ];

            freqChartInstance = new Chart(freqCtx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Issues Reported',
                        data: dataMock,
                        backgroundColor: 'rgba(16, 185, 129, 0.7)', // primary green
                        borderRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: { beginAtZero: true, ticks: { stepSize: 1 } }
                    }
                }
            });
        }
    }

    // === Login Modal Logic ===
    const btnLoginModal = document.getElementById('btn-login-modal');
    const loginModal = document.getElementById('login-modal');
    const closeLogin = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');
    const loginBtnText = document.getElementById('login-btn-text');
    const loginIcon = document.getElementById('login-icon');

    if (btnLoginModal) {
        btnLoginModal.addEventListener('click', () => {
            if (window.isManagement) {
                window.isManagement = false;
                loginBtnText.innerText = "Management Login";
                loginIcon.innerText = "lock_person";
                renderComplaints();
            } else {
                loginModal.classList.remove('hidden');
            }
        });
    }

    if (closeLogin) {
        closeLogin.addEventListener('click', () => {
            loginModal.classList.add('hidden');
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('adminData').value;
            const pass = document.getElementById('adminPass').value;

            if (id === 'admin' && pass === '1234') {
                window.isManagement = true;
                loginModal.classList.add('hidden');
                loginForm.reset();
                loginBtnText.innerText = "Logout";
                loginIcon.innerText = "logout";
                renderComplaints();
            } else {
                alert("Invalid Credentials! Try admin / 1234");
            }
        });
    }

    // === Booking Modal Logic ===
    window.openBookingModal = function (name, type) {
        const bookingModal = document.getElementById('booking-modal');
        const bookingTarget = document.getElementById('booking-target');
        const docHint = document.getElementById('doc-req-hint');

        bookingTarget.innerText = `With: ${name}`;

        if (type === 'Hospital') {
            docHint.innerHTML = '<strong>Suggested Documents:</strong> Patient ID, Previous Checkup Reports, Referral Slip.';
        } else {
            docHint.innerHTML = '<strong>Suggested Documents:</strong> Student ID, Hardcopy Receipts, Portfolio/Transcripts.';
        }

        bookingModal.classList.remove('hidden');
    };

    const closeBooking = document.getElementById('close-booking');
    const bookingForm = document.getElementById('booking-form');
    const bookingModal = document.getElementById('booking-modal');

    if (closeBooking && bookingModal) {
        closeBooking.addEventListener('click', () => {
            bookingModal.classList.add('hidden');
        });
    }

    if (bookingForm && bookingModal) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = document.getElementById('btn-submit-booking');
            const originalText = btn.innerHTML;

            btn.innerHTML = '<span class="material-symbols-rounded">check</span> Booking Confirmed!';
            btn.style.background = 'var(--primary-green-dark)';

            setTimeout(() => {
                bookingModal.classList.add('hidden');
                bookingForm.reset();
                btn.innerHTML = originalText;
                btn.style.background = '';
            }, 2000);
        });
    }

});
