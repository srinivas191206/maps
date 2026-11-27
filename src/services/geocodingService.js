/**
 * Geocoding Service: Provides fast landmark lookup and Nominatim search
 */

let cachedLandmarks = null;

export async function loadLocalLandmarks() {
  if (cachedLandmarks) return cachedLandmarks;
  try {
    const res = await fetch('/data/kakinada_landmarks.json');
    if (res.ok) {
      cachedLandmarks = await res.json();
      return cachedLandmarks;
    }
  } catch (err) {
    console.warn('Could not load local landmarks:', err.message);
  }
  return [];
}

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];

  const q = query.trim().toLowerCase();
  const landmarks = await loadLocalLandmarks();
  
  // 1. Fast local landmark / area match first
  const localMatches = landmarks.filter(item => {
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
    source: 'Curated Local Landmark'
  }));

  // If we already have strong local matches, return them immediately
  if (localMatches.length >= 3) {
    return localMatches;
  }

  // 2. Query OpenStreetMap Nominatim with viewbox bounded to Kakinada & Andhra Pradesh
  try {
    const viewbox = '82.15,16.85,82.38,17.10'; // Bounded around Kakinada
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ' Kakinada')}&viewbox=${viewbox}&bounded=0&limit=5`;
    
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (res.ok) {
      const results = await res.json();
      const nominatimMatches = results.map(r => ({
        name: r.display_name.split(',')[0],
        category: r.type || 'Location',
        description: r.display_name,
        latitude: parseFloat(r.lat),
        longitude: parseFloat(r.lon),
        source: 'OpenStreetMap Nominatim'
      }));

      // Merge avoiding duplicate coordinates
      const all = [...localMatches];
      for (const item of nominatimMatches) {
        const isDup = all.some(x => Math.abs(x.latitude - item.latitude) < 0.001 && Math.abs(x.longitude - item.longitude) < 0.001);
        if (!isDup) all.push(item);
      }
      return all;
    }
  } catch (err) {
    console.warn('Nominatim geocode query failed or throttled:', err.message);
  }

  return localMatches;
}
