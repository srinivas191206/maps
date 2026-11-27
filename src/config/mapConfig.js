/**
 * HERO 3D GIS - Map Configuration
 * Unified: Aditya Educational Institutions (Surampalem) & Kakinada City Corridor
 */

export const MAP_CONFIG = {
  appName: "HERO 3D GIS",
  subtitle: "Aditya University & Kakinada Command Center",
  aoi: {
    name: "Aditya University & Kakinada City Corridor",
    district: "Kakinada District, Andhra Pradesh",
    country: "India",
    center: {
      latitude: 17.0450,
      longitude: 82.1550,
      height: 3500.0
    },
    crs: "EPSG:4326 (WGS 84)",
    dataPaths: {
      buildings: "/data/unified_buildings.geojson",
      roads: "/data/unified_roads.geojson",
      water: "/data/kakinada_water.geojson",
      landmarks: "/data/unified_landmarks.json"
    }
  },
  camera: {
    // 1. Aditya Surampalem Campus (Default initial oblique view)
    adityaCampus: {
      longitude: 82.0675,
      latitude: 17.0830,
      height: 850.0,
      heading: 2.0,     // looking North across Cotton Bhavan, Newton, T-Hub
      pitch: -42.0,     // elevated oblique perspective
      roll: 0.0
    },
    // 2. Regional Corridor (Showing ADB Highway connecting Surampalem -> Samalkot -> Kakinada)
    regionalCorridor: {
      longitude: 82.1550,
      latitude: 16.9750,
      height: 16000.0,
      heading: 350.0,
      pitch: -45.0,
      roll: 0.0
    },
    // 3. Kakinada City & Deep Water Port
    kakinadaCity: {
      longitude: 82.2450,
      latitude: 16.9740,
      height: 1800.0,
      heading: 8.0,
      pitch: -38.0,
      roll: 0.0
    },
    // 4. High-altitude 3D Globe in Space (Image 3 reference match)
    globeView: {
      longitude: 80.0,
      latitude: 18.0,
      height: 12500000.0,
      heading: 0.0,
      pitch: -89.5,
      roll: 0.0
    }
  },
  imagery: {
    esriWorldImagery: {
      name: "Esri World Satellite",
      url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attribution: "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics"
    },
    osmStandard: {
      name: "OpenStreetMap Standard",
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: "© OpenStreetMap contributors"
    },
    cartoDark: {
      name: "CartoDB Dark Matter",
      url: "https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png",
      attribution: "© OpenStreetMap contributors, © CARTO"
    }
  },
  buildingStyle: {
    defaultColor: "#f8fafc",
    defaultAlpha: 0.92,
    outlineColor: "#38bdf8",
    outlineWidth: 2.0,
    selectedColor: "#f78166", // bright coral / amber highlight
    highlightGlow: "#388bfd"
  }
};
