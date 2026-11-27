/**
 * HERO 3D GIS - Main Application Entrypoint
 * Specialized for Aditya Educational Institutions, Surampalem & Kakinada
 */

import { initCesiumViewer } from './cesium.js';
import { 
  loadActiveBuildings, 
  loadActiveRoads, 
  loadActiveAmenities,
  loadActiveWater,
  setActiveAOI, 
  getActiveAOI 
} from './services/osmService.js';
import { 
  createBuildingsLayer, 
  setBuildingsVisibility, 
  toggleBuildingExtrusion, 
  toggleBuildingOutlines, 
  clearBuildingSelection 
} from './layers/buildingsLayer.js';
import { createRoadsLayer, setRoadsVisibility } from './layers/roadsLayer.js';
import { createAmenitiesLayer, setAmenitiesVisibility } from './layers/amenitiesLayer.js';
import { createWaterLayer, setWaterVisibility } from './layers/waterLayer.js';
import { 
  createDisasterReadinessLayers, 
  setEmergencyPostsVisibility, 
  setMeshNetworkVisibility 
} from './layers/disasterLayers.js';
import { switchImageryProvider, setImageryVisibility } from './layers/imageryLayer.js';
import { setTerrainVisibility } from './layers/terrainLayer.js';

import { initLayerPanel } from './components/layerPanel.js';
import { initBuildingPanel, showSelectedBuilding, updateAOIStats } from './components/buildingPanel.js';
import { initParcelContextPanel, updateParcelContext } from './components/parcelContextPanel.js';
import { initSearchPanel } from './components/searchPanel.js';
import { initMapControls } from './components/mapControls.js';

import { 
  flyToCampusView, 
  flyToCityView, 
  flyToGlobeView, 
  flyToTarget, 
  toggleOrbit, 
  toggle2D3D, 
  tiltView, 
  zoomIn, 
  zoomOut 
} from './utils/cameraUtils.js';
import { formatCoordinate, formatAltitude } from './utils/geoUtils.js';
import { MAP_CONFIG } from './config/mapConfig.js';

let viewer = null;

// DOM Elements
const cursorLatEl = document.getElementById('cursor-lat');
const cursorLonEl = document.getElementById('cursor-lon');
const cameraAltEl = document.getElementById('camera-alt');
const bottomBuildingBadge = document.getElementById('bottom-building-badge');
const bottomCampusLabel = document.getElementById('bottom-campus-label');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingText = document.getElementById('loading-text');
const loadingSub = document.getElementById('loading-sub');

function updateCursorHUD(coords) {
  if (cursorLatEl) cursorLatEl.textContent = formatCoordinate(coords.latitude, true);
  if (cursorLonEl) cursorLonEl.textContent = formatCoordinate(coords.longitude, false);
  if (cameraAltEl) cameraAltEl.textContent = formatAltitude(coords.cameraAltitude);
}

async function loadLayersForAOI(aoiKey) {
  setActiveAOI(aoiKey);
  const aoiConfig = MAP_CONFIG.aoi[aoiKey] || MAP_CONFIG.aoi.aditya;

  const [buildingGeojson, roadGeojson, amenityGeojson, waterGeojson] = await Promise.all([
    loadActiveBuildings((prog) => {
      if (loadingSub) loadingSub.textContent = prog.message;
    }),
    loadActiveRoads(),
    loadActiveAmenities(),
    loadActiveWater()
  ]);

  // 1. Create 3D Building Layer
  const buildingsResult = await createBuildingsLayer(viewer, buildingGeojson, (selectedBuilding) => {
    showSelectedBuilding(selectedBuilding);
    updateParcelContext(selectedBuilding);
  });

  // 2. Create Roads & Corridors
  await createRoadsLayer(viewer, roadGeojson);

  // 3. Create Campus Amenities (Green spaces & sports courts)
  await createAmenitiesLayer(viewer, amenityGeojson);

  // 4. Create Water Bodies if available
  if (waterGeojson && waterGeojson.features && waterGeojson.features.length > 0) {
    await createWaterLayer(viewer, waterGeojson);
  }

  // Update UI Stats
  const count = buildingsResult.count;
  const roadCount = roadGeojson.features ? roadGeojson.features.length : 0;
  updateAOIStats(count, roadCount, aoiConfig.name);

  if (bottomBuildingBadge) {
    bottomBuildingBadge.textContent = aoiKey === 'aditya' 
      ? `${count} 3D Bhavans & Blocks` 
      : `${count.toLocaleString()} 3D Buildings`;
  }
  if (bottomCampusLabel) {
    bottomCampusLabel.textContent = aoiKey === 'aditya' ? 'Aditya Surampalem' : 'Kakinada City';
  }
}

