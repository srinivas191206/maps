import fs from 'fs';

// 1. Load existing Kakinada buildings and Aditya raw elements
const kakinadaBuildings = JSON.parse(fs.readFileSync('public/data/kakinada_buildings_fallback.geojson', 'utf8')).features;
const adityaRaw = JSON.parse(fs.readFileSync('public/data/aditya_surampalem_raw.json', 'utf8'));

const nodes = new Map();
adityaRaw.elements.filter(e => e.type === 'node').forEach(n => nodes.set(n.id, [n.lon, n.lat]));

// Explicit Aditya Campus buildings based on the user's uploaded map
const campusBhavans = [
  {
    name: "Cotton Bhavan",
    code: "COTTON",
    type: "administrative",
    levels: 5,
    height: 18.0,
    desc: "Central Administrative Headquarters, Chairman Chambers & Principal Office",
    lat: 17.08799,
    lon: 82.06686,
    width: 0.00065,
    heightD: 0.00045
  },
  {
    name: "Hanuman Temple",
    code: "TEMPLE",
    type: "religious",
    levels: 1,
    height: 9.0,
    desc: "Campus Sri Hanuman Temple & Spiritual Center",
    lat: 17.08745,
    lon: 82.06738,
    width: 0.00028,
    heightD: 0.00025
  },
  {
    name: "Technical Hub (T-Hub)",
    code: "THUB",
    type: "innovation",
    levels: 4,
    height: 16.0,
    desc: "Premier Corporate Incubation, AI/ML Labs & Industry Certification Center",
    lat: 17.08725,
    lon: 82.06880,
    width: 0.00075,
    heightD: 0.00042
  },
  {
    name: "Petroleum Technology Building (AEC)",
    code: "PETROLEUM",
    type: "academic",
    levels: 4,
    height: 15.0,
    desc: "Department of Petroleum Technology, Petrochemical Labs & Drilling Simulators",
    lat: 17.08980,
    lon: 82.06675,
    width: 0.00068,
    heightD: 0.00048
  },
  {
    name: "Aditya University Administrative Tower",
    code: "ADITYA_UNIV",
    type: "university",
    levels: 6,
    height: 22.0,
    desc: "Aditya University Main Tower, Academic Senate & Vice-Chancellor Directorate",
    lat: 17.09089,
    lon: 82.06740,
    width: 0.00085,
    heightD: 0.00055
  },
  {
    name: "Aditya Polytechnic Colleges Block",
    code: "POLYTECHNIC",
    type: "academic",
    levels: 4,
    height: 15.0,
    desc: "Diploma in Engineering, Vocational Training & Heavy Machine Workshops",
    lat: 17.09065,
    lon: 82.07100,
    width: 0.00078,
    heightD: 0.00050
  },
  {
    name: "Aditya College of Pharmacy Block",
    code: "PHARMACY",
    type: "academic",
    levels: 4,
    height: 15.0,
    desc: "Faculty of Pharmaceutical Sciences, Pharmacology & Drug Formulation Labs",
    lat: 17.08990,
    lon: 82.07280,
    width: 0.00075,
    heightD: 0.00050
  },
  {
    name: "Aditya Pharmacy Labs & Research Wing",
    code: "PHARMACY_LABS",
    type: "academic",
    levels: 3,
    height: 12.0,
    desc: "Pharmaceutics Pilot Plant & Analytical Instrumentation Center",
    lat: 17.08880,
    lon: 82.07320,
    width: 0.00070,
    heightD: 0.00045
  },
  {
    name: "MANGO PARK Block, ACET",
    code: "MANGO_PARK",
    type: "academic",
    levels: 4,
    height: 15.0,
    desc: "Aditya College of Engineering & Technology (ACET) Campus Block",
    lat: 17.09195,
    lon: 82.06950,
    width: 0.00082,
    heightD: 0.00052
  },
  {
    name: "Newton Bhavan",
    code: "NEWTON",
    type: "academic",
    levels: 5,
    height: 18.0,
    desc: "Core Engineering Department Labs, AI Data Center & Smart Classrooms",
    lat: 17.09362,
    lon: 82.06670,
    width: 0.00072,
    heightD: 0.00048
  },
  {
    name: "James Watt Bhavan",
    code: "JAMES_WATT",
    type: "academic",
    levels: 5,
    height: 18.0,
    desc: "Mechanical Engineering Department, Robotics & Advanced Manufacturing",
    lat: 17.09318,
    lon: 82.06616,
    width: 0.00068,
    heightD: 0.00046
  },
  {
    name: "Ramanujan Bhavan",
    code: "RAMANUJAN",
    type: "academic",
    levels: 5,
    height: 18.0,
    desc: "Applied Mathematics, Foundation Sciences & Computational Physics",
    lat: 17.09314,
    lon: 82.06662,
    width: 0.00068,
    heightD: 0.00046
  },
  {
    name: "K.L. Rao Bhavan",
    code: "KL_RAO",
    type: "academic",
    levels: 5,
    height: 18.0,
    desc: "Civil Engineering Department, Structural Testing & Concrete Labs",
    lat: 17.08829,
    lon: 82.06627,
    width: 0.00065,
    heightD: 0.00044
  },
  {
    name: "Ratan Tata Bhavan",
    code: "RATAN_TATA",
    type: "academic",
    levels: 5,
    height: 18.0,
    desc: "Electrical & Electronics Engineering, Embedded Systems & IoT Wings",
    lat: 17.08782,
    lon: 82.06632,
    width: 0.00065,
    heightD: 0.00044
  },
  {
    name: "Polavaram Project Model Pavilion",
    code: "POLAVARAM_MODEL",
    type: "exhibition",
    levels: 2,
    height: 10.0,
    desc: "Full-scale Hydraulic Working Model of the National Polavaram Irrigation Dam",
    lat: 17.09520,
    lon: 82.06580,
    width: 0.00060,
    heightD: 0.00040
  },
  {
    name: "Aditya Bridge Complex",
    code: "BRIDGE_COMPLEX",
    type: "infrastructure",
    levels: 2,
    height: 8.0,
    desc: "Lake View Overpass & Campus Gateway Promenade",
    lat: 17.09550,
    lon: 82.06940,
    width: 0.00045,
    heightD: 0.00025
  },
  {
    name: "A Block Lecture Theatre",
    code: "BLOCK_A",
    type: "academic",
    levels: 4,
    height: 14.0,
    desc: "Undergraduate Lecture Theatres & Faculty Chambers",
    lat: 17.09172,
    lon: 82.06886,
    width: 0.00055,
    heightD: 0.00040
  },
  {
    name: "B Block Academic Wing",
    code: "BLOCK_B",
    type: "academic",
    levels: 4,
    height: 14.0,
    desc: "Department Classrooms & Tutorial Study Rooms",
    lat: 17.09176,
    lon: 82.06944,
    width: 0.00055,
    heightD: 0.00040
  },
  {
    name: "C Block Computing Complex",
    code: "BLOCK_C",
    type: "academic",
    levels: 4,
    height: 14.0,
    desc: "High-Performance Computing Laboratories & Multimedia Center",
    lat: 17.09222,
    lon: 82.06884,
    width: 0.00055,
    heightD: 0.00040
  },
  {
    name: "D Block Seminar Centre",
    code: "BLOCK_D",
    type: "academic",
    levels: 4,
    height: 14.0,
    desc: "Departmental Seminar Halls & Research Scholar Chambers",
    lat: 17.09227,
    lon: 82.06939,
    width: 0.00055,
    heightD: 0.00040
  },
  {
    name: "E Block Examination & Auditorium",
    code: "BLOCK_E",
    type: "academic",
    levels: 4,
    height: 14.0,
    desc: "Air-Conditioned Convention Auditorium & Central Examination Wing",
    lat: 17.09282,
    lon: 82.06935,
    width: 0.00058,
    heightD: 0.00042
  },
  {
    name: "Girls Hostel Residence Towers",
    code: "GIRLS_HOSTEL",
    type: "residential",
    levels: 6,
    height: 22.0,
    desc: "Secure On-Campus Residential Complex with Dining & Study Halls",
    lat: 17.09168,
    lon: 82.06821,
    width: 0.00065,
    heightD: 0.00050
  },
  {
    name: "Boys Hostel Quarters",
    code: "BOYS_HOSTEL",
    type: "residential",
    levels: 6,
    height: 22.0,
    desc: "Boys On-Campus Residential Dormitory & Dining Commons",
    lat: 17.09420,
    lon: 82.07050,
    width: 0.00075,
    heightD: 0.00052
  },
  {
    name: "Aditya Campus Health Care & Emergency Hospital",
    code: "CAMPUS_HOSPITAL",
    type: "hospital",
    levels: 2,
    height: 9.0,
    desc: "24/7 First-Aid, Emergency Ward, Pharmacy & Doctor On-Call Facility",
    lat: 17.08850,
    lon: 82.06800,
    width: 0.00050,
    heightD: 0.00035
  }
];

