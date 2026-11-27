/**
 * Geocoding Service: Provides fast landmark lookup and Nominatim search
 * Prioritizes Aditya Surampalem College campus Bhavans and Kakinada locations
 */

let cachedCampusLandmarks = null;

export async function loadCampusLandmarks() {
  if (cachedCampusLandmarks) return cachedCampusLandmarks;
  try {
    const res = await fetch('/data/aditya_landmarks.json');
    if (res.ok) {
      cachedCampusLandmarks = await res.json();
      return cachedCampusLandmarks;
    }
  } catch (err) {
    console.warn('Could not load campus landmarks:', err.message);
  }
  return [];
}

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];

  const q = query.trim().toLowerCase();
  const campusLandmarks = await loadCampusLandmarks();
  
  // 1. Fast match for Aditya campus Bhavans, Labs & Blocks
  const campusMatches = campusLandmarks.filter(item => {
    return (
      item.name.toLowerCase().includes(q) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  }).map(item => ({
    name: item.name,
    category: item.category,
    description: item.description,
    latitude: item.latitude,
    longitude: item.longitude,
    source: 'Aditya Surampalem Campus'
  }));

  if (campusMatches.length > 0) {
    return campusMatches;
  }

  // 2. Fallback to OpenStreetMap Nominatim with viewbox bounded to Surampalem & Kakinada
  try {
    const viewbox = '82.04,17.07,82.28,17.12';
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ' Aditya Surampalem')}&viewbox=${viewbox}&bounded=0&limit=5`;
    
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (res.ok) {
      const results = await res.json();
      return results.map(r => ({
        name: r.display_name.split(',')[0],
        category: r.type || 'Location',
        description: r.display_name,
        latitude: parseFloat(r.lat),
        longitude: parseFloat(r.lon),
        source: 'OpenStreetMap'
      }));
    }
  } catch (err) {
    console.warn('Nominatim search query throttled:', err.message);
  }

  return campusMatches;
}
