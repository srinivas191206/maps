/**
 * Layer Management Panel
 * Renders the left-side floating GIS Layer Panel with Campus Layers & Regional GIS.
 */

export function initLayerPanel(containerEl, callbacks) {
  containerEl.innerHTML = `
    <div class="hud-panel layers-panel">
      <div class="panel-header">
        <div class="panel-title-row">
          <span class="panel-icon">◫</span>
          <span class="panel-title">CAMPUS GIS LAYERS</span>
        </div>
        <div class="panel-subtitle">Aditya Surampalem Digital Twin</div>
      </div>

      <!-- Campus Focus Switcher -->
      <div class="layer-section-title">ACTIVE CAMPUS / REGION</div>
      <div class="layer-item sub-layer" style="padding-left: 4px;">
        <div class="layer-info full-width">
          <select id="select-active-aoi" class="gis-select" style="font-weight: 600; color: #38bdf8;">
            <option value="aditya" selected>Aditya University, Surampalem</option>
            <option value="kakinada">Kakinada City & Coastline</option>
          </select>
        </div>
      </div>

      <!-- Base GIS Layers -->
      <div class="layer-section-title">3D INFRASTRUCTURE</div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-buildings" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">3D Bhavans & Blocks</div>
          <div class="layer-desc">Cotton, Newton, Ramanujan & Hostels</div>
        </div>
        <span class="layer-badge">3D</span>
      </div>

      <div class="layer-item sub-layer">
        <label class="switch small">
          <input type="checkbox" id="toggle-extrude" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Height Extrusion</div>
          <div class="layer-desc">Architectural 3D vs 2D footprints</div>
        </div>
      </div>

      <div class="layer-item sub-layer">
        <label class="switch small">
          <input type="checkbox" id="toggle-outlines" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Contour Outlines</div>
          <div class="layer-desc">Crisp architectural facade edges</div>
        </div>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-roads" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Campus Roads & ADB Highway</div>
          <div class="layer-desc">Internal boulevards & 4-lane highway</div>
        </div>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-amenities" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Sports Grounds & College Park</div>
          <div class="layer-desc">Basketball court, grounds & lawns</div>
        </div>
        <span class="layer-badge badge-green">PARK</span>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-imagery" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Satellite Imagery</div>
          <div class="layer-desc">High-Res Esri World Satellite</div>
        </div>
      </div>

      <div class="layer-item sub-layer">
        <div class="layer-info full-width">
          <div class="layer-label">Imagery Basemap</div>
          <select id="select-imagery-source" class="gis-select">
            <option value="esri" selected>Esri World Satellite</option>
            <option value="osm">OpenStreetMap Standard</option>
            <option value="carto">CartoDB Dark Matter</option>
          </select>
        </div>
      </div>

      <!-- Disaster Readiness Layers (HERO Foundation) -->
      <div class="layer-section-title mt-3">EMERGENCY & IOT (HERO)</div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-emergency">
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Campus EOC Command Posts</div>
          <div class="layer-desc">Cotton Bhavan & T-Hub emergency hubs</div>
        </div>
        <span class="layer-badge badge-green">NODE</span>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-mesh">
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Campus Mesh Network</div>
          <div class="layer-desc">LoRa mesh nodes between Bhavans</div>
        </div>
        <span class="layer-badge badge-mesh">MESH</span>
      </div>

      <div class="provenance-box">
        <span class="provenance-title">CAMPUS SPATIAL PROVENANCE</span>
        <p class="provenance-text">
          Campus building footprints, ADB road corridor and amenities derived from <strong>OpenStreetMap</strong>. 
          Architectural extrusion heights modeled after official campus institutional blueprints.
        </p>
      </div>
    </div>
  `;

  // Attach event listeners
  document.getElementById('select-active-aoi')?.addEventListener('change', (e) => callbacks.onSwitchAOI(e.target.value));
  document.getElementById('toggle-buildings')?.addEventListener('change', (e) => callbacks.onToggleBuildings(e.target.checked));
  document.getElementById('toggle-extrude')?.addEventListener('change', (e) => callbacks.onToggleExtrusion(e.target.checked));
  document.getElementById('toggle-outlines')?.addEventListener('change', (e) => callbacks.onToggleOutlines(e.target.checked));
  document.getElementById('toggle-roads')?.addEventListener('change', (e) => callbacks.onToggleRoads(e.target.checked));
  document.getElementById('toggle-amenities')?.addEventListener('change', (e) => callbacks.onToggleAmenities(e.target.checked));
  document.getElementById('toggle-imagery')?.addEventListener('change', (e) => callbacks.onToggleImagery(e.target.checked));
  document.getElementById('select-imagery-source')?.addEventListener('change', (e) => callbacks.onSwitchImagery(e.target.value));
  document.getElementById('toggle-emergency')?.addEventListener('change', (e) => callbacks.onToggleEmergency(e.target.checked));
  document.getElementById('toggle-mesh')?.addEventListener('change', (e) => callbacks.onToggleMesh(e.target.checked));
}
