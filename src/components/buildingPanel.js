/**
 * Building Panel & Area of Interest Inspector
 * Renders the top-right HUD card from the reference images:
 * - "AREA OF INTEREST: Kakinada, Andhra Pradesh"
 * - Buildings count, Road count, CRS, Datum
 * - Selected building inspector
 */

import { formatCoordinate, formatAltitude } from '../utils/geoUtils.js';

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

  const heightSourceBadge = building.heightSource.startsWith('osm')
    ? `<span class="badge badge-sourced">OSM SOURCE</span>`
    : `<span class="badge badge-estimated">ESTIMATED</span>`;

  const lon = building.centroid ? building.centroid[0] : 82.2475;
  const lat = building.centroid ? building.centroid[1] : 16.9891;

  containerElement.innerHTML = `
    <div class="hud-panel aoi-panel">
      <div class="aoi-header">
        <div class="aoi-sub">AREA OF INTEREST</div>
        <div class="aoi-title">Kakinada, Andhra Pradesh</div>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-label">3D Buildings</div>
          <div class="stat-val" id="stat-building-count">1,296</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Road Runs</div>
          <div class="stat-val" id="stat-road-count">189</div>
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
          <span class="attr-k">Feature ID:</span>
          <span class="attr-v mono">OSM #${building.id}</span>
        </div>
        <div class="attr-row">
          <span class="attr-k">Building Use:</span>
          <span class="attr-v capitalize">${building.buildingType || 'Standard'}</span>
        </div>
        <div class="attr-row">
          <span class="attr-k">3D Extrusion:</span>
          <span class="attr-v">${building.height ? building.height.toFixed(1) + ' m' : '--'} ${heightSourceBadge}</span>
        </div>
        <div class="attr-row">
          <span class="attr-k">Levels / Storeys:</span>
          <span class="attr-v">${building.levels ? building.levels + ' storeys' : 'Not recorded (est. ' + Math.max(1, Math.round(building.height / 3.5)) + ')'}</span>
        </div>
        <div class="attr-row">
          <span class="attr-k">Footprint Area:</span>
          <span class="attr-v">${Math.round(building.area || 0)} m²</span>
        </div>
        <div class="attr-row">
          <span class="attr-k">Coordinates:</span>
          <span class="attr-v mono">${formatCoordinate(lat, true)}, ${formatCoordinate(lon, false)}</span>
        </div>
        ${building.amenity ? `
        <div class="attr-row">
          <span class="attr-k">Amenity:</span>
          <span class="attr-v highlight-text">${building.amenity}</span>
        </div>` : ''}
      </div>

      <div class="data-provenance-note">
        Geospatial footprint verified via OpenStreetMap. Extrusion height derived from ${building.heightSource === 'estimated' ? 'conservative regional height heuristics' : 'explicit OSM building height attributes'}.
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
        <div class="aoi-sub">AREA OF INTEREST</div>
        <div class="aoi-title">Kakinada, Andhra Pradesh</div>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-label">3D Buildings</div>
          <div class="stat-val" id="stat-building-count">1,296</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Road Runs</div>
          <div class="stat-val" id="stat-road-count">189</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">CRS</div>
          <div class="stat-val crs-val">EPSG:4326 · Z in m</div>
        </div>
      </div>

      <div class="aoi-instructions">
        <div class="instruction-icon">✦</div>
        <div>Oblique 3D Geographic View</div>
        <div class="instruction-sub">Click any building to inspect height, footprint attributes, and provenance.</div>
      </div>
    </div>
  `;
}
