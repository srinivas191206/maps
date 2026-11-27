import * as Cesium from 'cesium';
import { MAP_CONFIG } from '../config/mapConfig.js';
import { calculatePolygonCentroid, calculatePolygonArea } from '../utils/geoUtils.js';
import { createBuildingFacadeTexture, createSchematicFacadeTexture } from '../utils/textureGenerator.js';
import { highlightParcel } from './parcelsLayer.js';

let buildingsDataSource = null;
let labelsDataSource = null;
let detailDataSource = null; // for selected building details: balconies, rooftop water tank & elevator room
let selectedEntity = null;
let originalMaterial = null;
let originalOutlineColor = null;
let showOutlines = true;
let isExtruded = true;
let currentStyleMode = 'schematic'; // 'schematic' or 'photoreal'
let currentAlpha = 0.88;
let buildingEntitiesMap = new Map();
let onBuildingSelectedCallback = null;
let viewerInstance = null;

// Generate cached facade materials
let photorealTextureUrl = null;
let schematicTextureUrl = null;

export async function createBuildingsLayer(viewer, geojsonData, onSelectCallback) {
  viewerInstance = viewer;
  onBuildingSelectedCallback = onSelectCallback;

  if (buildingsDataSource) {
    viewer.dataSources.remove(buildingsDataSource, true);
  }
  if (labelsDataSource) {
    viewer.dataSources.remove(labelsDataSource, true);
  }
  if (detailDataSource) {
    viewer.dataSources.remove(detailDataSource, true);
  }

  buildingsDataSource = new Cesium.CustomDataSource('unified-3d-buildings');
  labelsDataSource = new Cesium.CustomDataSource('prominent-building-labels');
  detailDataSource = new Cesium.CustomDataSource('selected-building-details');
  buildingEntitiesMap.clear();

  // Create facade textures once
  if (!photorealTextureUrl) {
    photorealTextureUrl = createBuildingFacadeTexture({ floors: 6, windowsPerFloor: 8 });
  }
  if (!schematicTextureUrl) {
    schematicTextureUrl = createSchematicFacadeTexture();
  }

  const features = geojsonData.features || [];
  console.log(`Processing ${features.length} 3D architectural building models...`);

  features.forEach((feature, index) => {
    if (!feature.geometry || feature.geometry.type !== 'Polygon') return;
    const ring = feature.geometry.coordinates[0];
    if (!ring || ring.length < 3) return;

    const flatCoords = [];
    for (const pt of ring) {
      flatCoords.push(pt[0], pt[1]);
    }

    const props = feature.properties || {};
    const height = typeof props.height === 'number' && props.height > 0 ? props.height : 14.0;
    const centroid = props.centroid || calculatePolygonCentroid(feature.geometry.coordinates);
    const area = calculatePolygonArea(ring);
    const levels = props.levels || Math.max(1, Math.round(height / 3.5));

    // Facade color palette matching Image 1, 2, 3, 4
    let wallColorHex = '#334155'; // architectural dark slate
    let outlineColorHex = '#ffffff'; // clean white rim

    const name = props.name || '';
    if (name.includes('Cotton')) {
      wallColorHex = '#475569';
      outlineColorHex = '#fef08a';
    } else if (name.includes('Temple')) {
      wallColorHex = '#431407';
      outlineColorHex = '#f97316';
    } else if (name.includes('Technical Hub') || name.includes('T-Hub')) {
      wallColorHex = '#1e293b';
      outlineColorHex = '#38bdf8';
    }

    const baseColor = Cesium.Color.fromCssColorString(wallColorHex).withAlpha(currentAlpha);
    const outlineColor = Cesium.Color.fromCssColorString(outlineColorHex).withAlpha(0.9);

    const entityId = `building-${props.id || 'f'}-${index}`;
    if (buildingsDataSource.entities.getById(entityId)) return;

    const entity = buildingsDataSource.entities.add({
      id: entityId,
      name: props.name || `Building ${props.id || index}`,
      polygon: {
        hierarchy: Cesium.Cartesian3.fromDegreesArray(flatCoords),
        height: 0.0,
        extrudedHeight: isExtruded ? height : 0.0,
        material: baseColor,
        outline: showOutlines,
        outlineColor: outlineColor,
        outlineWidth: 2.0,
        shadows: Cesium.ShadowMode.ENABLED
      },
      properties: new Cesium.PropertyBag({
        id: props.id || index,
        name: props.name || `Building ${props.id || index}`,
        zone: props.zone || 'Kakinada District',
        buildingType: props.building || 'residential',
        height: height,
        heightSource: props.height_source || 'osm:estimated',
        levels: levels,
        description: props.description || '3D Cadastral Property Structure',
        centroid: centroid,
        area: area,
        ringCoordinates: ring,
        tags: props.tags || {}
      })
    });

    buildingEntitiesMap.set(entity.id, entity);

    // Prominent landmark labels (Cotton, Hanuman, T-Hub, Newton, etc.)
    const isProminent = props.name && (
      props.name.includes('Bhavan') ||
      props.name.includes('Temple') ||
      props.name.includes('Technical Hub') ||
      props.name.includes('Petroleum') ||
      props.name.includes('Aditya University') ||
      props.name.includes('Polytechnic') ||
      props.name.includes('Pharmacy') ||
      props.name.includes('Collectorate') ||
      props.name.includes('JNTU') ||
      props.name.includes('Port')
    );

    if (isProminent && centroid) {
      labelsDataSource.entities.add({
        id: `label-${entity.id}`,
        name: props.name,
        position: Cesium.Cartesian3.fromDegrees(centroid[0], centroid[1], height + 10),
        point: {
          pixelSize: 8,
          color: Cesium.Color.fromCssColorString('#38bdf8'),
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 3500)
        },
        label: {
          text: props.name.toUpperCase(),
          font: 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 3,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, -12),
          showBackground: true,
          backgroundColor: Cesium.Color.fromCssColorString('#0f172a').withAlpha(0.85),
          backgroundPadding: new Cesium.Cartesian2(6, 4),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 2500)
        }
      });
    }
  });

  await viewer.dataSources.add(buildingsDataSource);
  await viewer.dataSources.add(labelsDataSource);
  await viewer.dataSources.add(detailDataSource);
  setupBuildingPicker(viewer);

  console.log(`Rendered ${buildingsDataSource.entities.values.length} 3D architectural models.`);
  return {
    dataSource: buildingsDataSource,
    count: buildingsDataSource.entities.values.length
  };
}