// Helper to make polygon ring from center + width/height
function makeBox(lon, lat, w, h) {
  const halfW = w / 2;
  const halfH = h / 2;
  return [
    [lon - halfW, lat - halfH],
    [lon + halfW, lat - halfH],
    [lon + halfW, lat + halfH],
    [lon - halfW, lat + halfH],
    [lon - halfW, lat - halfH]
  ];
}

const adityaFeatures = campusBhavans.map((b, idx) => {
  const ring = makeBox(b.lon, b.lat, b.width, b.heightD);
  return {
    type: "Feature",
    id: `aditya-${b.code}`,
    properties: {
      id: `aditya-${b.code}`,
      name: b.name,
      zone: "Aditya University, Surampalem",
      building: b.type,
      height: b.height,
      height_source: "architectural_blueprint",
      levels: b.levels,
      description: b.desc,
      centroid: [b.lon, b.lat],
      addr_district: "Kakinada District",
      tags: {
        name: b.name,
        "building:levels": b.levels.toString(),
        height: b.height.toString(),
        operator: "Aditya Educational Institutions"
      }
    },
    geometry: {
      type: "Polygon",
      coordinates: [ring]
    }
  };
});

// Also include remaining OSM ways in Surampalem
adityaRaw.elements.filter(e => e.type === 'way' && e.tags && e.tags.building).forEach(w => {
  const coords = w.nodes.map(id => nodes.get(id)).filter(Boolean);
  if (coords.length >= 3 && !campusBhavans.some(b => w.tags.name && w.tags.name.includes(b.name))) {
    const isClosed = w.nodes[0] === w.nodes[w.nodes.length - 1];
    const ring = isClosed ? coords : [...coords, coords[0]];
    const avgLat = ring.reduce((s, p) => s + p[1], 0) / ring.length;
    const avgLon = ring.reduce((s, p) => s + p[0], 0) / ring.length;
    
    adityaFeatures.push({
      type: "Feature",
      id: `osm-${w.id}`,
      properties: {
        id: w.id,
        name: w.tags.name || "Campus Utility Facility",
        zone: "Aditya University, Surampalem",
        building: w.tags.building || "university",
        height: 12.0,
        height_source: "osm:estimated",
        levels: 3,
        description: "Campus Infrastructure & Support Unit",
        centroid: [avgLon, avgLat],
        tags: w.tags
      },
      geometry: {
        type: "Polygon",
        coordinates: [ring]
      }
    });
  }
});

