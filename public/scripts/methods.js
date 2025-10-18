let joinToast = (msg) => {
  Toastify({
      text: msg,
      duration: 3000,
      className: 'join-toast',
      // destination: "https://github.com/apvarun/toastify-js",
      newWindow: true,
      close: true,
      gravity: "top", // `top` or `bottom`
      position: "center", // `left`, `center` or `right`
      stopOnFocus: true, // Prevents dismissing of toast on hover
      style: {
        background: "linear-gradient(to right, #00b09b, #96c93d)",
      },
      onClick: function(){} // Callback after click
    }).showToast();
}

let leftToast = (msg) => {
Toastify({
    text: msg,
    duration: 3000,
    className: 'left-toast',
    // destination: "https://github.com/apvarun/toastify-js",
    newWindow: true,
    close: true,
    gravity: "top", // `top` or `bottom`
    position: "center", // `left`, `center` or `right`
    stopOnFocus: true, // Prevents dismissing of toast on hover
    style: {
      background: "linear-gradient(to right, #ee0979, #ff6a00)",
    },
    onClick: function(){} // Callback after click
  }).showToast();
}

// Wildlife alert toasts
let wildlifeAlert = (msg, type = 'warning') => {
  let bgColor;
  switch(type) {
    case 'danger':
      bgColor = "linear-gradient(to right, #ff4444, #cc0000)";
      break;
    case 'warning':
      bgColor = "linear-gradient(to right, #ffaa00, #ff6600)";
      break;
    case 'info':
      bgColor = "linear-gradient(to right, #0099ff, #0066cc)";
      break;
    default:
      bgColor = "linear-gradient(to right, #ffaa00, #ff6600)";
  }

  Toastify({
    text: msg,
    duration: 5000,
    className: `wildlife-${type}-toast`,
    newWindow: true,
    close: true,
    gravity: "top",
    position: "center",
    stopOnFocus: true,
    style: {
      background: bgColor,
      fontSize: "14px",
      fontWeight: "bold"
    },
    onClick: function(){}
  }).showToast();
}

let calculateDistance = (lat1, lon1, lat2, lon2) => {
const R = 6371; // Radius of the Earth in kilometers

// Convert latitude and longitude from degrees to radians
const radLat1 = (lat1 * Math.PI) / 180;
const radLon1 = (lon1 * Math.PI) / 180;
const radLat2 = (lat2 * Math.PI) / 180;
const radLon2 = (lon2 * Math.PI) / 180;

// Calculate the differences between the coordinates
const deltaLat = radLat2 - radLat1;
const deltaLon = radLon2 - radLon1;

// Haversine formula
const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(deltaLon / 2) ** 2;

const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

// Calculate the distance
const distance = R * c;

return distance*1000;
}

