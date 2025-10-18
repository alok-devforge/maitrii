// This file handles user marker management to ensure all users are visible on the map

// Global marker collections
let userMarkerManager = {
    markers: {},  // Store markers by user ID
    
    // Add or update a user marker
    updateMarker: function(map, userData) {
        const id = userData.id;
        const username = userData.username || id;
        const lat = userData.lat;
        const lon = userData.lon;
        
        // Create custom marker with username overlay instead of tooltip
        const markerHtml = `
            <div class="user-marker-container">
                <div class="marker-pin"></div>
                <div class="marker-username">${username}</div>
            </div>
        `;
        
        const customIcon = L.divIcon({
            html: markerHtml,
            className: 'custom-user-marker',
            iconSize: [40, 50],
            iconAnchor: [20, 50],
            popupAnchor: [0, -50]
        });
        
        // Create popup content
        const popupContent = `
            <div class="user-popup">
                <h4><i class="ri-user-3-line"></i> ${username}</h4>
                <p><strong>Platform:</strong> ${userData.platform || 'Unknown'}</p>
                <p><strong>Coordinates:</strong> ${lat.toFixed(6)}, ${lon.toFixed(6)}</p>
                <p><strong>Last Updated:</strong> ${new Date(userData.lastUpdate || Date.now()).toLocaleTimeString()}</p>
            </div>
        `;
        
        // If marker already exists, update it
        if (this.markers[id]) {
            this.markers[id].setLatLng([lat, lon]);
            this.markers[id].setPopupContent(popupContent);
            // Update the marker icon with new username
            const updatedMarkerHtml = `
                <div class="user-marker-container">
                    <div class="marker-pin"></div>
                    <div class="marker-username">${username}</div>
                </div>
            `;
            const updatedIcon = L.divIcon({
                html: updatedMarkerHtml,
                className: 'custom-user-marker',
                iconSize: [40, 50],
                iconAnchor: [20, 50],
                popupAnchor: [0, -50]
            });
            this.markers[id].setIcon(updatedIcon);
        } 
        // Otherwise create a new marker
        else {
            this.markers[id] = L.marker([lat, lon], { icon: customIcon })
                .addTo(map)
                .bindPopup(popupContent);
            
            console.log(`Added new marker for user: ${username}`);
        }
        
        return this.markers[id];
    },
    
    // Remove a marker for a disconnected user
    removeMarker: function(map, userId) {
        if (this.markers[userId]) {
            map.removeLayer(this.markers[userId]);
            delete this.markers[userId];
            console.log(`Removed marker for user: ${userId}`);
            return true;
        }
        return false;
    },
    
    // Clear all markers (except the current user)
    clearAllMarkers: function(map, exceptUserId) {
        for (let id in this.markers) {
            if (id !== exceptUserId) {
                map.removeLayer(this.markers[id]);
                delete this.markers[id];
            }
        }
        console.log('Cleared all user markers');
    },
    
    // Get all current user IDs
    getAllUserIds: function() {
        return Object.keys(this.markers);
    },
    
    // Get marker count
    getMarkerCount: function() {
        return Object.keys(this.markers).length;
    }
};