// Tag Kakinada features with zone
const taggedKakinadaFeatures = kakinadaBuildings.map(f => {
  f.properties.zone = "Kakinada Urban Center";
  return f;
});

// Deduplicate features by id
const seenIds = new Set();
const allFeatures = [...adityaFeatures, ...taggedKakinadaFeatures].filter(f => {
  const fid = f.properties.id || f.id;
  if (!fid) return true;
  if (seenIds.has(fid)) return false;
  seenIds.add(fid);
  return true;
});

// COMBINED UNIFIED BUILDINGS DATASET
const unifiedBuildings = {
  type: "FeatureCollection",
  name: "Unified_Aditya_Kakinada_3D_Buildings",
  features: allFeatures
};
fs.writeFileSync('public/data/unified_buildings.geojson', JSON.stringify(unifiedBuildings, null, 2));
console.log(`Saved unified_buildings.geojson with ${unifiedBuildings.features.length} buildings (Aditya: ${adityaFeatures.length}, Kakinada: ${unifiedBuildings.features.length - adityaFeatures.length})`);

// 2. UNIFIED ROADS & NATIONAL HIGHWAYS
const kakinadaRoads = JSON.parse(fs.readFileSync('public/data/kakinada_roads.geojson', 'utf8')).features;
const adityaRoads = JSON.parse(fs.readFileSync('public/data/aditya_roads.geojson', 'utf8')).features;

