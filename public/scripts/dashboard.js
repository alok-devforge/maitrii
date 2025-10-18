// Dashboard JavaScript
let socket;
// Don't redeclare animals - it's already declared in coords.js
let connected_users = {};
let currentFilter = 'all';
let searchQuery = '';
let dashboardUpdateInterval;

// Initialize socket connection
function initializeSocket() {
    socket = io({
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
    });

    socket.on('connect', () => {
        console.log('Connected to server');
        wildlifeAlert('Connected to real-time tracking', 'info');
    });

    socket.on('disconnect', () => {
        console.log('Disconnected from server');
    });

    socket.on('visitors-update', (visitors) => {
        connected_users = visitors;
        updateVisitorsDisplay();
        updateVisitorCount();
    });
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeSocket();
    loadAnimalsData();
    setupEventListeners();
    startAutoRefresh();
});

function setupEventListeners() {
    // Back to map button
    document.getElementById('back-to-map').addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    // Refresh button
    document.getElementById('refresh-all').addEventListener('click', () => {
        refreshAllData();
    });

    // Search functionality
    document.getElementById('search-animals').addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        filterAndDisplayAnimals();
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            filterAndDisplayAnimals();
        });
    });

    // Close modal
    document.getElementById('close-detail-modal').addEventListener('click', closeDetailModal);
    document.querySelector('.modal-overlay').addEventListener('click', closeDetailModal);
}

function loadAnimalsData() {
    // Load animals from the global scope (loaded from coords.js)
    // coords.js defines animals in the global scope
    console.log('Loading animals data...');
    
    // Wait a bit for coords.js to fully load
    setTimeout(() => {
        if (typeof animals !== 'undefined') {
            console.log('Animals loaded:', Object.keys(animals).length);
        } else {
            console.error('Animals data not found');
        }
        updateDashboard();
    }, 100);
}

function startAutoRefresh() {
    // Initial immediate update
    updateDashboard();
    updateLastUpdateTime();
    
    // Update every 2 seconds
    dashboardUpdateInterval = setInterval(() => {
        updateAnimalPositions();
        updateDashboard();
        updateLastUpdateTime();
    }, 2000);
    
    console.log('Auto-refresh started');
}

function updateAnimalPositions() {
    // Simulate animal movement using the moveAnimal function from methods.js
    if (typeof moveAnimal !== 'undefined') {
        for (let key in animals) {
            if (animals[key]) {
                animals[key] = moveAnimal(animals[key]);
            }
        }
        console.log('Animal positions updated');
    } else {
        console.warn('moveAnimal function not available');
    }
}

function updateDashboard() {
    updateStatistics();
    filterAndDisplayAnimals();
}

function updateStatistics() {
    const animalKeys = Object.keys(animals);
    const totalAnimals = animalKeys.length;
    
    const highThreat = animalKeys.filter(key => animals[key].threatLevel === 'HIGH').length;
    const mediumThreat = animalKeys.filter(key => animals[key].threatLevel === 'MEDIUM').length;
    
    const activeAnimals = animalKeys.filter(key => {
        const timeSinceUpdate = Date.now() - animals[key].lastUpdate;
        return timeSinceUpdate < 10000;
    }).length;

    const totalElement = document.getElementById('total-animals-count');
    const highElement = document.getElementById('high-threat-animals');
    const mediumElement = document.getElementById('medium-threat-animals');
    const activeElement = document.getElementById('active-animals-count');
    
    if (totalElement) totalElement.textContent = totalAnimals;
    if (highElement) highElement.textContent = highThreat;
    if (mediumElement) mediumElement.textContent = mediumThreat;
    if (activeElement) activeElement.textContent = activeAnimals;
    
    console.log(`Stats updated - Total: ${totalAnimals}, High: ${highThreat}, Medium: ${mediumThreat}, Active: ${activeAnimals}`);
}