function setupBuildingPicker(viewer) {
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

  handler.setInputAction((movement) => {
    const pickedObject = viewer.scene.pick(movement.position);

    if (Cesium.defined(pickedObject) && pickedObject.id) {
      let entity = pickedObject.id;
      if (entity.id && typeof entity.id === 'string' && entity.id.startsWith('label-')) {
        const targetId = entity.id.replace('label-', '');
        entity = buildingEntitiesMap.get(targetId) || entity;
      }
      if (entity && entity.polygon) {
        selectBuilding(entity, true);
        return;
      }
    }
    clearBuildingSelection();
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
}

export function selectBuilding(entity, shouldFlyTo = false) {
  if (selectedEntity === entity) return;

  // Restore previous entity
  if (selectedEntity && selectedEntity.polygon) {
    selectedEntity.polygon.material = originalMaterial;
    selectedEntity.polygon.outlineColor = originalOutlineColor;
    const prevLabel = labelsDataSource?.entities.getById(`label-${selectedEntity.id}`);
    if (prevLabel) prevLabel.show = true;
  }
  if (detailDataSource) {
    detailDataSource.entities.removeAll();
  }

  selectedEntity = entity;
  if (!selectedEntity || !selectedEntity.polygon) {
    highlightParcel(null);
    if (onBuildingSelectedCallback) onBuildingSelectedCallback(null);
    return;
  }

  // Hide label on selected building so roof utilities are crystal clear
  const curLabel = labelsDataSource?.entities.getById(`label-${selectedEntity.id}`);
  if (curLabel) curLabel.show = false;

  originalMaterial = selectedEntity.polygon.material;
  originalOutlineColor = selectedEntity.polygon.outlineColor;

  const rawProps = selectedEntity.properties;
  const buildingId = rawProps.id ? rawProps.id.getValue() : selectedEntity.id;
  const height = rawProps.height ? rawProps.height.getValue() : 16.0;
  const levels = rawProps.levels ? rawProps.levels.getValue() : 5;
  const centroid = rawProps.centroid ? rawProps.centroid.getValue() : [82.2450, 16.9850];
  const ring = rawProps.ringCoordinates ? rawProps.ringCoordinates.getValue() : [];

  // 1. Highlight selected building with architectural charcoal facade and white contours
  if (photorealTextureUrl) {
    selectedEntity.polygon.material = new Cesium.ImageMaterialProperty({
      image: photorealTextureUrl,
      repeat: new Cesium.Cartesian2(4.0, 1.0)
    });
  } else {
    selectedEntity.polygon.material = Cesium.Color.fromCssColorString('#282c35').withAlpha(0.98);
  }
  selectedEntity.polygon.outlineColor = Cesium.Color.WHITE;
  selectedEntity.polygon.outlineWidth = 2.5;

  // 2. Highlight Cadastral Parcel outline on ground
  highlightParcel(buildingId);

  // 3. Add Architectural Balconies & Rooftop Utilities (Images 2, 4 & user upload)
  if (ring && ring.length >= 3 && detailDataSource) {
    // A) White Roof Slab Cap sitting on top of walls
    const flatCoords = [];
    for (const pt of ring) {
      flatCoords.push(pt[0], pt[1]);
    }
    detailDataSource.entities.add({
      id: `roof-cap-${buildingId}`,
      polygon: {
        hierarchy: Cesium.Cartesian3.fromDegreesArray(flatCoords),
        height: height,
        extrudedHeight: height + 0.6,
        material: Cesium.Color.fromCssColorString('#ffffff'), // solid architectural white roof slab
        outline: true,
        outlineColor: Cesium.Color.fromCssColorString('#94a3b8'),
        outlineWidth: 2
      }
    });

    // B) Rooftop Elevator Penthouse (Cube) & Water Tank (Cylinder) with Antenna
    detailDataSource.entities.add({
      id: `rooftop-penthouse-${buildingId}`,
      position: Cesium.Cartesian3.fromDegrees(centroid[0] - 0.00003, centroid[1] + 0.00003, height + 2.0),
      box: {
        dimensions: new Cesium.Cartesian3(5.5, 4.5, 3.8),
        material: Cesium.Color.fromCssColorString('#64748b'),
        outline: true,
        outlineColor: Cesium.Color.fromCssColorString('#e2e8f0')
      }
    });

    detailDataSource.entities.add({
      id: `rooftop-tank-${buildingId}`,
      position: Cesium.Cartesian3.fromDegrees(centroid[0] + 0.00004, centroid[1] + 0.00003, height + 1.8),
      cylinder: {
        length: 3.2,
        topRadius: 2.0,
        bottomRadius: 2.0,
        material: Cesium.Color.fromCssColorString('#94a3b8'),
        outline: true,
        outlineColor: Cesium.Color.fromCssColorString('#cbd5e1')
      }
    });

    detailDataSource.entities.add({
      id: `rooftop-antenna-${buildingId}`,
      polyline: {
        positions: Cesium.Cartesian3.fromDegreesArrayHeights([
          centroid[0] - 0.00003, centroid[1] + 0.00003, height + 3.8,
          centroid[0] - 0.00003, centroid[1] + 0.00003, height + 6.2
        ]),
        width: 3.0,
        material: Cesium.Color.fromCssColorString('#cbd5e1')
      }
    });

    // C) Cantilever Floor Balcony Slabs (projecting white architectural slabs on floor levels)
    const floorH = height / levels;
    if (ring && ring.length >= 4) {
      const p0 = ring[0];
      const p1 = ring[1];
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        // Outward normal vector
        const nx = -dy / len * 0.000028; // ~3m protrusion
        const ny = dx / len * 0.000028;

        for (let fl = 1; fl < levels; fl++) {
          const slabZ = fl * floorH;
          const bStart = [p0[0] + dx * 0.08, p0[1] + dy * 0.08];
          const bEnd = [p0[0] + dx * 0.55, p0[1] + dy * 0.55];

          detailDataSource.entities.add({
            id: `balcony-${fl}-${buildingId}`,
            polygon: {
              hierarchy: Cesium.Cartesian3.fromDegreesArray([
                bStart[0], bStart[1],
                bEnd[0], bEnd[1],
                bEnd[0] + nx, bEnd[1] + ny,
                bStart[0] + nx, bStart[1] + ny
              ]),
              height: slabZ,
              extrudedHeight: slabZ + 0.5,
              material: Cesium.Color.WHITE,
              outline: true,
              outlineColor: Cesium.Color.fromCssColorString('#94a3b8'),
              outlineWidth: 1.5
            }
          });
        }
      }
    }
  }

  // 4. Smooth oblique camera framing on selection (Matches Gayatri Apartments in reference image)
  if (shouldFlyTo && viewerInstance && centroid) {
    const area = rawProps.area ? rawProps.area.getValue() : 1500;
    const maxDim = Math.max(Math.sqrt(area || 1500), 40);
    const offsetDist = Math.max(maxDim * 2.2, 140.0);
    const dLat = (offsetDist * 0.70) / 110574;
    const dLon = (offsetDist * 0.70) / (111320 * Math.cos(centroid[1] * Math.PI / 180));
    const camAlt = Math.max(offsetDist * 0.65, 80.0);

    viewerInstance.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(
        centroid[0] + dLon,
        centroid[1] - dLat,
        camAlt
      ),
      orientation: {
        heading: Cesium.Math.toRadians(315.0),
        pitch: Cesium.Math.toRadians(-22.0),
        roll: 0.0
      }
    });
  }

  // 5. Build ULPIN & Detailed Attributes Object
  const name = rawProps.name ? rawProps.name.getValue() : 'Building ' + buildingId;
  const isKakinada = (rawProps.zone ? rawProps.zone.getValue() : '').includes('Kakinada');
  const districtCode = isKakinada ? 'KKD' : 'EGD';
  const stateCode = 'AP';
  const sroCode = '3D26';
  const parcelNum = (Math.abs(Number(buildingId) || 1123) % 8999 + 1000).toString();
  const bldgNum = '001';

  const buildingData = {
    id: buildingId,
    name: name,
    zone: rawProps.zone ? rawProps.zone.getValue() : 'Kakinada District',
    buildingType: rawProps.buildingType ? rawProps.buildingType.getValue() : 'Residential',
    height: height,
    heightSource: rawProps.heightSource ? rawProps.heightSource.getValue() : 'osm:estimated',
    levels: levels,
    description: rawProps.description ? rawProps.description.getValue() : '',
    centroid: centroid,
    area: rawProps.area ? rawProps.area.getValue() : 1549.8,
    ringCoordinates: ring,
    ulpin: {
      state: stateCode,
      district: districtCode,
      sro: sroCode,
      parcel: parcelNum,
      bldg: bldgNum,
      fullCode: `${stateCode}-${districtCode}-${sroCode}-${parcelNum}-${bldgNum}`
    },
    address: `${parcelNum}/c, ${name}, ${isKakinada ? 'Kakinada Smart City' : 'Aditya Nagar, Surampalem'}, AP`,
    useType: name.includes('Bhavan') || name.includes('College') ? 'Educational' : 'Residential',
    occupancy: `${levels * 4} / ${levels * 4} units -- ~${levels * 14} residents`,
    builtUpArea: ((rawProps.area ? rawProps.area.getValue() : 350) * levels).toFixed(1)
  };

  if (onBuildingSelectedCallback) {
    onBuildingSelectedCallback(buildingData);
  }
}