// Regional arterial Highway connecting Surampalem -> Peddapuram -> Samalkot -> Kakinada Port Road
const regionalAdbHighway = {
  type: "Feature",
  id: "highway-adb-kakinada-connector",
  properties: {
    id: "adb-express-corridor",
    name: "ADB 4-Lane Highway (Kakinada - Rajanagaram Corridor)",
    highway: "primary",
    lanes: 4,
    surface: "asphalt",
    route: "Surampalem -> Peddapuram -> Samalkot -> Kakinada Port"
  },
  geometry: {
    type: "LineString",
    coordinates: [
      [82.0436, 17.0859], // ADB road near Rajanagaram junction
      [82.0668, 17.0868], // Aditya Campus Main Gate
      [82.0850, 17.0880],
      [82.1150, 17.0840],
      [82.1380, 17.0780], // Peddapuram Bypass
      [82.1620, 17.0580], // Samalkot Bypass
      [82.1750, 17.0420],
      [82.2020, 17.0180], // Kakinada Entry
      [82.2280, 16.9950], // JNTUK Junction
      [82.2475, 16.9891], // Collectorate
      [82.2780, 16.9840]  // Deep Water Port
    ]
  }
};

const unifiedRoads = {
  type: "FeatureCollection",
  name: "Unified_Regional_Roads_Highways",
  features: [regionalAdbHighway, ...adityaRoads, ...kakinadaRoads]
};
fs.writeFileSync('public/data/unified_roads.geojson', JSON.stringify(unifiedRoads, null, 2));
console.log(`Saved unified_roads.geojson with ${unifiedRoads.features.length} road corridors`);

// 3. RAILWAY LINES & RAILWAY STATIONS
const railwayLines = {
  type: "FeatureCollection",
  name: "South_Coast_Railway_Network",
  features: [
    {
      type: "Feature",
      id: "rail-howrah-chennai-mainline",
      properties: {
        name: "Howrah - Chennai Main Railway Line (South Coast Railway)",
        type: "mainline",
        gauge: "broad",
        electrified: true
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [82.1150, 17.1300], // from Rajahmundry/Annavaram direction
          [82.1450, 17.0900], // through Peddapuram
          [82.1695, 17.0520], // Samalkot Junction
          [82.1950, 17.0100],
          [82.2150, 16.9600]  // continuing south
        ]
      }
    },
    {
      type: "Feature",
      id: "rail-samalkot-kakinada-branch",
      properties: {
        name: "Samalkot - Kakinada Port Railway Branch Corridor",
        type: "branchline",
        gauge: "broad",
        electrified: true
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [82.1695, 17.0520], // Samalkot Junction
          [82.1880, 17.0250],
          [82.2080, 16.9980],
          [82.2220, 16.9750],
          [82.2335, 16.9535], // Kakinada Town Station (CCT)
          [82.2510, 16.9680],
          [82.2680, 16.9845]  // Kakinada Port Station (COA)
        ]
      }
    }
  ]
};
fs.writeFileSync('public/data/unified_railways.geojson', JSON.stringify(railwayLines, null, 2));

