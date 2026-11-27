/**
 * HERO 3D GIS - Application Entrypoint
 * Center: Kakinada, Andhra Pradesh, India
 */

import { initCesiumViewer } from './cesium.js';
import { MAP_CONFIG } from './config/mapConfig.js';
import { 
  loadKakinadaBuildings, 
  loadKakinadaRoads, 
  loadKakinadaWater 
} from './services/osmService.js';
import { 
  createBuildingsLayer, 
  setBuildingsVisibility, 
  toggleBuildingExtrusion, 
  toggleBuildingOutlines, 
  clearBuildingSelection 
} from './layers/buildingsLayer.js';
import { 
  createRoadsLayer, 
  setRoadsVisibility 
} from './layers/roadsLayer.js';
import { 
  createWaterLayer, 
  setWaterVisibility 
} from './layers/waterLayer.js';
import { 
  createDisasterReadinessLayers, 
  setFloodLayerVisibility, 
  setEmergencyPostsVisibility, 
  setMeshNetworkVisibility 
} from './layers/disasterLayers.js';
import { 
  setImageryVisibility, 
  switchImageryProvider 
} from './layers/imageryLayer.js';
import { 
  setTerrainVisibility 
} from './layers/terrainLayer.js';
import { 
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

import { initLayerPanel } from './components/layerPanel.js';
import { initBuildingPanel, showSelectedBuilding, updateAOIStats } from './components/buildingPanel.js';
import { initParcelContextPanel, updateParcelContext } from './components/parcelContextPanel.js';
import { initSearchPanel } from './components/searchPanel.js';
import { initMapControls } from './components/mapControls.js';

let viewer = null;

async function bootstrap() {
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingText = document.getElementById('loading-text');
  const loadingSub = document.getElementById('loading-sub');

  try {
    // 1. Initialize Cesium 3D Globe with cursor coordinate listener
    if (loadingText) loadingText.textContent = "Bootstrapping 3D Geographic Engine...";
    viewer = await initCesiumViewer('cesium-container', (coords) => {
      const latEl = document.getElementById('cursor-lat');
      const lonEl = document.getElementById('cursor-lon');
      const altEl = document.getElementById('camera-alt');
      if (latEl) latEl.textContent = formatCoordinate(coords.latitude, true);
      if (lonEl) lonEl.textContent = formatCoordinate(coords.longitude, false);
      if (altEl) altEl.textContent = formatAltitude(coords.cameraAltitude);
    });

    // 2. Initialize UI Panels
    const leftPanelContainer = document.getElementById('left-panel-container');
    const rightPanelContainer = document.getElementById('right-panel-container');
    const bottomRightContainer = document.getElementById('bottom-right-container');
    const searchContainer = document.getElementById('search-container');
    const floatingControlsContainer = document.getElementById('floating-controls-container');

    initBuildingPanel(rightPanelContainer, () => {
      clearBuildingSelection();
      updateParcelContext(null);
    });

    initParcelContextPanel(bottomRightContainer);

    initLayerPanel(leftPanelContainer, {
      onToggleBuildings: (show) => setBuildingsVisibility(show),
      onToggleExtrusion: (extrude) => toggleBuildingExtrusion(extrude),
      onToggleOutlines: (outline) => toggleBuildingOutlines(outline),
      onToggleImagery: (show) => setImageryVisibility(show),
      onSwitchImagery: (type) => switchImageryProvider(viewer, type),
      onToggleTerrain: (show) => setTerrainVisibility(viewer, show),
      onToggleRoads: (show) => setRoadsVisibility(show),
      onToggleWater: (show) => setWaterVisibility(show),
      onToggleFlood: (show) => setFloodLayerVisibility(show),
      onToggleEmergency: (show) => setEmergencyPostsVisibility(show),
      onToggleMesh: (show) => setMeshNetworkVisibility(show)
    });

    initSearchPanel(searchContainer, (selected) => {
      if (selected && selected.latitude && selected.longitude) {
        flyToTarget(viewer, selected.longitude, selected.latitude, 900);
      }
    });

    initMapControls(floatingControlsContainer, {
      onToggleOrbit: (enable, onChange) => toggleOrbit(viewer, onChange),
      onResetView: () => flyToCityView(viewer, 2.0),
      onGlobeView: () => flyToGlobeView(viewer, 2.5), // Fly out to 3D Earth in space (matching user's reference image 3)
      onBackToCity: () => flyToCityView(viewer, 2.2), // Fly back to Kakinada (matching user's reference image 1 & 2)
      onToggle2D: (is2D) => toggle2D3D(viewer, is2D),
      onTilt: () => tiltView(viewer, -15),
      onZoomIn: () => zoomIn(viewer),
      onZoomOut: () => zoomOut(viewer)
    });

    // Fullscreen toggle button
    document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => console.warn(err));
      } else {
        document.exitFullscreen().catch(err => console.warn(err));
      }
    });

    // 3. Load Geospatial Datasets for Kakinada asynchronously
    if (loadingText) loadingText.textContent = "Loading Kakinada OpenStreetMap Data...";
    if (loadingSub) loadingSub.textContent = "Fetching 1,296 real building footprints and major road corridors...";

    const [buildingsData, roadsData, waterData] = await Promise.all([
      loadKakinadaBuildings(),
      loadKakinadaRoads(),
      loadKakinadaWater()
    ]);

    // 4. Render 3D Extruded Buildings Layer
    if (loadingText) loadingText.textContent = "Extruding 3D Buildings & Setting Contours...";
    const { count } = await createBuildingsLayer(viewer, buildingsData, (selectedBuilding) => {
      showSelectedBuilding(selectedBuilding);
      updateParcelContext(selectedBuilding);
    });

    // 5. Render Road Network & Water Bodies
    await createRoadsLayer(viewer, roadsData);
    await createWaterLayer(viewer, waterData);

    // 6. Setup HERO Disaster Readiness Foundation Layers (Flood, Command Posts, Mesh)
    await createDisasterReadinessLayers(viewer);

    // Update Stats in UI
    updateAOIStats(count, roadsData.features?.length || 189);
    const bottomBadge = document.getElementById('bottom-building-badge');
    if (bottomBadge) {
      bottomBadge.textContent = `${count.toLocaleString()} 3D Buildings`;
    }

    console.log("HERO 3D GIS initialized successfully centered on Kakinada, AP");

    // Check URL query for view (e.g. ?view=globe)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('view') === 'globe') {
      flyToGlobeView(viewer, 0);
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

  } catch (err) {
    console.error("Initialization error:", err);
    if (loadingText) loadingText.textContent = "Error initializing 3D GIS";
    if (loadingSub) loadingSub.textContent = err.message || "Please check network connection and reload.";
  }
}

// Start application on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