async function startApplication() {
  try {
    if (loadingText) loadingText.textContent = 'Initializing 3D Campus Engine...';
    if (loadingSub) loadingSub.textContent = 'Setting up Cesium WebGL viewport & atmospheric lighting...';

    // 1. Initialize Cesium Globe
    viewer = await initCesiumViewer('cesium-container', updateCursorHUD);

    // 2. Initialize Right HUD: Area of Interest & 2D Parcel Context
    const rightPanelContainer = document.getElementById('right-panel-container');
    const bottomRightContainer = document.getElementById('bottom-right-container');

    initBuildingPanel(rightPanelContainer, () => {
      clearBuildingSelection();
      updateParcelContext(null);
    });

    initParcelContextPanel(bottomRightContainer);

    // 3. Load Aditya Surampalem 3D College Campus Datasets
    if (loadingText) loadingText.textContent = 'Loading Aditya Surampalem Digital Twin...';
    if (loadingSub) loadingSub.textContent = 'Extruding Cotton Bhavan, Newton Bhavan, Ramanujan Bhavan & Hostels in 3D...';

    await loadLayersForAOI('aditya');

    // 4. Create Disaster Management Foundation Layers
    await createDisasterReadinessLayers(viewer);

    // 5. Initialize Left Layer Management Panel
    const leftPanelContainer = document.getElementById('left-panel-container');
    initLayerPanel(leftPanelContainer, {
      onSwitchAOI: async (aoiKey) => {
        clearBuildingSelection();
        updateParcelContext(null);
        await loadLayersForAOI(aoiKey);
        if (aoiKey === 'aditya') {
          flyToCampusView(viewer);
        } else {
          flyToCityView(viewer);
        }
      },
      onToggleBuildings: (show) => setBuildingsVisibility(show),
      onToggleExtrusion: (extruded) => toggleBuildingExtrusion(extruded),
      onToggleOutlines: (outlines) => toggleBuildingOutlines(outlines),
      onToggleRoads: (show) => setRoadsVisibility(show),
      onToggleAmenities: (show) => setAmenitiesVisibility(show),
      onToggleImagery: (show) => setImageryVisibility(show),
      onSwitchImagery: (type) => switchImageryProvider(viewer, type),
      onToggleEmergency: (show) => setEmergencyPostsVisibility(show),
      onToggleMesh: (show) => setMeshNetworkVisibility(show)
    });

    // 6. Initialize Top Search Bar
    const searchContainer = document.getElementById('search-container');
    initSearchPanel(searchContainer, (target) => {
      flyToTarget(viewer, target.longitude, target.latitude, 450);
    });

    // 7. Initialize Bottom Floating Map Controls
    const controlsContainer = document.getElementById('floating-controls-container');
    initMapControls(controlsContainer, {
      onToggleOrbit: (active, cb) => toggleOrbit(viewer, cb),
      onResetView: () => flyToCampusView(viewer),
      onGlobeView: () => flyToGlobeView(viewer),
      onCampusView: () => flyToCampusView(viewer),
      onToggle2D: (is2D) => toggle2D3D(viewer, is2D),
      onTilt: () => tiltView(viewer),
      onZoomIn: () => zoomIn(viewer),
      onZoomOut: () => zoomOut(viewer)
    });

    // 8. Fullscreen toggle button
    document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => console.warn(err));
      } else {
        document.exitFullscreen().catch(err => console.warn(err));
      }
    });

    // Check URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('view') === 'globe') {
      flyToGlobeView(viewer, 0);
    } else if (urlParams.get('view') === 'kakinada') {
      await loadLayersForAOI('kakinada');
      flyToCityView(viewer, 0);
    }

    // Smoothly fade out loading overlay
    setTimeout(() => {
      if (loadingOverlay) {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => {
          loadingOverlay.style.display = 'none';
        }, 400);
      }
    }, 400);

    console.log("HERO 3D GIS - Aditya Surampalem Campus initialized successfully.");
  } catch (err) {
    console.error("Initialization error:", err);
    if (loadingText) loadingText.textContent = "Error initializing 3D Campus GIS";
    if (loadingSub) loadingSub.textContent = err.message || "Please reload.";
  }
}

// Start application on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApplication);
} else {
  startApplication();
}