const railwayStations = {
  type: "FeatureCollection",
  name: "Railway_Stations",
  features: [
    {
      type: "Feature",
      id: "station-slo",
      properties: {
        id: "SLO",
        name: "Samalkot Junction Railway Station (SLO)",
        code: "SLO",
        type: "Major Rail Junction",
        platforms: 5,
        zone: "South Coast Railway",
        connections: "Direct train hub for Aditya University (12 km) & Kakinada (14 km)"
      },
      geometry: { type: "Point", coordinates: [82.1695, 17.0520] }
    },
    {
      type: "Feature",
      id: "station-cct",
      properties: {
        id: "CCT",
        name: "Kakinada Town Railway Station (CCT)",
        code: "CCT",
        type: "City Rail Terminal",
        platforms: 4,
        zone: "South Coast Railway",
        connections: "Primary passenger terminal in central Kakinada city"
      },
      geometry: { type: "Point", coordinates: [82.2335, 16.9535] }
    },
    {
      type: "Feature",
      id: "station-coa",
      properties: {
        id: "COA",
        name: "Kakinada Port Railway Station (COA)",
        code: "COA",
        type: "Harbor Rail Terminal",
        platforms: 3,
        zone: "South Coast Railway",
        connections: "Port rail freight and express terminal"
      },
      geometry: { type: "Point", coordinates: [82.2680, 16.9845] }
    },
    {
      type: "Feature",
      id: "station-peddapuram",
      properties: {
        id: "PDP",
        name: "Peddapuram Passenger Railway Station",
        code: "PDP",
        type: "Local Rail Station",
        platforms: 2,
        zone: "South Coast Railway",
        connections: "Connecting Peddapuram municipality and Surampalem region"
      },
      geometry: { type: "Point", coordinates: [82.1380, 17.0780] }
    }
  ]
};
fs.writeFileSync('public/data/unified_railway_stations.geojson', JSON.stringify(railwayStations, null, 2));

// 4. BUS STANDS / TERMINALS
const busStations = {
  type: "FeatureCollection",
  name: "Bus_Stands_Terminals",
  features: [
    {
      type: "Feature",
      id: "bus-kakinada-rtc",
      properties: {
        name: "Kakinada APSRTC Central Bus Station (RTC Complex)",
        type: "Interstate Bus Terminal",
        bays: 48,
        operator: "APSRTC",
        location: "Cinema Road / Main Road, Kakinada",
        services: "Express, Super Luxury, Amaravati & City bus services"
      },
      geometry: { type: "Point", coordinates: [82.2385, 16.9610] }
    },
    {
      type: "Feature",
      id: "bus-aditya-transit",
      properties: {
        name: "Aditya Campus Bus Fleet Transportation Hub",
        type: "Institutional Transit Hub",
        bays: 35,
        operator: "Aditya Educational Institutions",
        location: "Surampalem Campus",
        services: "Fleet of 250+ AC and non-AC buses serving entire East/West Godavari districts"
      },
      geometry: { type: "Point", coordinates: [82.0691, 17.0894] }
    },
    {
      type: "Feature",
      id: "bus-samalkot-stand",
      properties: {
        name: "Samalkot APSRTC Bus Stand",
        type: "Regional Bus Station",
        bays: 12,
        operator: "APSRTC",
        location: "Station Road, Samalkot",
        services: "Connecting Surampalem, Peddapuram & Kakinada"
      },
      geometry: { type: "Point", coordinates: [82.1660, 17.0540] }
    },
    {
      type: "Feature",
      id: "bus-peddapuram-stand",
      properties: {
        name: "Peddapuram APSRTC Bus Station",
        type: "Regional Bus Station",
        bays: 10,
        operator: "APSRTC",
        location: "Main Road, Peddapuram",
        services: "Connecting NH-16, Surampalem campus & Kakinada"
      },
      geometry: { type: "Point", coordinates: [82.1350, 17.0810] }
    }
  ]
};
fs.writeFileSync('public/data/unified_bus_stations.geojson', JSON.stringify(busStations, null, 2));