// Animal simulation functions
function moveAnimal(animal) {
    const now = Date.now();
    const timeDelta = (now - animal.lastUpdate) / 1000; // seconds
    
    // Target coordinates for certain animals to move toward
    const targetCoords = [22.560360, 88.490058];
    
    // Animals that should move toward the target (predators and curious animals)
    const huntingAnimals = ['tiger', 'leopard', 'slothBear', 'rhesusMonkey', 'wildBoar'];
    
    let newLat, newLon;
    
    if (huntingAnimals.includes(animal.type)) {
        // Calculate direction toward target coordinates
        const targetDirection = Math.atan2(
            targetCoords[1] - animal.currentPos[1], 
            targetCoords[0] - animal.currentPos[0]
        );
        
        // Calculate distance to target
        const distanceToTarget = calculateDistance(
            animal.currentPos[0], animal.currentPos[1],
            targetCoords[0], targetCoords[1]
        );
        
        // If close to target (within 100m), move more randomly
        if (distanceToTarget < 100) {
            // Add some randomness when near target
            animal.direction = targetDirection + (Math.random() - 0.5) * Math.PI / 3;
        } else {
            // Move toward target with some randomness
            const randomFactor = (Math.random() - 0.5) * Math.PI / 6; // ±30 degrees
            animal.direction = targetDirection + randomFactor;
        }
        
        console.log(`${animal.name} (${animal.type}) moving toward target. Distance: ${distanceToTarget.toFixed(1)}m`);
    } else {
        // Normal random movement for peaceful animals
        if (Math.random() < 0.1) {
            animal.direction += (Math.random() - 0.5) * Math.PI / 2;
        }
    }
    
    // Calculate new position
    const deltaLat = Math.cos(animal.direction) * animal.speed * timeDelta;
    const deltaLon = Math.sin(animal.direction) * animal.speed * timeDelta;
    
    newLat = animal.currentPos[0] + deltaLat;
    newLon = animal.currentPos[1] + deltaLon;
    
    // Check if new position is within territory
    if (!isPointInPolygon([newLat, newLon], animal.territory)) {
        // For hunting animals, expand territory toward target if needed
        if (huntingAnimals.includes(animal.type)) {
            // Allow movement outside territory if moving toward target
            const distanceToTarget = calculateDistance(newLat, newLon, targetCoords[0], targetCoords[1]);
            const currentDistanceToTarget = calculateDistance(
                animal.currentPos[0], animal.currentPos[1], 
                targetCoords[0], targetCoords[1]
            );
            
            // Allow movement if it gets closer to target
            if (distanceToTarget < currentDistanceToTarget) {
                // Update position even if outside territory
                animal.currentPos = [newLat, newLon];
                animal.lastUpdate = now;
                return animal;
            }
        }
        
        // Bounce back towards territory center for normal behavior
        const centerLat = animal.territory.reduce((sum, point) => sum + point[0], 0) / animal.territory.length;
        const centerLon = animal.territory.reduce((sum, point) => sum + point[1], 0) / animal.territory.length;
        
        animal.direction = Math.atan2(centerLon - animal.currentPos[1], centerLat - animal.currentPos[0]);
        
        newLat = animal.currentPos[0] + Math.cos(animal.direction) * animal.speed * timeDelta;
        newLon = animal.currentPos[1] + Math.sin(animal.direction) * animal.speed * timeDelta;
    }
    
    animal.currentPos = [newLat, newLon];
    animal.lastUpdate = now;
    
    return animal;
}

function isPointInPolygon(point, polygon) {
    let x = point[0], y = point[1];
    let inside = false;
    
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        let xi = polygon[i][0], yi = polygon[i][1];
        let xj = polygon[j][0], yj = polygon[j][1];
        
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
            inside = !inside;
        }
    }
    
    return inside;
}

function checkAnimalProximity(userLat, userLon, animal) {
    const distance = calculateDistance(userLat, userLon, animal.currentPos[0], animal.currentPos[1]);
    
    // Debug logging
    console.log(`Checking ${animal.name}: User(${userLat.toFixed(6)}, ${userLon.toFixed(6)}) vs Animal(${animal.currentPos[0].toFixed(6)}, ${animal.currentPos[1].toFixed(6)}) = ${distance.toFixed(1)}m`);
    
    if (distance <= animal.dangerRadius) {
        console.log(`🚨 DANGER ALERT: ${animal.name} is ${distance.toFixed(1)}m away!`);
        return {
            level: 'danger',
            distance: distance,
            message: `🚨 DANGER! ${animal.name} the ${animal.type} is only ${distance.toFixed(1)}m away! Move to safety immediately!`
        };
    } else if (distance <= animal.warningRadius) {
        console.log(`⚠️ WARNING: ${animal.name} is ${distance.toFixed(1)}m away`);
        return {
            level: 'warning',
            distance: distance,
            message: `⚠️ WARNING: ${animal.name} the ${animal.type} is ${distance.toFixed(1)}m away. Please maintain safe distance.`
        };
    }
    
    return null;
}

function getAnimalIcon(animalType) {
    const icons = {
        tiger: '🐅',
        elephant: '🐘',
        leopard: '🐆',
        lion: '🦁',
        bear: '🐻',
        wolf: '🐺',
        deer: '🦌',
        rhino: '🦏'
    };
    return icons[animalType] || '🐾';
}

function getLocationByLatLon(latitude, longitude) {
// Nominatim endpoint for reverse geocoding
const nominatimEndpoint = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;

// Make the GET request to Nominatim API using fetch
return fetch(nominatimEndpoint)
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
    })
    .then(result => {
        // console.log(result)
        const address = result.display_name;
        return address;
    })
    .catch(error => {
        console.error("Error during reverse geocoding:", error);
        return null;
    });
}

