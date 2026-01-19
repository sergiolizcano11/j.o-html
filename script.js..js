	// --- CONFIGURACIÓN ---
const GAME_DATA = {
    missions: [
        { id: 1, title: "Économie (ODD 1)", group: "Les Banquiers", code: "JETON", completed: false },
        { id: 2, title: "Climat (ODD 13)", group: "Les Écologistes", code: "FUTUR", completed: false },
        { id: 3, title: "Santé (ODD 3)", group: "Les Nutritionnistes", code: "SANTE", completed: false },
        { id: 4, title: "Urbanisme (ODD 11)", group: "Les Architectes", code: "VILLE", completed: false }
    ],
    teamName: "",
    currentMissionId: null
};

// --- CHART.JS INSTANCE ---
let progressChart = null;

// --- APP CONTROLLER ---
const app = {
    
    // Iniciar Sesión
    login: () => {
        const input = document.getElementById('team-input').value;
        if (!input) return alert("Nom d'équipe requis!");
        
        GAME_DATA.teamName = input;
        document.getElementById('display-team').innerText = input;
        
        // Transición
        app.switchView('view-login', 'view-dashboard');
        document.getElementById('bottom-nav').classList.remove('d-none');
        
        // Render inicial
        app.renderMissions();
        app.initChart();
    },

    // Navegación (Transiciones Suaves)
    nav: (targetView, el) => {
        // Actualizar Dock
        document.querySelectorAll('.dock-item').forEach(i => i.classList.remove('active'));
        el.classList.add('active');

        // Ocultar vistas actuales
        document.querySelectorAll('.view').forEach(v => {
            if(v.classList.contains('active-view')) {
                v.style.opacity = 0;
                v.style.transform = 'translateY(-20px)';
                setTimeout(() => v.classList.remove('active-view'), 300);
            }
        });

        // Mostrar nueva vista
        setTimeout(() => {
            const next = document.getElementById(`view-${targetView}`);
            next.classList.add('active-view');
            // Reset styles for animation
            next.style.opacity = 0;
            next.style.transform = 'translateY(20px)';
            
            // Force reflow
            void next.offsetWidth; 
            
            next.style.opacity = 1;
            next.style.transform = 'translateY(0)';
        }, 300);
    },

    // Helper para login
    switchView: (fromId, toId) => {
        document.getElementById(fromId).classList.remove('active-view');
        const to = document.getElementById(toId);
        to.classList.add('active-view');
    },

    // Renderizado de Misiones
    renderMissions: () => {
        const container = document.getElementById('missions-list');
        container.innerHTML = "";

        GAME_DATA.missions.forEach((m, i) => {
            const isLocked = i > 0 && !GAME_DATA.missions[i-1].completed;
            const statusClass = m.completed ? 'completed' : (isLocked ? 'locked' : '');
            const icon = m.completed ? 'fa-check' : (isLocked ? 'fa-lock' : 'fa-play');
            const iconColor = m.completed ? 'text-info' : 'text-white-50';

            container.innerHTML += `
                <div class="glass-panel p-3 mb-3 mission-item d-flex align-items-center ${statusClass}" 
                     onclick="app.openMission(${m.id})">
                    <div class="me-3 bg-dark rounded-circle d-flex justify-content-center align-items-center" 
                         style="width:40px; height:40px;">
                        <i class="fa-solid ${icon} ${iconColor}"></i>
                    </div>
                    <div class="flex-grow-1">
                        <small class="text-white-50 text-uppercase fw-bold" style="font-size:0.6rem">
                            Cherchez: ${m.group}
                        </small>
                        <h6 class="mb-0 fw-bold">${m.title}</h6>
                    </div>
                </div>
            `;
        });
        
        app.updateStats();
    },

    // Abrir Modal
    openMission: (id) => {
        const m = GAME_DATA.missions.find(x => x.id === id);
        if (m.completed) return;

        GAME_DATA.currentMissionId = id;
        document.getElementById('modal-title').innerText = m.title;
        document.getElementById('modal-desc').innerText = `Trouvez le groupe "${m.group}" pour obtenir le code.`;
        document.getElementById('secret-code').value = '';
        document.getElementById('feedback-msg').innerText = '';
        
        new bootstrap.Modal(document.getElementById('missionModal')).show();
    },

    // Validar Código
    validate: () => {
        const input = document.getElementById('secret-code').value.toUpperCase();
        const m = GAME_DATA.missions.find(x => x.id === GAME_DATA.currentMissionId);
        const fb = document.getElementById('feedback-msg');

        if (input === m.code) {
            m.completed = true;
            fb.innerHTML = '<span class="text-info">★ Correct! Mission accomplie.</span>';
            
            setTimeout(() => {
                bootstrap.Modal.getInstance(document.getElementById('missionModal')).hide();
                app.renderMissions();
                app.updateChart();
            }, 1000);
        } else {
            fb.innerHTML = '<span class="text-danger">Code incorrect. Réessayez.</span>';
        }
    },

    // Actualizar Estadísticas
    updateStats: () => {
        const completed = GAME_DATA.missions.filter(m => m.completed).length;
        document.getElementById('medal-count').innerText = completed;
    },

    // Chart.js Setup
    initChart: () => {
        const ctx = document.getElementById('progressChart').getContext('2d');
        progressChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Complété', 'Restant'],
                datasets: [{
                    data: [0, 4],
                    backgroundColor: ['#00f2fe', 'rgba(255,255,255,0.1)'],
                    borderWidth: 0,
                    borderRadius: 10,
                    cutout: '85%'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false }, tooltip: { enabled: false } }
            }
        });
    },

    updateChart: () => {
        const completed = GAME_DATA.missions.filter(m => m.completed).length;
        const total = GAME_DATA.missions.length;
        
        progressChart.data.datasets[0].data = [completed, total - completed];
        progressChart.update();
        
        document.getElementById('percent-text').innerText = Math.round((completed/total)*100) + '%';
    }
};