/**
 * HERO 3D GIS - Map Configuration
 * Focus: Aditya Educational Institutions, Surampalem & Kakinada
 */

export const MAP_CONFIG = {
  appName: "HERO 3D GIS",
  subtitle: "Aditya University & Kakinada Command Center",
  aoi: {
    // Default active AOI: Aditya Surampalem Campus
    aditya: {
      id: "aditya",
      name: "Aditya Educational Institutions, Surampalem",
      location: "Surampalem, Gandepalli Mandal, AP",
      center: {
        latitude: 17.0910,
        longitude: 82.0672,
        height: 620.0
      },
      camera: {
        longitude: 82.0670,
        latitude: 17.0825, // looking from the South-SouthWest towards Cotton Bhavan and Newton Bhavan
        height: 720.0,
        heading: 358.0,    // looking North across the campus
        pitch: -32.0,      // crisp oblique 3D view
        roll: 0.0
      },
      crs: "EPSG:4326 (WGS 84)",
      dataPaths: {
        buildings: "/data/aditya_buildings.geojson",
        roads: "/data/aditya_roads.geojson",
        amenities: "/data/aditya_amenities.geojson",
        landmarks: "/data/aditya_landmarks.json"
      }
    },
    // Regional Kakinada City Corridor
    kakinada: {
      id: "kakinada",
      name: "Kakinada Urban Corridor, Andhra Pradesh",
      location: "Kakinada District, AP",
      center: {
        latitude: 16.9891,
        longitude: 82.2475,
        height: 1400.0
      },
      camera: {
        longitude: 82.2450,
        latitude: 16.9740,
        height: 1400.0,
        heading: 8.0,
        pitch: -38.0,
        roll: 0.0
      },
      crs: "EPSG:4326 (WGS 84)",
      dataPaths: {
        buildings: "/data/kakinada_buildings_fallback.geojson",
        roads: "/data/kakinada_roads.geojson",
        water: "/data/kakinada_water.geojson",
        landmarks: "/data/kakinada_landmarks.json"
      }
    }
  },
  camera: {
    // Initial camera: Aditya Surampalem 3D Campus Oblique View
    campusView: {
      longitude: 82.0675,
      latitude: 17.0845,
      height: 850.0,
      heading: 2.0,
      pitch: -52.0,
      roll: 0.0
    },
    // Full 3D Earth Globe view (Image 3 reference match)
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
    defaultColor: "#f0f6fc",
    defaultAlpha: 0.92,
    outlineColor: "#38bdf8",
    outlineWidth: 2.0,
    selectedColor: "#f78166", // bright coral / amber highlight
    highlightGlow: "#388bfd"
  }
};
