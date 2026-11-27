/**
 * Layer Management Panel
 * Renders the left-side floating GIS Layer Panel matching the reference UI.
 */

export function initLayerPanel(containerEl, callbacks) {
  containerEl.innerHTML = `
    <div class="hud-panel layers-panel">
      <div class="panel-header">
        <div class="panel-title-row">
          <span class="panel-icon">◫</span>
          <span class="panel-title">GIS LAYERS</span>
        </div>
        <div class="panel-subtitle">Kakinada Spatial Infrastructure</div>
      </div>

      <!-- Base GIS Layers -->
      <div class="layer-section-title">BASE GEOGRAPHY</div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-buildings" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">3D Buildings</div>
          <div class="layer-desc">OSM extruded footprints (1,296)</div>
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
          <div class="layer-desc">Toggle 3D extrusion vs 2D footprints</div>
        </div>
      </div>

      <div class="layer-item sub-layer">
        <label class="switch small">
          <input type="checkbox" id="toggle-outlines" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Building Outlines</div>
          <div class="layer-desc">Crisp architectural contour edges</div>
        </div>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-imagery" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Satellite Imagery</div>
          <div class="layer-desc">High-Res Esri World Imagery</div>
        </div>
      </div>

      <div class="layer-item sub-layer">
        <div class="layer-info full-width">
          <div class="layer-label">Imagery Source</div>
          <select id="select-imagery-source" class="gis-select">
            <option value="esri" selected>Esri World Satellite (Free)</option>
            <option value="osm">OpenStreetMap Standard</option>
            <option value="carto">CartoDB Dark Matter</option>
          </select>
        </div>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-terrain" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Terrain Elevation</div>
          <div class="layer-desc">Elevation & coastal relief</div>
        </div>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-roads" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Road Network</div>
          <div class="layer-desc">Arterials & major corridors</div>
        </div>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-water" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Water Bodies</div>
          <div class="layer-desc">Kakinada Bay & Salt Creek canal</div>
        </div>
      </div>

      <!-- Disaster Readiness Layers (HERO Foundation) -->
      <div class="layer-section-title mt-3">DISASTER READINESS (HERO)</div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-flood">
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Flood Risk Inundation</div>
          <div class="layer-desc">Low-lying tidal & creek zone</div>
        </div>
        <span class="layer-badge badge-warn">SIM</span>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-emergency">
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Command Posts</div>
          <div class="layer-desc">Collectorate, Port & JNTUK EOC</div>
        </div>
        <span class="layer-badge badge-green">NODE</span>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-mesh">
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Mesh Network Routers</div>
          <div class="layer-desc">Emergency ad-hoc comms links</div>
        </div>
        <span class="layer-badge badge-mesh">MESH</span>
      </div>

      <div class="provenance-box">
        <span class="provenance-title">PROVENANCE KEY</span>
        <p class="provenance-text">
          Building footprints, roads, and water bodies extracted from <strong>OpenStreetMap</strong>. 
          Satellite tiles provided by <strong>Esri</strong>. Height data distinguished between surveyed OSM tags and conservative empirical estimates.
        </p>
      </div>
    </div>
  `;

  // Attach event listeners
  document.getElementById('toggle-buildings')?.addEventListener('change', (e) => callbacks.onToggleBuildings(e.target.checked));
  document.getElementById('toggle-extrude')?.addEventListener('change', (e) => callbacks.onToggleExtrusion(e.target.checked));
  document.getElementById('toggle-outlines')?.addEventListener('change', (e) => callbacks.onToggleOutlines(e.target.checked));
  document.getElementById('toggle-imagery')?.addEventListener('change', (e) => callbacks.onToggleImagery(e.target.checked));
  document.getElementById('select-imagery-source')?.addEventListener('change', (e) => callbacks.onSwitchImagery(e.target.value));
  document.getElementById('toggle-terrain')?.addEventListener('change', (e) => callbacks.onToggleTerrain(e.target.checked));
  document.getElementById('toggle-roads')?.addEventListener('change', (e) => callbacks.onToggleRoads(e.target.checked));
  document.getElementById('toggle-water')?.addEventListener('change', (e) => callbacks.onToggleWater(e.target.checked));
  
  // Disaster readiness toggles
  document.getElementById('toggle-flood')?.addEventListener('change', (e) => callbacks.onToggleFlood(e.target.checked));
  document.getElementById('toggle-emergency')?.addEventListener('change', (e) => callbacks.onToggleEmergency(e.target.checked));
  document.getElementById('toggle-mesh')?.addEventListener('change', (e) => callbacks.onToggleMesh(e.target.checked));
}
