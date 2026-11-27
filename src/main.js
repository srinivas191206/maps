/**
 * 3D ULPIN / HERO 3D GIS - Main Application Orchestration
 * Seamless Architectural & Cadastral Exploration across Aditya University & Kakinada
 */

import { initCesiumViewer } from './cesium.js';
import { 
  loadUnifiedBuildings, 
  loadUnifiedRoads, 
  loadWaterBodies 
} from './services/osmService.js';
import { 
  createBuildingsLayer, 
  setBuildingsVisibility, 
  toggleBuildingExtrusion, 
  toggleBuildingOutlines, 
  clearBuildingSelection,
  selectBuilding,
  setBuildingStyle,
  setBuildingTransparency,
  setFloorSlice
} from './layers/buildingsLayer.js';
import { createParcelsLayer, setParcelsVisibility } from './layers/parcelsLayer.js';
import { createRoadsLayer, setRoadsVisibility } from './layers/roadsLayer.js';
import { 
  createTransitLayers, 
  setRailwaysVisibility, 
  setBusStandsVisibility, 
  setHospitalsVisibility 
} from './layers/transitLayer.js';
import { createWaterLayer, setWaterVisibility } from './layers/waterLayer.js';
import { switchImageryProvider, setImageryVisibility } from './layers/imageryLayer.js';

import { initLayerPanel } from './components/layerPanel.js';
import { initBuildingPanel, showSelectedBuilding, updateAOIStats } from './components/buildingPanel.js';
import { initParcelContextPanel, updateParcelContext } from './components/parcelContextPanel.js';
import { initLevelSelector } from './components/levelSelector.js';
import { initSearchPanel } from './components/searchPanel.js';
import { initMapControls } from './components/mapControls.js';

import { 
  flyToAdityaCampus, 
  flyToRegionalCorridor, 
  flyToKakinadaCity, 
  flyToGlobeView, 
  flyToTarget, 
  toggleOrbit, 
  toggle2D3D, 
  zoomIn, 
  zoomOut 
} from './utils/cameraUtils.js';
import { formatCoordinate, formatAltitude } from './utils/geoUtils.js';

let viewer = null;

// DOM Elements
const cursorLatEl = document.getElementById('cursor-lat');
const cursorLonEl = document.getElementById('cursor-lon');
const cameraAltEl = document.getElementById('camera-alt');
const bottomBuildingBadge = document.getElementById('bottom-building-badge');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingText = document.getElementById('loading-text');
const loadingSub = document.getElementById('loading-sub');

function updateCursorHUD(coords) {
  if (cursorLatEl) cursorLatEl.textContent = formatCoordinate(coords.latitude, true);
  if (cursorLonEl) cursorLonEl.textContent = formatCoordinate(coords.longitude, false);
  if (cameraAltEl) cameraAltEl.textContent = formatAltitude(coords.cameraAltitude);
}

