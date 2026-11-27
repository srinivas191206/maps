import * as Cesium from 'cesium';
import { MAP_CONFIG } from '../config/mapConfig.js';

let activeImageryLayer = null;
let currentProviderType = 'esri';

export function setupImageryLayers(viewer) {
  // Remove default Bing or Ion imagery if any
  viewer.imageryLayers.removeAll();

  // Primary: Esri World Imagery (high-resolution satellite imagery, completely free, direct XYZ tiles)
  const esriProvider = new Cesium.UrlTemplateImageryProvider({
    url: MAP_CONFIG.imagery.esriWorldImagery.url,
    maximumLevel: 19
  });

  activeImageryLayer = viewer.imageryLayers.addImageryProvider(esriProvider);
  currentProviderType = 'esri';

  return activeImageryLayer;
}

export function switchImageryProvider(viewer, type) {
  viewer.imageryLayers.removeAll();

  let provider;
  if (type === 'esri') {
    provider = new Cesium.UrlTemplateImageryProvider({
      url: MAP_CONFIG.imagery.esriWorldImagery.url,
      maximumLevel: 19
    });
    currentProviderType = 'esri';
  } else if (type === 'osm') {
    provider = new Cesium.UrlTemplateImageryProvider({
      url: MAP_CONFIG.imagery.osmStandard.url,
      subdomains: ['a', 'b', 'c'],
      maximumLevel: 19
    });
    currentProviderType = 'osm';
  } else if (type === 'carto') {
    provider = new Cesium.UrlTemplateImageryProvider({
      url: MAP_CONFIG.imagery.cartoDark.url,
      subdomains: ['a', 'b', 'c', 'd'],
      maximumLevel: 19
    });
    currentProviderType = 'carto';
  }

  activeImageryLayer = viewer.imageryLayers.addImageryProvider(provider);
  return activeImageryLayer;
}

export function setImageryVisibility(visible) {
  if (activeImageryLayer) {
    activeImageryLayer.show = visible;
  }
}

export function getImageryProviderType() {
  return currentProviderType;
}
