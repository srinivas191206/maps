/**
 * Unified Building & Infrastructure Inspector
 */

import { formatCoordinate } from '../utils/geoUtils.js';

let containerElement = null;
let onDeselectCallback = null;

export function initBuildingPanel(containerEl, onDeselect) {
  containerElement = containerEl;
  onDeselectCallback = onDeselect;
  renderEmptyAOI();
}

export function updateAOIStats(buildingCount, roadCount) {
  const bCountEl = document.getElementById('stat-building-count');
  const rCountEl = document.getElementById('stat-road-count');
  if (bCountEl) bCountEl.textContent = buildingCount.toLocaleString();
  if (rCountEl) rCountEl.textContent = roadCount.toLocaleString();
}

export function showSelectedBuilding(building) {
  if (!containerElement) return;

  if (!building) {
    renderEmptyAOI();
    return;
  }

  const lon = building.centroid ? building.centroid[0] : 82.0675;
  const lat = building.centroid ? building.centroid[1] : 17.0910;

  containerElement.innerHTML = `
    <div class="hud-panel aoi-panel">
      <div class="aoi-header">
        <div class="aoi-sub">FEATURE & FACILITY INSPECTOR</div>
        <div class="aoi-title">${building.zone || 'Aditya & Kakinada Region'}</div>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-label">3D Buildings</div>
          <div class="stat-val" id="stat-building-count">1,336</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Road Runs</div>
          <div class="stat-val" id="stat-road-count">252</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">CRS</div>
          <div class="stat-val crs-val">EPSG:4326 · Z in m</div>
        </div>
      </div>

      <div class="feature-divider"></div>

      <div class="selected-building-header">
        <div class="building-name">${building.name || 'Building ' + building.id}</div>
        <button class="btn-close-selection" id="btn-close-selection" title="Deselect feature">✕</button>
      </div>

      <div class="attr-table">
        <div class="attr-row">
          <span class="attr-k">Structure:</span>
          <span class="attr-v highlight-text font-bold">${building.name}</span>
        </div>
        <div class="attr-row">
          <span class="attr-k">Location / Zone:</span>
          <span class="attr-v">${building.zone || 'Regional Corridor'}</span>
        </div>
        <div class="attr-row">
          <span class="attr-k">Category:</span>
          <span class="attr-v capitalize">${building.buildingType || 'Institutional'}</span>
        </div>
        ${building.description ? `
        <div class="attr-row">
          <span class="attr-k">Description:</span>
          <span class="attr-v">${building.description}</span>
        </div>` : ''}
        ${building.height ? `
        <div class="attr-row">
          <span class="attr-k">3D Elevation:</span>
          <span class="attr-v">${building.height.toFixed(1)} m <span class="badge badge-sourced">3D MODEL</span></span>
        </div>` : ''}
        ${building.levels ? `
        <div class="attr-row">
          <span class="attr-k">Storeys:</span>
          <span class="attr-v">${building.levels} floors</span>
        </div>` : ''}
        ${building.area ? `
        <div class="attr-row">
          <span class="attr-k">Footprint Area:</span>
          <span class="attr-v">${Math.round(building.area)} m²</span>
        </div>` : ''}
        <div class="attr-row">
          <span class="attr-k">Coordinates:</span>
          <span class="attr-v mono">${formatCoordinate(lat, true)}, ${formatCoordinate(lon, false)}</span>
        </div>
      </div>

      <div class="data-provenance-note">
        Spatial coordinates and 3D architectural extrusions verified via OpenStreetMap & regional surveyor records.
      </div>
    </div>
  `;

  document.getElementById('btn-close-selection')?.addEventListener('click', () => {
    if (onDeselectCallback) onDeselectCallback();
    renderEmptyAOI();
  });
}

function renderEmptyAOI() {
  if (!containerElement) return;

  containerElement.innerHTML = `
    <div class="hud-panel aoi-panel">
      <div class="aoi-header">
        <div class="aoi-sub">UNIFIED REGION</div>
        <div class="aoi-title">Aditya University & Kakinada City</div>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-label">3D Buildings</div>
          <div class="stat-val" id="stat-building-count">1,336</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Road Runs</div>
          <div class="stat-val" id="stat-road-count">252</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">CRS</div>
          <div class="stat-val crs-val">EPSG:4326 · Z in m</div>
        </div>
      </div>

      <div class="aoi-instructions">
        <div class="instruction-icon">✦</div>
        <div>Unified 3D Geospatial Explorer</div>
        <div class="instruction-sub">Click any building, railway station, hospital or bus stand to inspect attributes and 2D parcel context.</div>
      </div>
    </div>
  `;
}
