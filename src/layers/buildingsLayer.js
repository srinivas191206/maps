import * as Cesium from 'cesium';
import { MAP_CONFIG } from '../config/mapConfig.js';
import { calculatePolygonCentroid, calculatePolygonArea } from '../utils/geoUtils.js';

let buildingsDataSource = null;
let selectedEntity = null;
let originalMaterial = null;
let originalOutlineColor = null;
let showOutlines = true;
let isExtruded = true;
let buildingEntitiesMap = new Map();
let onBuildingSelectedCallback = null;

export async function createBuildingsLayer(viewer, geojsonData, onSelectCallback) {
  onBuildingSelectedCallback = onSelectCallback;
  
  if (buildingsDataSource) {
    viewer.dataSources.remove(buildingsDataSource, true);
  }

  buildingsDataSource = new Cesium.CustomDataSource('kakinada-3d-buildings');
  buildingEntitiesMap.clear();

  const features = geojsonData.features || [];
  console.log(`Processing ${features.length} building footprints for 3D extrusion...`);

  const baseColor = Cesium.Color.fromCssColorString(MAP_CONFIG.buildingStyle.defaultColor).withAlpha(0.88);
  const outlineColor = Cesium.Color.fromCssColorString(MAP_CONFIG.buildingStyle.outlineColor).withAlpha(0.65);

  features.forEach((feature, index) => {
    if (!feature.geometry || feature.geometry.type !== 'Polygon') return;
    const ring = feature.geometry.coordinates[0];
    if (!ring || ring.length < 3) return;

    // Flatten coordinates for Cartesian3.fromDegreesArray
    const flatCoords = [];
    for (const pt of ring) {
      flatCoords.push(pt[0], pt[1]);
    }

    const props = feature.properties || {};
    const height = typeof props.height === 'number' && props.height > 0 ? props.height : 8.0;
    const centroid = calculatePolygonCentroid(feature.geometry.coordinates);
    const area = calculatePolygonArea(ring);

    const entity = buildingsDataSource.entities.add({
      id: `building-${props.id || index}`,
      name: props.name || 'Building',
      polygon: {
        hierarchy: Cesium.Cartesian3.fromDegreesArray(flatCoords),
        extrudedHeight: isExtruded ? height : 0,
        height: 0,
        material: baseColor,
        outline: showOutlines,
        outlineColor: outlineColor,
        outlineWidth: 1.5,
        shadows: Cesium.ShadowMode.ENABLED,
        classificationType: Cesium.ClassificationType.BOTH
      },
      properties: new Cesium.PropertyBag({
        id: props.id || index,
        name: props.name || 'Building',
        buildingType: props.building || 'general',
        height: height,
        heightSource: props.height_source || 'estimated',
        levels: props.levels || null,
        amenity: props.amenity || null,
        centroid: centroid,
        area: area,
        ringCoordinates: ring,
        tags: props.tags || {}
      })
    });

    buildingEntitiesMap.set(entity.id, entity);
  });

  await viewer.dataSources.add(buildingsDataSource);
  setupBuildingPicker(viewer);

  console.log(`Rendered ${buildingsDataSource.entities.values.length} 3D buildings`);
  return {
    dataSource: buildingsDataSource,
    count: buildingsDataSource.entities.values.length
  };
}

function setupBuildingPicker(viewer) {
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

  handler.setInputAction((movement) => {
    const pickedObject = viewer.scene.pick(movement.position);

    if (Cesium.defined(pickedObject) && pickedObject.id && pickedObject.id.properties) {
      const entity = pickedObject.id;
      selectBuilding(entity);
    } else {
      clearBuildingSelection();
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
}

export function selectBuilding(entity) {
  if (selectedEntity === entity) return;

  // Restore previous entity color
  if (selectedEntity && selectedEntity.polygon) {
    selectedEntity.polygon.material = originalMaterial;
    selectedEntity.polygon.outlineColor = originalOutlineColor;
  }

  selectedEntity = entity;
  if (!selectedEntity || !selectedEntity.polygon) {
    if (onBuildingSelectedCallback) onBuildingSelectedCallback(null);
    return;
  }

  // Backup original styling
  originalMaterial = selectedEntity.polygon.material;
  originalOutlineColor = selectedEntity.polygon.outlineColor;

  // Highlight with glowing accent color
  selectedEntity.polygon.material = Cesium.Color.fromCssColorString(MAP_CONFIG.buildingStyle.selectedColor).withAlpha(0.95);
  selectedEntity.polygon.outlineColor = Cesium.Color.fromCssColorString('#ffffff').withAlpha(1.0);

  // Extract properties
  const rawProps = selectedEntity.properties;
  const buildingData = {
    id: rawProps.id ? rawProps.id.getValue() : selectedEntity.id,
    name: rawProps.name ? rawProps.name.getValue() : 'Building',
    buildingType: rawProps.buildingType ? rawProps.buildingType.getValue() : 'general',
    height: rawProps.height ? rawProps.height.getValue() : 8.0,
    heightSource: rawProps.heightSource ? rawProps.heightSource.getValue() : 'estimated',
    levels: rawProps.levels ? rawProps.levels.getValue() : null,
    amenity: rawProps.amenity ? rawProps.amenity.getValue() : null,
    centroid: rawProps.centroid ? rawProps.centroid.getValue() : [82.2475, 16.9891],
    area: rawProps.area ? rawProps.area.getValue() : 0,
    ringCoordinates: rawProps.ringCoordinates ? rawProps.ringCoordinates.getValue() : [],
    tags: rawProps.tags ? rawProps.tags.getValue() : {}
  };

  if (onBuildingSelectedCallback) {
    onBuildingSelectedCallback(buildingData);
  }
}

export function clearBuildingSelection() {
  if (selectedEntity && selectedEntity.polygon) {
    selectedEntity.polygon.material = originalMaterial;
    selectedEntity.polygon.outlineColor = originalOutlineColor;
    selectedEntity = null;
  }
  if (onBuildingSelectedCallback) {
    onBuildingSelectedCallback(null);
  }
}

export function setBuildingsVisibility(visible) {
  if (buildingsDataSource) {
    buildingsDataSource.show = visible;
  }
}

export function toggleBuildingOutlines(enable) {
  showOutlines = enable;
  if (!buildingsDataSource) return;
  const entities = buildingsDataSource.entities.values;
  for (let i = 0; i < entities.length; i++) {
    if (entities[i].polygon) {
      entities[i].polygon.outline = enable;
    }
  }
}

export function toggleBuildingExtrusion(enable) {
  isExtruded = enable;
  if (!buildingsDataSource) return;
  const entities = buildingsDataSource.entities.values;
  for (let i = 0; i < entities.length; i++) {
    const ent = entities[i];
    if (ent.polygon && ent.properties && ent.properties.height) {
      const h = ent.properties.height.getValue();
      ent.polygon.extrudedHeight = enable ? h : 0;
    }
  }
}

export function getBuildingCount() {
  return buildingsDataSource ? buildingsDataSource.entities.values.length : 0;
}
