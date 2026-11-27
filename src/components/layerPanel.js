/**
 * Layer Management Panel
 * Controls Unified 3D Infrastructure: Buildings, Highways, Railways, Stations, Hospitals & Coastline
 */

export function initLayerPanel(containerEl, callbacks) {
  containerEl.innerHTML = `
    <div class="hud-panel layers-panel">
      <div class="panel-header">
        <div class="panel-title-row">
          <span class="panel-icon">◫</span>
          <span class="panel-title">UNIFIED GIS LAYERS</span>
        </div>
        <div class="panel-subtitle">Aditya University & Kakinada Region</div>
      </div>

      <!-- 3D Built Infrastructure -->
      <div class="layer-section-title">3D BUILDINGS & STRUCTURES</div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-buildings" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">3D Buildings & Bhavans</div>
          <div class="layer-desc">Campus Bhavans & City Structures (1,336)</div>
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
          <div class="layer-desc">3D vertical extrusion vs 2D footprints</div>
        </div>
      </div>

      <div class="layer-item sub-layer">
        <label class="switch small">
          <input type="checkbox" id="toggle-outlines" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Contour Outlines</div>
          <div class="layer-desc">Architectural edge contours</div>
        </div>
      </div>

      <!-- Transportation & Connectivity -->
      <div class="layer-section-title mt-2">TRANSIT & HIGHWAYS</div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-roads" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">National Highways & ADB Road</div>
          <div class="layer-desc">4-lane connector & regional roads (252)</div>
        </div>
        <span class="layer-badge badge-warn">ADB</span>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-railways" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Railway Lines & Stations</div>
          <div class="layer-desc">Samalkot Jn, Kakinada Town & Port</div>
        </div>
        <span class="layer-badge badge-mesh">RAIL</span>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-bus-stands" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Bus Stations & Terminals</div>
          <div class="layer-desc">APSRTC Complex & Campus Bus Hub</div>
        </div>
      </div>

      <!-- Essential Public Services -->
      <div class="layer-section-title mt-2">HEALTHCARE & WATER</div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-hospitals" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Hospitals & Trauma Care</div>
          <div class="layer-desc">GGH, Medicover, Apollo & Campus Clinic</div>
        </div>
        <span class="layer-badge badge-warn">HOSP</span>
      </div>

      <div class="layer-item">
        <label class="switch">
          <input type="checkbox" id="toggle-water" checked>
          <span class="slider"></span>
        </label>
        <div class="layer-info">
          <div class="layer-label">Water Bodies & Coastline</div>
          <div class="layer-desc">Kakinada Bay, Salt Creek & Canals</div>
        </div>
      </div>

      <!-- Basemap Settings -->
      <div class="layer-section-title mt-2">SATELLITE BASEMAP</div>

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
          <select id="select-imagery-source" class="gis-select">
            <option value="esri" selected>Esri World Satellite</option>
            <option value="osm">OpenStreetMap Standard</option>
            <option value="carto">CartoDB Dark Matter</option>
          </select>
        </div>
      </div>

      <div class="provenance-box">
        <span class="provenance-title">UNIFIED REGIONAL SPATIAL DATA</span>
        <p class="provenance-text">
          Aditya Surampalem campus buildings, railway networks, bus complexes, hospitals and Kakinada urban footprints unified into a single coordinate system (WGS84).
        </p>
      </div>
    </div>
  `;

  // Attach event listeners
  document.getElementById('toggle-buildings')?.addEventListener('change', (e) => callbacks.onToggleBuildings(e.target.checked));
  document.getElementById('toggle-extrude')?.addEventListener('change', (e) => callbacks.onToggleExtrusion(e.target.checked));
  document.getElementById('toggle-outlines')?.addEventListener('change', (e) => callbacks.onToggleOutlines(e.target.checked));
  document.getElementById('toggle-roads')?.addEventListener('change', (e) => callbacks.onToggleRoads(e.target.checked));
  document.getElementById('toggle-railways')?.addEventListener('change', (e) => callbacks.onToggleRailways(e.target.checked));
  document.getElementById('toggle-bus-stands')?.addEventListener('change', (e) => callbacks.onToggleBusStands(e.target.checked));
  document.getElementById('toggle-hospitals')?.addEventListener('change', (e) => callbacks.onToggleHospitals(e.target.checked));
  document.getElementById('toggle-water')?.addEventListener('change', (e) => callbacks.onToggleWater(e.target.checked));
  document.getElementById('toggle-imagery')?.addEventListener('change', (e) => callbacks.onToggleImagery(e.target.checked));
  document.getElementById('select-imagery-source')?.addEventListener('change', (e) => callbacks.onSwitchImagery(e.target.value));
}
