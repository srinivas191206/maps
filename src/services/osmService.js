/**
 * OSM Service: Handles loading and processing of OpenStreetMap geospatial data
 * Supports local fallback GeoJSON and dynamic Overpass bounding-box fetching
 */

import { MAP_CONFIG } from '../config/mapConfig.js';

export async function loadKakinadaBuildings(onProgress) {
  if (onProgress) onProgress({ status: 'loading', message: 'Loading Kakinada building footprints...' });
  try {
    const res = await fetch(MAP_CONFIG.dataPaths.buildings);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to load local buildings GeoJSON`);
    const data = await res.json();
    if (onProgress) onProgress({ status: 'done', count: data.features.length, message: `Loaded ${data.features.length} 3D buildings` });
    return data;
  } catch (err) {
    console.error('Error loading buildings GeoJSON:', err);
    if (onProgress) onProgress({ status: 'error', message: err.message });
    throw err;
  }
}

export async function loadKakinadaRoads() {
  try {
    const res = await fetch(MAP_CONFIG.dataPaths.roads);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to load roads GeoJSON`);
    return await res.json();
  } catch (err) {
    console.warn('Roads dataset unavailable:', err.message);
    return { type: 'FeatureCollection', features: [] };
  }
}

export async function loadKakinadaWater() {
  try {
    const res = await fetch(MAP_CONFIG.dataPaths.water);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to load water GeoJSON`);
    return await res.json();
  } catch (err) {
    console.warn('Water bodies dataset unavailable:', err.message);
    return { type: 'FeatureCollection', features: [] };
  }
}

/**
 * Live Overpass API query for a custom bounding box if user triggers refresh or moves AOI
 */
export async function queryOverpassBuildings(bbox, onProgress) {
  if (onProgress) onProgress({ status: 'loading', message: 'Querying live Overpass API...' });
  const bboxStr = `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`;
  const query = `[out:json][timeout:25];(way["building"](${bboxStr}););out body;>;out skel qt;`;
  
  const endpoints = [
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query)
      });
      if (res.ok) {
        const osm = await res.json();
        return parseOsmJsonToGeoJson(osm);
      }
    } catch (e) {
      console.warn(`Live Overpass query to ${endpoint} failed, trying next...`);
    }
  }

  throw new Error('Live Overpass query failed. Using cached authentic Kakinada dataset.');
}

function parseOsmJsonToGeoJson(osmData) {
  const nodes = new Map();
  for (const el of osmData.elements) {
    if (el.type === 'node') nodes.set(el.id, [el.lon, el.lat]);
  }

  const features = [];
  for (const el of osmData.elements) {
    if (el.type === 'way' && el.nodes && el.nodes.length >= 3) {
      const coords = el.nodes.map(nid => nodes.get(nid)).filter(Boolean);
      if (coords.length < 3) continue;
      const isClosed = el.nodes[0] === el.nodes[el.nodes.length - 1];
      const tags = el.tags || {};
      
      let height = 8.0;
      let heightSource = 'estimated';
      if (tags.height && !isNaN(parseFloat(tags.height))) {
        height = parseFloat(tags.height);
        heightSource = 'osm:height';
      } else if (tags['building:levels'] && !isNaN(parseFloat(tags['building:levels']))) {
        height = parseFloat(tags['building:levels']) * 3.5;
        heightSource = 'osm:levels';
      }

      features.push({
        type: 'Feature',
        id: el.id,
        properties: {
          id: el.id,
          osm_type: 'way',
          name: tags.name || tags['name:en'] || 'Building',
          building: tags.building || 'yes',
          height,
          height_source: heightSource,
          levels: tags['building:levels'] ? parseFloat(tags['building:levels']) : null,
          tags
        },
        geometry: {
          type: isClosed ? 'Polygon' : 'LineString',
          coordinates: isClosed ? [coords] : coords
        }
      });
    }
  }

  return { type: 'FeatureCollection', features };
}