function filterAndDisplayAnimals() {
    const animalsGrid = document.getElementById('animals-grid');
    animalsGrid.innerHTML = '';

    let filteredAnimals = Object.keys(animals).filter(key => {
        const animal = animals[key];
        
        // Apply threat filter
        if (currentFilter !== 'all' && animal.threatLevel !== currentFilter) {
            return false;
        }
        
        // Apply search filter
        if (searchQuery) {
            const nameMatch = animal.name.toLowerCase().includes(searchQuery);
            const typeMatch = animal.type.toLowerCase().includes(searchQuery);
            const scientificMatch = animal.scientificName && animal.scientificName.toLowerCase().includes(searchQuery);
            
            if (!nameMatch && !typeMatch && !scientificMatch) {
                return false;
            }
        }
        
        return true;
    });

    if (filteredAnimals.length === 0) {
        animalsGrid.innerHTML = `
            <div class="empty-state">
                <i class="ri-search-line"></i>
                <p>No animals found matching your criteria</p>
            </div>
        `;
        return;
    }

    filteredAnimals.forEach(key => {
        const animal = animals[key];
        const card = createAnimalCard(animal);
        animalsGrid.appendChild(card);
    });
}

function createAnimalCard(animal) {
    const timeSinceUpdate = Date.now() - animal.lastUpdate;
    const isActive = timeSinceUpdate < 10000;
    
    const card = document.createElement('div');
    card.className = 'animal-card';
    card.onclick = () => showAnimalDetail(animal);
    
    card.innerHTML = `
        <div class="animal-card-header">
            <div class="animal-icon-large">${animal.icon || '🐾'}</div>
            <div class="animal-status-indicator">
                <div class="status-dot ${isActive ? 'active' : ''}"></div>
            </div>
        </div>
        <div class="animal-card-body">
            <h3>${animal.name}</h3>
            <p class="animal-type">${animal.type}</p>
            <p class="scientific-name">${animal.scientificName || 'Unknown species'}</p>
            
            <div class="animal-details-grid">
                <div class="detail-item">
                    <span class="detail-label">Latitude</span>
                    <span class="detail-value">${animal.currentPos[0].toFixed(5)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Longitude</span>
                    <span class="detail-value">${animal.currentPos[1].toFixed(5)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Danger Zone</span>
                    <span class="detail-value">${animal.dangerRadius}m</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Warning Zone</span>
                    <span class="detail-value">${animal.warningRadius}m</span>
                </div>
            </div>
            
            <div class="animal-card-footer">
                <span class="threat-badge-large ${animal.threatLevel || 'NONE'}">${animal.threatLevel || 'SAFE'}</span>
                <button class="locate-btn-large" onclick="event.stopPropagation(); locateOnMap('${animal.id}')">
                    <i class="ri-map-pin-line"></i> View on Map
                </button>
            </div>
            
            <div class="last-seen">Last updated ${Math.floor(timeSinceUpdate / 1000)}s ago</div>
        </div>
    `;
    
    return card;
}

