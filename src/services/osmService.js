/**
 * OSM Service: Handles loading and processing of OpenStreetMap geospatial data
 * Supports Aditya Surampalem College campus and Kakinada datasets
 */

import { MAP_CONFIG } from '../config/mapConfig.js';

let currentAOI = 'aditya'; // Default to Aditya Surampalem campus

export function getActiveAOI() {
  return currentAOI;
}

export function setActiveAOI(aoiKey) {
  currentAOI = aoiKey;
}

export async function loadActiveBuildings(onProgress) {
  const config = MAP_CONFIG.aoi[currentAOI] || MAP_CONFIG.aoi.aditya;
  if (onProgress) onProgress({ status: 'loading', message: `Loading 3D buildings for ${config.name}...` });
  try {
    const res = await fetch(config.dataPaths.buildings);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to load buildings GeoJSON`);
    const data = await res.json();
    if (onProgress) onProgress({ status: 'done', count: data.features.length, message: `Loaded ${data.features.length} 3D structures` });
    return data;
  } catch (err) {
    console.error('Error loading buildings GeoJSON:', err);
    throw err;
  }
}

export async function loadActiveRoads() {
  const config = MAP_CONFIG.aoi[currentAOI] || MAP_CONFIG.aoi.aditya;
  try {
    const res = await fetch(config.dataPaths.roads);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to load roads`);
    return await res.json();
  } catch (err) {
    console.warn('Roads dataset unavailable:', err.message);
    return { type: 'FeatureCollection', features: [] };
  }
}

export async function loadActiveAmenities() {
  const config = MAP_CONFIG.aoi[currentAOI] || MAP_CONFIG.aoi.aditya;
  if (!config.dataPaths.amenities) return { type: 'FeatureCollection', features: [] };
  try {
    const res = await fetch(config.dataPaths.amenities);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Amenities dataset unavailable:', err.message);
  }
  return { type: 'FeatureCollection', features: [] };
}

export async function loadActiveWater() {
  const config = MAP_CONFIG.aoi[currentAOI] || MAP_CONFIG.aoi.aditya;
  if (!config.dataPaths.water) return { type: 'FeatureCollection', features: [] };
  try {
    const res = await fetch(config.dataPaths.water);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Water bodies unavailable:', err.message);
  }
  return { type: 'FeatureCollection', features: [] };
}
