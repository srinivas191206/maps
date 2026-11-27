import * as Cesium from 'cesium';
import { MAP_CONFIG } from '../config/mapConfig.js';
import { calculatePolygonCentroid, calculatePolygonArea } from '../utils/geoUtils.js';

let buildingsDataSource = null;
let labelsDataSource = null;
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
  if (labelsDataSource) {
    viewer.dataSources.remove(labelsDataSource, true);
  }

  buildingsDataSource = new Cesium.CustomDataSource('3d-buildings');
  labelsDataSource = new Cesium.CustomDataSource('building-3d-labels');
  buildingEntitiesMap.clear();

  const features = geojsonData.features || [];
  console.log(`Processing ${features.length} building footprints for 3D extrusion...`);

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
    const height = typeof props.height === 'number' && props.height > 0 ? props.height : 15.0;
    const centroid = calculatePolygonCentroid(feature.geometry.coordinates);
    const area = calculatePolygonArea(ring);
    const isProminentBhavan = props.name && (
      props.name.includes('Bhavan') || 
      props.name.includes('Block') || 
      props.name.includes('Hostel') || 
      props.name.includes('College')
    );

    // Architectural styling based on Bhavan type
    let baseColorHex = '#f8fafc'; // Crisp bright architectural white
    let outlineColorHex = '#38bdf8'; // Glowing cyan contour

    if (props.name && props.name.includes('Cotton')) {
      baseColorHex = '#fef08a'; // Iconic golden sandstone admin facade
      outlineColorHex = '#eab308';
    } else if (props.name && (props.name.includes('Newton') || props.name.includes('James'))) {
      baseColorHex = '#e0f2fe'; // High-tech engineering ice white
      outlineColorHex = '#0284c7';
    } else if (props.name && props.name.includes('Hostel')) {
      baseColorHex = '#ffedd5'; // Residential peach/warm
      outlineColorHex = '#f97316';
    } else if (props.name && props.name.includes('Block')) {
      baseColorHex = '#f1f5f9';
      outlineColorHex = '#64748b';
    }

    const baseColor = Cesium.Color.fromCssColorString(baseColorHex).withAlpha(0.92);
    const outlineColor = Cesium.Color.fromCssColorString(outlineColorHex).withAlpha(0.95);

    // Note: Do NOT use classificationType on extruded polygons, so Cesium renders true 3D vertical walls!
    const entity = buildingsDataSource.entities.add({
      id: `building-${props.id || index}`,
      name: props.name || 'Campus Building',
      polygon: {
        hierarchy: Cesium.Cartesian3.fromDegreesArray(flatCoords),
        extrudedHeight: isExtruded ? height : 0,
        height: 0,
        material: baseColor,
        outline: showOutlines,
        outlineColor: outlineColor,
        outlineWidth: 2.0,
        shadows: Cesium.ShadowMode.ENABLED,
        classificationType: Cesium.ClassificationType.BOTH
      },
      properties: new Cesium.PropertyBag({
        id: props.id || index,
        name: props.name || 'Campus Building',
        buildingType: props.building || 'academic',
        height: height,
        heightSource: props.height_source || 'architectural_model',
        levels: props.levels || Math.max(1, Math.round(height / 3.5)),
        description: props.description || 'Educational Block',
        centroid: centroid,
        area: area,
        ringCoordinates: ring,
        tags: props.tags || {}
      })
    });

    buildingEntitiesMap.set(entity.id, entity);

    // Add 3D Floating Name Badge above prominent campus Bhavans
    if (isProminentBhavan) {
      labelsDataSource.entities.add({
        id: `label-${props.id || index}`,
        position: Cesium.Cartesian3.fromDegrees(centroid[0], centroid[1], height + 10.0),
        point: {
          pixelSize: 6,
          color: Cesium.Color.fromCssColorString('#38bdf8'),
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 1.5,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 3200)
        },
        label: {
          text: props.name.toUpperCase(),
          font: 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.fromCssColorString('#090d16'),
          outlineWidth: 3.5,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, -14),
          backgroundColor: Cesium.Color.fromCssColorString('#0f172a').withAlpha(0.85),
          showBackground: true,
          backgroundPadding: new Cesium.Cartesian2(7, 4),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 3000)
        }
      });
    }
  });

  await viewer.dataSources.add(buildingsDataSource);
  await viewer.dataSources.add(labelsDataSource);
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

  // Highlight with glowing coral amber
  selectedEntity.polygon.material = Cesium.Color.fromCssColorString(MAP_CONFIG.buildingStyle.selectedColor).withAlpha(0.95);
  selectedEntity.polygon.outlineColor = Cesium.Color.fromCssColorString('#ffffff').withAlpha(1.0);

  // Extract properties
  const rawProps = selectedEntity.properties;
  const buildingData = {
    id: rawProps.id ? rawProps.id.getValue() : selectedEntity.id,
    name: rawProps.name ? rawProps.name.getValue() : 'Campus Building',
    buildingType: rawProps.buildingType ? rawProps.buildingType.getValue() : 'academic',
    height: rawProps.height ? rawProps.height.getValue() : 15.0,
    heightSource: rawProps.heightSource ? rawProps.heightSource.getValue() : 'architectural_model',
    levels: rawProps.levels ? rawProps.levels.getValue() : 4,
    description: rawProps.description ? rawProps.description.getValue() : '',
    centroid: rawProps.centroid ? rawProps.centroid.getValue() : [82.0672, 17.0910],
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
  if (labelsDataSource) {
    labelsDataSource.show = visible;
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