async function startApplication() {
  try {
    if (loadingText) loadingText.textContent = 'Initializing 3D Geospatial Engine...';
    if (loadingSub) loadingSub.textContent = 'Setting up Cesium WebGL viewport & atmospheric lighting...';

    // 1. Initialize Cesium Globe
    viewer = await initCesiumViewer('cesium-container', updateCursorHUD);

    // 2. Initialize Right HUD: Feature Inspector & 2D Parcel Context
    const rightPanelContainer = document.getElementById('right-panel-container');
    const bottomRightContainer = document.getElementById('bottom-right-container');

    initBuildingPanel(
      rightPanelContainer, 
      () => {
        clearBuildingSelection();
        updateParcelContext(null);
      },
      () => {
        flyToKakinadaCity(viewer);
      }
    );

    initParcelContextPanel(bottomRightContainer);

    // Initialize Vertical LEVEL Selector (Floors / Slicing)
    const levelContainer = document.getElementById('level-selector-container');
    initLevelSelector(levelContainer, (level) => {
      setFloorSlice(level);
    });

    // 3. Load Unified Geospatial Datasets (Aditya + Kakinada)
    if (loadingText) loadingText.textContent = 'Loading Unified Regional Datasets...';
    if (loadingSub) loadingSub.textContent = 'Extracting 3,432 buildings, surface parcels & infrastructure...';

    const [buildingsData, roadsData, waterData] = await Promise.all([
      loadUnifiedBuildings((prog) => {
        if (loadingSub) loadingSub.textContent = prog.message;
      }),
      loadUnifiedRoads(),
      loadWaterBodies()
    ]);

    // 4. Render Surface Parcels Layer (Cadastral ground property boundaries)
    await createParcelsLayer(viewer, buildingsData);

    // 5. Render 3D Architectural Buildings Layer
    const buildingsResult = await createBuildingsLayer(viewer, buildingsData, (selectedBuilding) => {
      showSelectedBuilding(selectedBuilding);
      updateParcelContext(selectedBuilding);
    });

    // 6. Render Highways & Regional Road Network (ADB Expressway + Urban streets)
    await createRoadsLayer(viewer, roadsData);

    // 7. Render Transit Facilities: Railway Stations, Bus Stands, Hospitals
    await createTransitLayers(viewer, (facility) => {
      showSelectedBuilding(facility);
      updateParcelContext(facility);
    });

    // 8. Render Water Bodies
    if (waterData && waterData.features && waterData.features.length > 0) {
      await createWaterLayer(viewer, waterData);
    }

    // Update Stats in UI
    const bCount = buildingsResult.count;
    const rCount = roadsData.features ? roadsData.features.length : 252;
    updateAOIStats(bCount, rCount);

    if (bottomBuildingBadge) {
      bottomBuildingBadge.textContent = `${bCount.toLocaleString()} 3D buildings`;
    }

    // 9. Initialize Left Layer Management & Appearance Panel
    const leftPanelContainer = document.getElementById('left-panel-container');
    initLayerPanel(leftPanelContainer, {
      onToggleParcels: (show) => setParcelsVisibility(show),
      onToggleBuildings: (show) => setBuildingsVisibility(show),
      onToggleExtrusion: (extruded) => toggleBuildingExtrusion(extruded),
      onToggleOutlines: (outlines) => toggleBuildingOutlines(outlines),
      onSetBuildingStyle: (style) => setBuildingStyle(style),
      onSetTransparency: (alpha) => setBuildingTransparency(alpha),
      onToggleRoads: (show) => setRoadsVisibility(show),
      onToggleRailways: (show) => setRailwaysVisibility(show),
      onToggleBusStands: (show) => setBusStandsVisibility(show),
      onToggleHospitals: (show) => setHospitalsVisibility(show),
      onToggleWater: (show) => setWaterVisibility(show),
      onToggleImagery: (show) => setImageryVisibility(show),
      onSwitchImagery: (type) => switchImageryProvider(viewer, type)
    });

    // 10. Initialize Top Search Bar
    const searchContainer = document.getElementById('search-container');
    initSearchPanel(searchContainer, (target) => {
      flyToTarget(viewer, target.longitude, target.latitude, 220);
    });

    // 11. Initialize Bottom Floating Map Controls
    const controlsContainer = document.getElementById('floating-controls-container');
    initMapControls(controlsContainer, {
      onToggleOrbit: (active, cb) => toggleOrbit(viewer, cb),
      onCampusView: () => flyToAdityaCampus(viewer),
      onCorridorView: () => flyToRegionalCorridor(viewer),
      onKakinadaView: () => flyToKakinadaCity(viewer),
      onGlobeView: () => flyToGlobeView(viewer),
      onResetView: () => flyToAdityaCampus(viewer),
      onToggle2D: (is2D) => toggle2D3D(viewer, is2D),
      onZoomIn: () => zoomIn(viewer),
      onZoomOut: () => zoomOut(viewer)
    });

    // 12. Fullscreen toggle button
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
    } else if (urlParams.get('view') === 'corridor') {
      flyToRegionalCorridor(viewer, 0);
    } else if (urlParams.get('view') === 'kakinada') {
      flyToKakinadaCity(viewer, 0);
    }

    // Auto-select building if requested via URL (?select=cotton or ?select=bld)
    const selectQuery = urlParams.get('select');
    if (selectQuery) {
      setTimeout(() => {
        const entities = buildingsResult.dataSource.entities.values;
        const q = selectQuery.toLowerCase();
        const target = entities.find(e => e.polygon && ((e.name && e.name.toLowerCase().includes(q)) || (e.id && e.id.toLowerCase().includes(q)))) || entities[0];
        if (target) {
          selectBuilding(target, true);
        }
      }, 700);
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

    console.log("3D ULPIN / Property Mapper platform initialized successfully.");
  } catch (err) {
    console.error("Initialization error:", err);
    if (loadingText) loadingText.textContent = "Error initializing 3D GIS";
    if (loadingSub) loadingSub.textContent = err.message || "Please reload.";
  }
}

// Start application on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApplication);
} else {
  startApplication();
}