// Make addAnimalMode globally accessible
window.addAnimalMode = false;
let tempAnimalMarker = null;

let mapClick = (e) => {
  console.log('Map clicked at:', e.latlng)
  
  if (window.safePathMode) {
    console.log('Safe path mode is active, setting destination');
    window.selectedDestination = [e.latlng.lat, e.latlng.lng];
    
    const mapObj = window.map || (typeof map !== 'undefined' ? map : null);
    
    // Remove old destination marker
    if (window.destinationMarker && mapObj) {
      mapObj.removeLayer(window.destinationMarker);
    }
    
    // Remove old path line
    if (window.safePathLine && mapObj) {
      mapObj.removeLayer(window.safePathLine);
    }
    
    // Add destination marker
    if (mapObj) {
      window.destinationMarker = L.marker([e.latlng.lat, e.latlng.lng], {
        icon: L.divIcon({
          html: '<div class="destination-marker">🎯</div>',
          className: 'custom-destination-icon',
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        })
      }).addTo(mapObj);
    }
    
    // Update modal
    const destLocationElem = document.getElementById('destination-location');
    destLocationElem.textContent = `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
    destLocationElem.style.color = '#4caf50';
    destLocationElem.style.fontWeight = 'bold';
    
    // Clear any existing update interval
    if (window.safePathUpdateInterval) {
      clearInterval(window.safePathUpdateInterval);
    }
    
    // Calculate and draw initial path
    if (window.present_destination && window.present_destination.length >= 2) {
      console.log('Setting up real-time path updates');
      
      // Initial path calculation and drawing
      window.updateSafePathOnMap();
      
      // Zoom to fit the entire path
      setTimeout(() => {
        if (window.safePathLine && mapObj) {
          mapObj.fitBounds(window.safePathLine.getBounds(), { padding: [60, 60] });
        }
      }, 100);
      
      wildlifeAlert('🛡️ Real-time safe path activated! Path updates every 2 seconds as animals move.', 'success');
      
      // Set up real-time updates every 2 seconds
      window.safePathUpdateInterval = setInterval(() => {
        window.updateSafePathOnMap();
      }, 2000);
      
      console.log('Real-time path updates started');
    } else {
      console.error('present_destination not available:', window.present_destination);
    }
  } else if (window.addAnimalMode) {
    console.log('Add animal mode is active, showing modal');
    // Show the add animal modal with coordinates
    showAddAnimalModal(e.latlng.lat, e.latlng.lng);
  }
}

function showAddAnimalModal(lat, lon) {
  const modal = document.getElementById('add-animal-modal');
  const latInput = document.getElementById('animal-lat');
  const lonInput = document.getElementById('animal-lon');
  const coordsDisplay = document.getElementById('display-coordinates');
  
  if (modal && latInput && lonInput && coordsDisplay) {
    latInput.value = lat;
    lonInput.value = lon;
    coordsDisplay.textContent = `Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}`;
    modal.classList.add('active');
    
    // Add temporary marker on map
    if (typeof map !== 'undefined' && typeof L !== 'undefined') {
      if (tempAnimalMarker) {
        map.removeLayer(tempAnimalMarker);
      }
      tempAnimalMarker = L.marker([lat, lon], {
        icon: L.divIcon({
          html: '<div class="temp-animal-marker">📍</div>',
          className: 'custom-temp-icon',
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        })
      }).addTo(map);
    }
  }
}

function closeAddAnimalModal() {
  const modal = document.getElementById('add-animal-modal');
  if (modal) {
    modal.classList.remove('active');
  }
  
  // Remove temporary marker
  if (tempAnimalMarker && typeof map !== 'undefined') {
    map.removeLayer(tempAnimalMarker);
    tempAnimalMarker = null;
  }
  
  // Reset form
  const form = document.getElementById('add-animal-form');
  if (form) {
    form.reset();
  }
}

function getAnimalIconByType(type) {
  const icons = {
    tiger: '🐅',
    elephant: '🐘',
    leopard: '🐆',
    lion: '🦁',
    slothBear: '🐻',
    wildBoar: '🐗',
    muggerCrocodile: '🐊',
    rhesusMonkey: '🐒',
    spottedDeer: '🦌',
    peacock: '🦚',
    rhinoHornbill: '🦜',
    wolf: '🐺',
    rhino: '🦏',
    bear: '🐻',
    deer: '🦌'
  };
  return icons[type] || '🐾';
}

// Safe Path Navigation - Make variables global
window.safePathMode = false;
window.destinationMarker = null;
window.safePathLine = null;
window.selectedDestination = null;
window.safePathUpdateInterval = null;
window.startLocationMarker = null;

// Alias for easier access
let destinationMarker = window.destinationMarker;
let safePathLine = window.safePathLine;
let selectedDestination = window.selectedDestination;

// Function to draw/update the safe path on map
window.updateSafePathOnMap = function() {
  if (!window.safePathMode || !window.selectedDestination || !window.present_destination) {
    return;
  }
  
  const mapObj = window.map || (typeof map !== 'undefined' ? map : null);
  if (!mapObj) return;
  
  console.log('Updating safe path in real-time...');
  
  // Calculate new path with current animal positions
  const pathData = window.calculateSafestPath(window.present_destination, window.selectedDestination);
  
  if (pathData) {
    // Remove old path line
    if (window.safePathLine) {
      mapObj.removeLayer(window.safePathLine);
    }
    
    // Remove old start marker
    if (window.startLocationMarker) {
      mapObj.removeLayer(window.startLocationMarker);
    }
    
    // Draw new path with animation
    window.safePathLine = L.polyline(pathData.waypoints, {
      color: pathData.safetyColor,
      weight: 6,
      opacity: 0.9,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round',
      className: 'safe-path-animated'
    }).addTo(mapObj);
    
    // Add start marker
    window.startLocationMarker = L.circleMarker(window.present_destination, {
      radius: 8,
      fillColor: '#2196F3',
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.8
    }).addTo(mapObj).bindPopup('📍 Your Location (Start)');
    
    // Update modal UI
    const distanceElem = document.getElementById('path-distance');
    if (distanceElem) {
      distanceElem.textContent = `${pathData.totalDistance.toFixed(0)}m`;
      distanceElem.closest('.info-row').style.display = 'flex';
    }
    
    const safetyElem = document.getElementById('safety-level');
    if (safetyElem) {
      safetyElem.innerHTML = 
        `<span style="color: ${pathData.safetyColor}; font-weight: bold;">${pathData.safetyLevel}</span>`;
      safetyElem.closest('.info-row').style.display = 'flex';
    }
    
    const threatsElem = document.getElementById('nearby-threats');
    if (threatsElem) {
      if (pathData.threatsNearPath.length > 0) {
        const threatList = pathData.threatsNearPath.map(t => 
          `⚠️ ${t.name} (${t.type}) - ${t.threatLevel}`
        ).join('<br>');
        threatsElem.innerHTML = threatList;
      } else {
        threatsElem.innerHTML = '<span style="color: #4caf50;">✓ None detected</span>';
      }
      threatsElem.closest('.info-row').style.display = 'flex';
    }
  }
};

window.calculateSafestPath = function(start, end) {
  console.log('calculateSafestPath called with start:', start, 'end:', end);
  if (!start || !end) {
    console.error('Start or end is null/undefined');
    return null;
  }
  
  // Get all dangerous animals with enhanced data
  const dangerousAnimals = [];
  for (let key in animals) {
    const animal = animals[key];
    if (animal.threatLevel === 'HIGH' || animal.threatLevel === 'MEDIUM') {
      dangerousAnimals.push({
        pos: animal.currentPos,
        radius: animal.dangerRadius || 100,  // Danger radius
        warningRadius: animal.warningRadius || 200,  // Warning radius
        avoidRadius: (animal.dangerRadius || 100) + 80,  // Safe avoidance distance
        name: animal.name,
        type: animal.type,
        threatLevel: animal.threatLevel
      });
    }
  }
  
  console.log(`Found ${dangerousAnimals.length} dangerous animals to avoid`);
  dangerousAnimals.forEach(a => {
    console.log(`- ${a.name} at [${a.pos[0].toFixed(5)}, ${a.pos[1].toFixed(5)}] with ${a.avoidRadius}m avoidance radius`);
  });
  
  // Advanced pathfinding with smoothing and optimization
  const waypoints = [start];
  let current = start;
  const target = end;
  const maxWaypoints = 100;
  let stuckCounter = 0;
  
  for (let i = 0; i < maxWaypoints; i++) {
    // Calculate direct distance to target in meters
    const directDist = calculateDistance(current[0], current[1], target[0], target[1]);
    
    // If very close to target (within 20m), add it as final waypoint
    if (directDist < 20) {
      if (waypoints[waypoints.length - 1] !== target) {
        waypoints.push(target);
      }
      console.log('Reached target, path complete with', waypoints.length, 'waypoints');
      break;
    }
    
    // Check if we can go directly to target without hitting animals
    const canGoDirectly = checkPathClear(current, target, dangerousAnimals);
    if (canGoDirectly) {
      console.log('Direct path is clear, going straight to target');
      waypoints.push(target);
      break;
    }
    
    // Calculate next waypoint avoiding animals
    const nextPoint = findNextSafePoint(current, target, dangerousAnimals, directDist);
    
    // Check if stuck (not making progress)
    if (nextPoint && waypoints.length > 1) {
      const lastPoint = waypoints[waypoints.length - 1];
      const progress = calculateDistance(nextPoint[0], nextPoint[1], target[0], target[1]);
      const lastProgress = calculateDistance(lastPoint[0], lastPoint[1], target[0], target[1]);
      
      if (progress >= lastProgress - 5) {
        stuckCounter++;
      } else {
        stuckCounter = 0;
      }
    }
    
    if (!nextPoint || stuckCounter > 3) {
      // Force direct path if stuck
      console.log('Stuck or no path found, forcing direct route');
      waypoints.push(target);
      break;
    }
    
    waypoints.push(nextPoint);
    current = nextPoint;
  }
  
  // Ensure destination is always the last waypoint
  if (waypoints[waypoints.length - 1] !== target) {
    waypoints.push(target);
  }
  
  // Smooth the path by removing unnecessary waypoints
  const smoothedWaypoints = smoothPath(waypoints, dangerousAnimals);
  
  console.log(`Path: ${waypoints.length} raw waypoints → ${smoothedWaypoints.length} smoothed waypoints`);
  
  // Calculate safety metrics using smoothed path
  let totalDistance = 0;
  let minDistanceToAnimal = Infinity;
  const threatsNearPath = [];
  
  for (let i = 0; i < smoothedWaypoints.length - 1; i++) {
    totalDistance += calculateDistance(smoothedWaypoints[i][0], smoothedWaypoints[i][1], smoothedWaypoints[i + 1][0], smoothedWaypoints[i + 1][1]);
  }
  
  // Check threats near each waypoint
  smoothedWaypoints.forEach(point => {
    dangerousAnimals.forEach(animal => {
      const dist = calculateDistance(point[0], point[1], animal.pos[0], animal.pos[1]);
      if (dist < minDistanceToAnimal) {
        minDistanceToAnimal = dist;
      }
      if (dist < animal.warningRadius && !threatsNearPath.find(t => t.name === animal.name)) {
        threatsNearPath.push(animal);
      }
    });
  });
  
  // Calculate safety level
  let safetyLevel = 'SAFE';
  let safetyColor = '#4caf50';
  
  if (minDistanceToAnimal < 50) {
    safetyLevel = 'DANGEROUS';
    safetyColor = '#f44336';
  } else if (minDistanceToAnimal < 100) {
    safetyLevel = 'CAUTION';
    safetyColor = '#ff9800';
  } else if (minDistanceToAnimal < 150) {
    safetyLevel = 'MODERATE';
    safetyColor = '#ffc107';
  }
  
  return {
    waypoints: smoothedWaypoints,
    totalDistance,
    minDistanceToAnimal,
    safetyLevel,
    safetyColor,
    threatsNearPath
  };
}

// Check if path between two points is clear of animals
function checkPathClear(from, to, animals) {
  const steps = 10;
  const latStep = (to[0] - from[0]) / steps;
  const lonStep = (to[1] - from[1]) / steps;
  
  for (let i = 0; i <= steps; i++) {
    const checkLat = from[0] + latStep * i;
    const checkLon = from[1] + lonStep * i;
    
    for (let animal of animals) {
      const dist = calculateDistance(checkLat, checkLon, animal.pos[0], animal.pos[1]);
      if (dist < animal.avoidRadius) {
        return false;
      }
    }
  }
  return true;
}

// Smooth path by removing unnecessary waypoints
function smoothPath(waypoints, animals) {
  if (waypoints.length <= 2) return waypoints;
  
  const smoothed = [waypoints[0]];
  let current = 0;
  
  while (current < waypoints.length - 1) {
    let farthest = current + 1;
    
    // Try to skip as many waypoints as possible
    for (let i = waypoints.length - 1; i > current + 1; i--) {
      if (checkPathClear(waypoints[current], waypoints[i], animals)) {
        farthest = i;
        break;
      }
    }
    
    smoothed.push(waypoints[farthest]);
    current = farthest;
  }
  
  return smoothed;
}

function findNextSafePoint(current, target, animals, distToTarget) {
  // Calculate direction to target
  const dirLat = target[0] - current[0];
  const dirLon = target[1] - current[1];
  const distance = Math.sqrt(dirLat * dirLat + dirLon * dirLon);
  
  if (distance === 0) return target;
  
  // Normalize direction
  const normLat = dirLat / distance;
  const normLon = dirLon / distance;
  
  // Find closest animal and its distance
  let closestAnimalDist = Infinity;
  let closestAnimal = null;
  for (let animal of animals) {
    const dist = calculateDistance(current[0], current[1], animal.pos[0], animal.pos[1]);
    if (dist < closestAnimalDist) {
      closestAnimalDist = dist;
      closestAnimal = animal;
    }
  }
  
  // Adaptive step size based on context
  let stepSize;
  if (closestAnimalDist < 150) {
    stepSize = 0.0003;  // 30m - small steps near animals
  } else if (distToTarget < 200) {
    stepSize = 0.0004;  // 40m - medium steps when close to target
  } else {
    stepSize = 0.0008;  // 80m - large steps when path is clear
  }
  
  // Try multiple directions to find safest path
  const candidatePoints = [];
  
  // 1. Direct path to target (highest priority)
  candidatePoints.push({
    lat: current[0] + normLat * stepSize,
    lon: current[1] + normLon * stepSize,
    angle: 0,
    priority: 10
  });
  
  // 2-13. Try multiple angles - smaller deviations preferred
  const angles = [
    {deg: 15, priority: 9},
    {deg: -15, priority: 9},
    {deg: 30, priority: 7},
    {deg: -30, priority: 7},
    {deg: 45, priority: 5},
    {deg: -45, priority: 5},
    {deg: 60, priority: 3},
    {deg: -60, priority: 3},
    {deg: 90, priority: 2},
    {deg: -90, priority: 2},
    {deg: 120, priority: 1},
    {deg: -120, priority: 1}
  ];
  
  for (let angleObj of angles) {
    const rad = (angleObj.deg * Math.PI) / 180;
    const rotatedLat = normLat * Math.cos(rad) - normLon * Math.sin(rad);
    const rotatedLon = normLat * Math.sin(rad) + normLon * Math.cos(rad);
    
    candidatePoints.push({
      lat: current[0] + rotatedLat * stepSize,
      lon: current[1] + rotatedLon * stepSize,
      angle: angleObj.deg,
      priority: angleObj.priority
    });
  }
  
  // Evaluate each candidate point
  let bestPoint = null;
  let bestScore = -Infinity;
  
  for (let candidate of candidatePoints) {
    let isSafe = true;
    let minDistToAnimal = Infinity;
    
    // Check distance to all animals
    for (let animal of animals) {
      const dist = calculateDistance(candidate.lat, candidate.lon, animal.pos[0], animal.pos[1]);
      
      if (dist < minDistToAnimal) {
        minDistToAnimal = dist;
      }
      
      // Point is unsafe if within avoidance radius
      if (dist < animal.avoidRadius) {
        isSafe = false;
        break;
      }
    }
    
    if (isSafe) {
      // Calculate score with multiple factors
      const distToTarget = calculateDistance(candidate.lat, candidate.lon, target[0], target[1]);
      
      // Score components:
      // 1. Prioritize staying on course (angle priority)
      // 2. Prefer getting closer to target
      // 3. Maintain safe distance from animals
      const angleBonus = candidate.priority * 100;  // Heavy weight for staying on course
      const progressBonus = (distToTarget < distToTarget * 0.95) ? 200 : 0;  // Reward progress
      const safetyBonus = Math.min(minDistToAnimal * 1.5, 300);  // Cap safety bonus
      const targetPenalty = distToTarget * 2;  // Penalize deviation
      
      const score = angleBonus + progressBonus + safetyBonus - targetPenalty;
      
      if (score > bestScore) {
        bestScore = score;
        bestPoint = candidate;
      }
    }
  }
  
  // If no safe point found, try to move away from closest animal
  if (!bestPoint && closestAnimal) {
    console.log('No safe direct path, moving away from', closestAnimal.name);
    
    // Calculate direction away from closest animal
    const awayLat = current[0] - closestAnimal.pos[0];
    const awayLon = current[1] - closestAnimal.pos[1];
    const awayDist = Math.sqrt(awayLat * awayLat + awayLon * awayLon);
    
    if (awayDist > 0) {
      // Blend moving away from animal with moving toward target
      const blendLat = (awayLat / awayDist) * 0.7 + normLat * 0.3;
      const blendLon = (awayLon / awayDist) * 0.7 + normLon * 0.3;
      const blendDist = Math.sqrt(blendLat * blendLat + blendLon * blendLon);
      
      return [
        current[0] + (blendLat / blendDist) * stepSize,
        current[1] + (blendLon / blendDist) * stepSize
      ];
    }
  }
  
  // Return best safe point or direct path if nothing found
  return bestPoint ? [bestPoint.lat, bestPoint.lon] : [current[0] + normLat * stepSize, current[1] + normLon * stepSize];
}

window.showSafePathModal = function() {
  console.log('showSafePathModal called');
  const modal = document.getElementById('safe-path-modal');
  if (modal) {
    modal.classList.add('active');
    
    // Update current location
    if (window.present_destination && window.present_destination.length >= 2) {
      document.getElementById('current-location').textContent = 
        `${window.present_destination[0].toFixed(5)}, ${window.present_destination[1].toFixed(5)}`;
      document.getElementById('current-location').style.color = '#4caf50';
      document.getElementById('current-location').style.fontWeight = 'bold';
    } else {
      document.getElementById('current-location').textContent = 'Detecting location...';
    }
    
    // Reset destination display
    document.getElementById('destination-location').textContent = '👆 Click on map to select';
    document.getElementById('destination-location').style.color = '#ff9800';
    document.getElementById('destination-location').style.fontWeight = 'normal';
    
    // Reset and hide additional path info
    const distanceElem = document.getElementById('path-distance');
    const safetyElem = document.getElementById('safety-level');
    const threatsElem = document.getElementById('nearby-threats');
    
    if (distanceElem) distanceElem.closest('.info-row').style.display = 'none';
    if (safetyElem) safetyElem.closest('.info-row').style.display = 'none';
    if (threatsElem) threatsElem.closest('.info-row').style.display = 'none';
    
    // Add pulsing animation to map
    const mapObj = window.map || map;
    if (mapObj) {
      const mapContainer = mapObj.getContainer();
      mapContainer.classList.add('map-clickable');
    }
  } else {
    console.error('Safe path modal not found');
  }
}

window.closeSafePathModal = function() {
  console.log('closeSafePathModal called');
  const modal = document.getElementById('safe-path-modal');
  if (modal) {
    modal.classList.remove('active');
  }
  
  window.safePathMode = false;
  
  // Stop real-time updates
  if (window.safePathUpdateInterval) {
    clearInterval(window.safePathUpdateInterval);
    window.safePathUpdateInterval = null;
    console.log('Real-time path updates stopped');
  }
  
  const mapObj = window.map || (typeof map !== 'undefined' ? map : null);
  
  // Remove destination marker
  if (window.destinationMarker && mapObj) {
    mapObj.removeLayer(window.destinationMarker);
    window.destinationMarker = null;
  }
  
  // Remove start marker
  if (window.startLocationMarker && mapObj) {
    mapObj.removeLayer(window.startLocationMarker);
    window.startLocationMarker = null;
  }
  
  // Remove path line
  if (window.safePathLine && mapObj) {
    mapObj.removeLayer(window.safePathLine);
    window.safePathLine = null;
  }
  
  window.selectedDestination = null;
  
  if (mapObj) {
    mapObj.getContainer().style.cursor = '';
    mapObj.getContainer().classList.remove('map-clickable');
  }
}