function showAnimalDetail(animal) {
    const modal = document.getElementById('animal-detail-modal');
    const content = document.getElementById('animal-detail-content');
    
    const timeSinceUpdate = Date.now() - animal.lastUpdate;
    const isActive = timeSinceUpdate < 10000;
    
    content.innerHTML = `
        <div style="text-align: center; margin-bottom: 24px;">
            <div style="font-size: 5rem; margin-bottom: 16px;">${animal.icon || '🐾'}</div>
            <h2 style="font-family: var(--gb); font-size: 2rem; margin-bottom: 8px;">${animal.name}</h2>
            <p style="font-size: 1.1rem; color: var(--text-light); text-transform: capitalize;">${animal.type}</p>
            <p style="font-size: 0.95rem; color: var(--text-light); font-style: italic;">${animal.scientificName || 'Unknown'}</p>
        </div>
        
        <div style="background: var(--bg-light); padding: 20px; border-radius: 12px; margin-bottom: 20px;">
            <h3 style="font-family: var(--gb); margin-bottom: 12px;">Current Status</h3>
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                <div class="status-dot ${isActive ? 'active' : ''}" style="width: 16px; height: 16px;"></div>
                <span>${isActive ? 'Active and Moving' : 'Inactive'}</span>
            </div>
            <p><strong>Threat Level:</strong> <span class="threat-badge-large ${animal.threatLevel || 'NONE'}">${animal.threatLevel || 'SAFE'}</span></p>
        </div>
        
        <div style="background: var(--bg-light); padding: 20px; border-radius: 12px; margin-bottom: 20px;">
            <h3 style="font-family: var(--gb); margin-bottom: 12px;">Location Information</h3>
            <p style="margin-bottom: 8px;"><strong>Coordinates:</strong> ${animal.currentPos[0].toFixed(6)}, ${animal.currentPos[1].toFixed(6)}</p>
            <p style="margin-bottom: 8px;"><strong>Habitat:</strong> ${animal.habitat || 'Various habitats'}</p>
            <p><strong>Last Updated:</strong> ${Math.floor(timeSinceUpdate / 1000)} seconds ago</p>
        </div>
        
        <div style="background: var(--bg-light); padding: 20px; border-radius: 12px; margin-bottom: 20px;">
            <h3 style="font-family: var(--gb); margin-bottom: 12px;">Safety Zones</h3>
            <p style="margin-bottom: 8px;"><strong>Danger Radius:</strong> ${animal.dangerRadius} meters</p>
            <p style="margin-bottom: 8px;"><strong>Warning Radius:</strong> ${animal.warningRadius} meters</p>
            <p style="font-size: 0.9rem; color: var(--text-light);">Stay outside these zones for your safety</p>
        </div>
        
        <button class="locate-btn-large" onclick="locateOnMap('${animal.id}')" style="width: 100%; justify-content: center; padding: 14px;">
            <i class="ri-map-pin-line"></i> View on Map
        </button>
    `;
    
    modal.classList.add('active');
}

function closeDetailModal() {
    document.getElementById('animal-detail-modal').classList.remove('active');
}

function locateOnMap(animalId) {
    // Store the animal ID and redirect to map
    sessionStorage.setItem('focusAnimalId', animalId);
    window.location.href = 'index.html';
}

function updateVisitorsDisplay() {
    const visitorsGrid = document.getElementById('visitors-grid');
    const visitorIds = Object.keys(connected_users);
    
    if (visitorIds.length === 0) {
        visitorsGrid.innerHTML = `
            <div class="empty-state">
                <i class="ri-user-unfollow-line"></i>
                <p>No active visitors</p>
            </div>
        `;
        return;
    }
    
    visitorsGrid.innerHTML = '';
    
    visitorIds.forEach(id => {
        const visitor = connected_users[id];
        if (visitor && visitor.username) {
            const card = document.createElement('div');
            card.className = 'visitor-card';
            
            const firstLetter = visitor.username.charAt(0).toUpperCase();
            
            card.innerHTML = `
                <div class="visitor-avatar">${firstLetter}</div>
                <div class="visitor-info">
                    <h4>${visitor.username}</h4>
                    <p class="visitor-platform">${visitor.platform || 'Unknown device'}</p>
                    <p class="visitor-location">Lat: ${visitor.lat.toFixed(5)}, Lon: ${visitor.lon.toFixed(5)}</p>
                </div>
            `;
            
            visitorsGrid.appendChild(card);
        }
    });
}

function updateVisitorCount() {
    const count = Object.keys(connected_users).length;
    document.getElementById('total-visitors-count').textContent = count;
    document.getElementById('visitor-count').textContent = count;
}

function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    document.getElementById('last-update-time').textContent = timeString;
}

function refreshAllData() {
    const refreshBtn = document.getElementById('refresh-all');
    const icon = refreshBtn.querySelector('i');
    
    icon.classList.add('spinning');
    
    updateDashboard();
    updateVisitorsDisplay();
    updateLastUpdateTime();
    
    wildlifeAlert('Dashboard data refreshed', 'info');
    
    setTimeout(() => {
        icon.classList.remove('spinning');
    }, 1000);
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (dashboardUpdateInterval) {
        clearInterval(dashboardUpdateInterval);
    }
    if (socket) {
        socket.disconnect();
    }
});
