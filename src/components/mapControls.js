/**
 * Map Controls Component
 * Floating controls bar at the bottom center matching reference images:
 * - Orbit
 * - Reset view
 * - Globe 3D (Full Earth in space)
 * - Campus View (Aditya Surampalem)
 * - 2D / 3D GIS toggle
 * - Tilt
 * - Zoom Controls
 */

export function initMapControls(containerEl, actions) {
  containerEl.innerHTML = `
    <div class="floating-controls-bar">
      <button class="gis-btn" id="btn-orbit" title="Orbit camera 360° around campus">
        <span class="btn-icon">⟳</span> Orbit
      </button>

      <button class="gis-btn" id="btn-reset" title="Reset to default oblique perspective">
        <span class="btn-icon">↺</span> Reset view
      </button>

      <button class="gis-btn highlight-btn" id="btn-globe" title="Fly out to full 3D Earth Globe view">
        <span class="btn-icon">🌍</span> Globe 3D
      </button>

      <button class="gis-btn" id="btn-back-campus" title="Fly directly to Aditya Campus Center">
        <span class="btn-icon">🎓</span> Campus View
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
  const btnReset = document.getElementById('btn-reset');
  const btnGlobe = document.getElementById('btn-globe');
  const btnBackCampus = document.getElementById('btn-back-campus');
  const btn2D = document.getElementById('btn-toggle-2d');
  const labelMode2D = document.getElementById('label-mode-2d');
  const btnTilt = document.getElementById('btn-tilt');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');

  btnOrbit?.addEventListener('click', () => {
    isOrbitActive = !isOrbitActive;
    if (isOrbitActive) {
      btnOrbit.classList.add('active');
    } else {
      btnOrbit.classList.remove('active');
    }
    actions.onToggleOrbit(isOrbitActive, (active) => {
      isOrbitActive = active;
      if (active) btnOrbit.classList.add('active');
      else btnOrbit.classList.remove('active');
    });
  });

  btnReset?.addEventListener('click', () => {
    isOrbitActive = false;
    btnOrbit.classList.remove('active');
    actions.onResetView();
  });

  btnGlobe?.addEventListener('click', () => {
    isOrbitActive = false;
    btnOrbit.classList.remove('active');
    actions.onGlobeView();
  });

  btnBackCampus?.addEventListener('click', () => {
    isOrbitActive = false;
    btnOrbit.classList.remove('active');
    actions.onCampusView();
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
