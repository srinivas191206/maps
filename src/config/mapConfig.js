/**
 * HERO 3D GIS - Map Configuration
 * Focus: Kakinada, Andhra Pradesh, India
 */

export const MAP_CONFIG = {
  appName: "HERO 3D GIS",
  subtitle: "Kakinada Command Center",
  aoi: {
    name: "Kakinada, Andhra Pradesh",
    district: "Kakinada District",
    country: "India",
    center: {
      latitude: 16.9891,
      longitude: 82.2475,
      height: 1400.0
    },
    crs: "EPSG:4326 (WGS 84)",
    verticalDatum: "EGM96 / Orthometric (metres)"
  },
  camera: {
    // Initial oblique city perspective (elevated view directly framing the Kakinada urban core & coastline)
    cityView: {
      longitude: 82.2450,
      latitude: 16.9740,
      height: 1400.0,
      heading: 8.0,    // slightly North-NorthEast towards port/coast
      pitch: -38.0,    // clear oblique tilt showing both ground and skyline
      roll: 0.0
    },
    // High-altitude 3D Globe view (matching the reference image showing the Earth sphere in space)
    globeView: {
      longitude: 80.0,
      latitude: 18.0,
      height: 12500000.0, // 12,500 km altitude showing Earth curvature & space
      heading: 0.0,
      pitch: -89.5,
      roll: 0.0
    },
    closeBuildingView: {
      height: 450.0,
      pitch: -40.0
    }
  },
  imagery: {
    esriWorldImagery: {
      name: "Esri World Satellite",
      url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attribution: "Tiles © Esri — Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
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
  terrain: {
    defaultSource: "CesiumWorldTerrain",
    fallbackSource: "Ellipsoid"
  },
  dataPaths: {
    buildings: "/data/kakinada_buildings_fallback.geojson",
    roads: "/data/kakinada_roads.geojson",
    water: "/data/kakinada_water.geojson",
    landmarks: "/data/kakinada_landmarks.json"
  },
  buildingStyle: {
    defaultColor: "#f0f6fc",
    defaultAlpha: 0.90,
    outlineColor: "#38bdf8",
    outlineWidth: 2.0,
    selectedColor: "#f78166", // bright coral / amber highlight
    highlightGlow: "#388bfd"
  }
};