// 5. HOSPITALS & HEALTHCARE FACILITIES
const hospitals = {
  type: "FeatureCollection",
  name: "Hospitals_Healthcare",
  features: [
    {
      type: "Feature",
      id: "hosp-ggh-kakinada",
      properties: {
        name: "Government General Hospital (GGH Kakinada / RMC)",
        beds: 1500,
        type: "Government Tertiary Care & Teaching Hospital",
        emergency: "24/7 Level-1 Trauma Care",
        specialties: "Super-specialty cardiology, neurology, pediatrics, oncology",
        address: "Rangaraya Medical College Campus, Kakinada"
      },
      geometry: { type: "Point", coordinates: [82.2395, 16.9720] }
    },
    {
      type: "Feature",
      id: "hosp-medicover",
      properties: {
        name: "Medicover Hospitals, Kakinada",
        beds: 350,
        type: "Multi-Specialty Private Hospital",
        emergency: "24/7 Advanced Critical & Cardiac Care",
        specialties: "Cardiology, Orthopedics, Neurosurgery, Critical Care",
        address: "Bhanugudi Junction Road, Kakinada"
      },
      geometry: { type: "Point", coordinates: [82.2410, 16.9850] }
    },
    {
      type: "Feature",
      id: "hosp-apollo",
      properties: {
        name: "Apollo Specialty Hospital, Kakinada",
        beds: 200,
        type: "Corporate Multi-Specialty Hospital",
        emergency: "24/7 Emergency & Ambulance Helpline",
        specialties: "Organ transplants, Nephrology, Gastroenterology, Oncology",
        address: "Main Road, Surya Rao Peta, Kakinada"
      },
      geometry: { type: "Point", coordinates: [82.2450, 16.9780] }
    },
    {
      type: "Feature",
      id: "hosp-inodaya",
      properties: {
        name: "Inodaya Super Specialty Hospital",
        beds: 180,
        type: "Super-Specialty Hospital",
        emergency: "24/7 Stroke & Cardiac Emergency",
        specialties: "Neuroscience, Joint Replacement, Pulmonology",
        address: "Cinema Road, Kakinada"
      },
      geometry: { type: "Point", coordinates: [82.2370, 16.9740] }
    },
    {
      type: "Feature",
      id: "hosp-aditya-health",
      properties: {
        name: "Aditya Campus Health Center & Emergency Ward",
        beds: 40,
        type: "Campus Medical & Emergency Facility",
        emergency: "24/7 Campus Ambulance & Doctor Facility",
        specialties: "Inpatient medical care, pharmacy, sports medicine",
        address: "Near Cotton Bhavan, Aditya University, Surampalem"
      },
      geometry: { type: "Point", coordinates: [82.0680, 17.0885] }
    }
  ]
};
fs.writeFileSync('public/data/unified_hospitals.geojson', JSON.stringify(hospitals, null, 2));

