/**
 * Map Controls Component
 * Seamless camera navigation between Aditya Campus, Regional Corridor, Kakinada City & Globe 3D
 */

export function initMapControls(containerEl, actions) {
  containerEl.innerHTML = `
    <div class="floating-controls-bar">
      <button class="gis-btn" id="btn-orbit" title="Orbit camera 360°">
        <span class="btn-icon">⟳</span> Orbit
      </button>

      <button class="gis-btn" id="btn-campus" title="Fly directly to Aditya Campus (Surampalem)">
        <span class="btn-icon">🎓</span> Aditya Campus
      </button>

      <button class="gis-btn" id="btn-corridor" title="View ADB Highway Regional Corridor">
        <span class="btn-icon">🛣</span> Regional Corridor
      </button>

      <button class="gis-btn" id="btn-kakinada" title="Fly directly to Kakinada City & Port">
        <span class="btn-icon">🏙</span> Kakinada City
      </button>

      <button class="gis-btn highlight-btn" id="btn-globe" title="Fly out to full 3D Earth Globe view">
        <span class="btn-icon">🌍</span> Globe 3D
      </button>

      <button class="gis-btn" id="btn-toggle-2d" title="Switch between 3D Globe and 2D GIS view">
        <span class="btn-icon">◱</span> <span id="label-mode-2d">2D GIS</span>
      </button>

      <button class="gis-btn" id="btn-tilt" title="Tilt camera angle">
        <span class="btn-icon">∡</span> Tilt
      </button>

      <div class="control-divider"></div>

      <button class="gis-btn icon-only" id="btn-zoom-in" title="Zoom in">
        <span>+</span>
      </button>
      <button class="gis-btn icon-only" id="btn-zoom-out" title="Zoom out">
        <span>−</span>
      </button>
    </div>
  `;

  let is2DMode = false;
  let isOrbitActive = false;

  const btnOrbit = document.getElementById('btn-orbit');
  const btnCampus = document.getElementById('btn-campus');
  const btnCorridor = document.getElementById('btn-corridor');
  const btnKakinada = document.getElementById('btn-kakinada');
  const btnGlobe = document.getElementById('btn-globe');
  const btn2D = document.getElementById('btn-toggle-2d');
  const labelMode2D = document.getElementById('label-mode-2d');
  const btnTilt = document.getElementById('btn-tilt');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');

  btnOrbit?.addEventListener('click', () => {
    isOrbitActive = !isOrbitActive;
    if (isOrbitActive) btnOrbit.classList.add('active');
    else btnOrbit.classList.remove('active');
    actions.onToggleOrbit(isOrbitActive, (active) => {
      isOrbitActive = active;
      if (active) btnOrbit.classList.add('active');
      else btnOrbit.classList.remove('active');
    });
  });

  btnCampus?.addEventListener('click', () => {
    isOrbitActive = false;
    btnOrbit.classList.remove('active');
    actions.onCampusView();
  });

  btnCorridor?.addEventListener('click', () => {
    isOrbitActive = false;
    btnOrbit.classList.remove('active');
    actions.onCorridorView();
  });

  btnKakinada?.addEventListener('click', () => {
    isOrbitActive = false;
    btnOrbit.classList.remove('active');
    actions.onKakinadaView();
  });

  btnGlobe?.addEventListener('click', () => {
    isOrbitActive = false;
    btnOrbit.classList.remove('active');
    actions.onGlobeView();
  });

  btn2D?.addEventListener('click', () => {
    is2DMode = !is2DMode;
    if (is2DMode) {
      labelMode2D.textContent = '3D GIS';
      btn2D.classList.add('active');
    } else {
      labelMode2D.textContent = '2D GIS';
      btn2D.classList.remove('active');
    }
    actions.onToggle2D(is2DMode);
  });

  btnTilt?.addEventListener('click', () => actions.onTilt());
  btnZoomIn?.addEventListener('click', () => actions.onZoomIn());
  btnZoomOut?.addEventListener('click', () => actions.onZoomOut());
}