export function clearBuildingSelection() {
  if (selectedEntity && selectedEntity.polygon) {
    selectedEntity.polygon.material = originalMaterial;
    selectedEntity.polygon.outlineColor = originalOutlineColor;
    const prevLabel = labelsDataSource?.entities.getById(`label-${selectedEntity.id}`);
    if (prevLabel) prevLabel.show = true;
    selectedEntity = null;
  }
  if (detailDataSource) {
    detailDataSource.entities.removeAll();
  }
  highlightParcel(null);
  if (onBuildingSelectedCallback) {
    onBuildingSelectedCallback(null);
  }
}

export function setBuildingStyle(mode) {
  currentStyleMode = mode;
  if (!buildingsDataSource) return;

  const entities = buildingsDataSource.entities.values;
  for (const entity of entities) {
    if (entity === selectedEntity) continue;
    if (entity.polygon) {
      if (mode === 'photoreal') {
        entity.polygon.material = new Cesium.ImageMaterialProperty({
          image: photorealTextureUrl,
          repeat: new Cesium.Cartesian2(3.0, 1.0)
        });
      } else {
        entity.polygon.material = Cesium.Color.fromCssColorString('#334155').withAlpha(currentAlpha);
      }
    }
  }
}

export function setBuildingTransparency(alphaPercent) {
  currentAlpha = Math.max(0.05, Math.min(1.0, alphaPercent / 100));
  if (!buildingsDataSource) return;

  const entities = buildingsDataSource.entities.values;
  for (const entity of entities) {
    if (entity === selectedEntity) continue;
    if (entity.polygon && currentStyleMode === 'schematic') {
      entity.polygon.material = Cesium.Color.fromCssColorString('#334155').withAlpha(currentAlpha);
    }
  }
}

export function setBuildingsVisibility(visible) {
  if (buildingsDataSource) buildingsDataSource.show = visible;
  if (labelsDataSource) labelsDataSource.show = visible;
  if (detailDataSource) detailDataSource.show = visible;
}

export function toggleBuildingExtrusion(enable) {
  isExtruded = enable;
  if (!buildingsDataSource) return;

  const entities = buildingsDataSource.entities.values;
  for (const entity of entities) {
    if (entity.polygon) {
      const h = entity.properties?.height ? entity.properties.height.getValue() : 14.0;
      entity.polygon.extrudedHeight = isExtruded ? h : 0;
    }
  }
}

export function toggleBuildingOutlines(enable) {
  showOutlines = enable;
  if (!buildingsDataSource) return;

  const entities = buildingsDataSource.entities.values;
  for (const entity of entities) {
    if (entity.polygon) {
      entity.polygon.outline = showOutlines;
    }
  }
}
