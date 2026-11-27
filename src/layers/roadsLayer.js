import * as Cesium from 'cesium';

let roadsDataSource = null;

export async function createRoadsLayer(viewer, geojsonData) {
  if (roadsDataSource) {
    viewer.dataSources.remove(roadsDataSource, true);
  }

  roadsDataSource = new Cesium.CustomDataSource('kakinada-roads');
  const features = geojsonData.features || [];

  features.forEach((feature, index) => {
    if (!feature.geometry || feature.geometry.type !== 'LineString') return;
    const coords = feature.geometry.coordinates;
    if (!coords || coords.length < 2) return;

    const flatCoords = [];
    for (const pt of coords) {
      flatCoords.push(pt[0], pt[1]);
    }

    const props = feature.properties || {};
    const isPrimary = props.highway === 'primary' || props.highway === 'trunk';
    
    roadsDataSource.entities.add({
      id: `road-${props.id || index}`,
      name: props.name || 'Road Corridor',
      polyline: {
        positions: Cesium.Cartesian3.fromDegreesArray(flatCoords),
        width: isPrimary ? 3.0 : 1.8,
        material: new Cesium.PolylineGlowMaterialProperty({
          glowPower: 0.15,
          color: isPrimary 
            ? Cesium.Color.fromCssColorString('#f2cc60').withAlpha(0.9) 
            : Cesium.Color.fromCssColorString('#ffffff').withAlpha(0.65)
        }),
        clampToGround: true
      },
      properties: new Cesium.PropertyBag(props)
    });
  });

  await viewer.dataSources.add(roadsDataSource);
  console.log(`Rendered ${roadsDataSource.entities.values.length} road corridors`);
  return roadsDataSource;
}

export function setRoadsVisibility(visible) {
  if (roadsDataSource) {
    roadsDataSource.show = visible;
  }
}