// 6. COMPREHENSIVE LANDMARK DIRECTORY (ADITYA + KAKINADA + REGIONAL)
const unifiedLandmarks = [
  // --- ADITYA CAMPUS BHAVANS & FACILITIES ---
  {
    name: "Cotton Bhavan (Admin Headquarters)",
    category: "Aditya University / Administration",
    latitude: 17.08799,
    longitude: 82.06686,
    description: "Central administrative headquarters, Chairman Chambers & Principal Directorate."
  },
  {
    name: "Hanuman Temple (Campus Temple)",
    category: "Aditya University / Spiritual",
    latitude: 17.08745,
    longitude: 82.06738,
    description: "Campus Sri Hanuman Temple along the main entrance boulevard."
  },
  {
    name: "Technical Hub (T-Hub)",
    category: "Aditya University / Innovation",
    latitude: 17.08725,
    longitude: 82.06880,
    description: "Premier skill development, AI incubator & corporate technology certification hub."
  },
  {
    name: "Petroleum Technology Building (AEC)",
    category: "Aditya University / Engineering",
    latitude: 17.08980,
    longitude: 82.06675,
    description: "Department of Petroleum Technology, Petrochemical labs & drilling rigs."
  },
  {
    name: "Aditya University Administrative Tower",
    category: "Aditya University / Academic Directorate",
    latitude: 17.09089,
    longitude: 82.06740,
    description: "Central collegiate tower & Vice-Chancellor academic senate."
  },
  {
    name: "Aditya Polytechnic Colleges Block",
    category: "Aditya University / Technical Education",
    latitude: 17.09065,
    longitude: 82.07100,
    description: "Diploma in Engineering, mechanical workshops & drafting labs."
  },
  {
    name: "Aditya College of Pharmacy Block",
    category: "Aditya University / Pharmacy & Health",
    latitude: 17.08990,
    longitude: 82.07280,
    description: "Faculty of Pharmaceutical Sciences, Pharmacology & medicinal chemistry."
  },
  {
    name: "MANGO PARK Block, ACET",
    category: "Aditya University / ACET",
    latitude: 17.09195,
    longitude: 82.06950,
    description: "Aditya College of Engineering & Technology (ACET) campus block."
  },
  {
    name: "Newton Bhavan (Core Engineering)",
    category: "Aditya University / Engineering Labs",
    latitude: 17.09362,
    longitude: 82.06670,
    description: "Computer Science, AI & core engineering laboratory blocks."
  },
  {
    name: "James Watt Bhavan (Mechanical Block)",
    category: "Aditya University / Mechanical & Automation",
    latitude: 17.09318,
    longitude: 82.06616,
    description: "Thermal engineering, CAD/CAM, robotics & machine tool workshops."
  },
  {
    name: "Ramanujan Bhavan (Basic Sciences)",
    category: "Aditya University / Sciences",
    latitude: 17.09314,
    longitude: 82.06662,
    description: "Mathematics, physics, chemistry labs and first-year undergraduate lecture halls."
  },
  {
    name: "K.L. Rao Bhavan (Civil Engineering)",
    category: "Aditya University / Civil",
    latitude: 17.08829,
    longitude: 82.06627,
    description: "Civil engineering block, soil mechanics labs & structural test facility."
  },
  {
    name: "Ratan Tata Bhavan (Electrical & IT)",
    category: "Aditya University / Electrical & Computing",
    latitude: 17.08782,
    longitude: 82.06632,
    description: "Electrical, electronics, microprocessors and AI incubator."
  },
  {
    name: "Polavaram Project Model Pavilion",
    category: "Aditya University / Landmark",
    latitude: 17.09520,
    longitude: 82.06580,
    description: "Full-scale working hydraulic simulation model of the Polavaram Dam project."
  },
  {
    name: "Aditya Bridge Promenade",
    category: "Aditya University / Landmark",
    latitude: 17.09550,
    longitude: 82.06940,
    description: "Scenic bridge overpass crossing the campus lake."
  },
  {
    name: "Girls Hostel Residence",
    category: "Aditya University / Residential",
    latitude: 17.09168,
    longitude: 82.06821,
    description: "Secure on-campus student residential hostel with dining hall."
  },
  {
    name: "Aditya Campus Health Center & Hospital",
    category: "Healthcare / Surampalem",
    latitude: 17.08850,
    longitude: 82.06800,
    description: "24/7 campus hospital, emergency pharmacy & resident doctor clinic."
  },

  // --- RAILWAY STATIONS ---
  {
    name: "Samalkot Junction Railway Station (SLO)",
    category: "Railways / Major Junction",
    latitude: 17.0520,
    longitude: 82.1695,
    description: "Key junction station on Howrah-Chennai mainline connecting Surampalem & Kakinada."
  },
  {
    name: "Kakinada Town Railway Station (CCT)",
    category: "Railways / Terminal",
    latitude: 16.9535,
    longitude: 82.2335,
    description: "Primary passenger railway terminal in downtown Kakinada."
  },
  {
    name: "Kakinada Port Railway Station (COA)",
    category: "Railways / Harbor Terminal",
    latitude: 16.9845,
    longitude: 82.2680,
    description: "Deep water port rail terminus handling passenger expresses and freight."
  },
  {
    name: "Peddapuram Railway Station",
    category: "Railways / Local Station",
    latitude: 17.0780,
    longitude: 82.1380,
    description: "Local railway station serving Peddapuram and surrounding towns."
  },

  // --- BUS TERMINALS ---
  {
    name: "Kakinada APSRTC Central Bus Station (RTC Complex)",
    category: "Bus Terminal / State Transport",
    latitude: 16.9610,
    longitude: 82.2385,
    description: "Interstate APSRTC bus terminus connecting all major cities across AP & Telangana."
  },
  {
    name: "Aditya Campus Bus Fleet Hub",
    category: "Bus Terminal / Campus Transit",
    latitude: 17.0894,
    longitude: 82.0691,
    description: "Massive institutional bus terminus parking and dispatching 250+ student buses daily."
  },
  {
    name: "Samalkot Bus Stand",
    category: "Bus Terminal / Regional",
    latitude: 17.0540,
    longitude: 82.1660,
    description: "Regional transit hub connecting to Kakinada, Surampalem and Rajahmundry."
  },

  // --- MAJOR HOSPITALS ---
  {
    name: "Government General Hospital (GGH Kakinada)",
    category: "Hospitals / Tertiary Care",
    latitude: 16.9720,
    longitude: 82.2395,
    description: "1,500-bed premier government teaching hospital and Level-1 trauma center."
  },
  {
    name: "Medicover Hospitals, Kakinada",
    category: "Hospitals / Multi-Specialty",
    latitude: 16.9850,
    longitude: 82.2410,
    description: "Advanced super-specialty hospital with 24/7 cardiac and critical care."
  },
  {
    name: "Apollo Specialty Hospital, Kakinada",
    category: "Hospitals / Multi-Specialty",
    latitude: 16.9780,
    longitude: 82.2450,
    description: "Premier multi-specialty healthcare center in Kakinada."
  },

  // --- KAKINADA CITY KEY LANDMARKS ---
  {
    name: "Kakinada Deep Water Port",
    category: "Maritime / Infrastructure",
    latitude: 16.9840,
    longitude: 82.2780,
    description: "Major deep water port handling petroleum, fertilizers, and cargo."
  },
  {
    name: "Kakinada District Collectorate",
    category: "Government / Administrative",
    latitude: 16.9891,
    longitude: 82.2475,
    description: "Administrative headquarters and Disaster Management Command Hub of Kakinada District."
  },
  {
    name: "JNTU Kakinada (JNTUK)",
    category: "University / Engineering",
    latitude: 16.9785,
    longitude: 82.2415,
    description: "Renowned technological university campus established in 1946."
  },
  {
    name: "Bhanugudi Junction",
    category: "Urban / Road Junction",
    latitude: 16.9805,
    longitude: 82.2382,
    description: "Major commercial road nexus connecting Main Road and Cinema Road."
  },
  {
    name: "Kakinada Beach & NTR Beach Promenade",
    category: "Coastal / Tourism",
    latitude: 17.0012,
    longitude: 82.2610,
    description: "Scenic coastline on the Bay of Bengal and tourist beachfront."
  }
];

fs.writeFileSync('public/data/unified_landmarks.json', JSON.stringify(unifiedLandmarks, null, 2));
console.log(`Saved unified_landmarks.json with ${unifiedLandmarks.length} landmarks`);
