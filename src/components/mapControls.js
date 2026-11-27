/**
 * Map Interaction Controls
 * Bottom floating controls inspired by the reference GIS interface:
 * [Orbit] [Reset view] [Globe 3D] [Back to city] [2D / 3D GIS] [Tilt] [+/-]
 */

import { 
  flyToCityView, 
  flyToGlobeView, 
  toggleOrbit, 
  zoomIn, 
  zoomOut, 
  tiltView, 
  toggle2D3D,
  getIsOrbiting 
} from '../utils/cameraUtils.js';

let is2DMode = false;
let viewerInstance = null;

export function initMapControls(containerEl, viewer) {
  viewerInstance = viewer;

  containerEl.innerHTML = `
    <div class="bottom-controls-bar">
      <button id="ctrl-orbit" class="gis-btn" title="Toggle automatic 360° camera orbit">
        <span class="btn-icon">↻</span>
        <span class="btn-text">Orbit</span>
      </button>

      <button id="ctrl-reset" class="gis-btn" title="Reset camera to default oblique Kakinada view">
        <span class="btn-icon">⌖</span>
        <span class="btn-text">Reset view</span>
      </button>

      <button id="ctrl-globe" class="gis-btn" title="Fly out to full 3D Earth Globe in space">
        <span class="btn-icon">🌐</span>
        <span class="btn-text">Globe 3D</span>
      </button>

      <button id="ctrl-city" class="gis-btn" title="Fly down to Kakinada City">
        <span class="btn-icon">🏙</span>
        <span class="btn-text">Back to city</span>
      </button>

      <button id="ctrl-2d3d" class="gis-btn" title="Toggle between 3D Globe and 2D Orthographic Map">
        <span class="btn-icon">◬</span>
        <span class="btn-text" id="label-2d3d">2D GIS</span>
      </button>

      <button id="ctrl-tilt" class="gis-btn" title="Adjust camera tilt / oblique angle">
        <span class="btn-icon">◢</span>
        <span class="btn-text">Tilt</span>
      </button>

      <div class="zoom-btn-group">
        <button id="ctrl-zoom-in" class="gis-btn zoom-btn" title="Zoom In">+</button>
        <button id="ctrl-zoom-out" class="gis-btn zoom-btn" title="Zoom Out">−</button>
      </div>

      <button id="ctrl-fullscreen" class="gis-btn" title="Toggle Fullscreen Mode">
        <span class="btn-icon">⛶</span>
      </button>
    </div>
  `;

  const orbitBtn = document.getElementById('ctrl-orbit');
  const resetBtn = document.getElementById('ctrl-reset');
  const globeBtn = document.getElementById('ctrl-globe');
  const cityBtn = document.getElementById('ctrl-city');
  const toggle2dBtn = document.getElementById('ctrl-2d3d');
  const tiltBtn = document.getElementById('ctrl-tilt');
  const zoomInBtn = document.getElementById('ctrl-zoom-in');
  const zoomOutBtn = document.getElementById('ctrl-zoom-out');
  const fullscreenBtn = document.getElementById('ctrl-fullscreen');
  const label2d3d = document.getElementById('label-2d3d');

  orbitBtn.addEventListener('click', () => {
    const orbiting = toggleOrbit(viewerInstance, (state) => {
      if (state) {
        orbitBtn.classList.add('active');
      } else {
        orbitBtn.classList.remove('active');
      }
    });
  });

  resetBtn.addEventListener('click', () => {
    flyToCityView(viewerInstance, 2.0);
    orbitBtn.classList.remove('active');
  });

  globeBtn.addEventListener('click', () => {
    flyToGlobeView(viewerInstance, 3.2);
    orbitBtn.classList.remove('active');
  });

  cityBtn.addEventListener('click', () => {
    flyToCityView(viewerInstance, 2.5);
    orbitBtn.classList.remove('active');
  });

  toggle2dBtn.addEventListener('click', () => {
    is2DMode = !is2DMode;
    toggle2D3D(viewerInstance, is2DMode);
    if (is2DMode) {
      toggle2dBtn.classList.add('active');
      label2d3d.textContent = '3D Globe';
    } else {
      toggle2dBtn.classList.remove('active');
      label2d3d.textContent = '2D GIS';
    }
  });

  tiltBtn.addEventListener('click', () => {
    tiltView(viewerInstance, -20);
  });

  zoomInBtn.addEventListener('click', () => {
    zoomIn(viewerInstance);
  });

  zoomOutBtn.addEventListener('click', () => {
    zoomOut(viewerInstance);
  });

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => console.warn(err));
      fullscreenBtn.classList.add('active');
    } else {
      document.exitFullscreen().catch((err) => console.warn(err));
      fullscreenBtn.classList.remove('active');
    }
  });
}
